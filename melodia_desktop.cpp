#include <windows.h>
#include <shellapi.h>
#include <cwchar>
#include <string>
#include "WebView2.h"

#define WM_TRAYICON (WM_APP + 1)
#define IDI_MELODIA_ICON 101

static ICoreWebView2Controller* webviewController = nullptr;
static ICoreWebView2* webviewWindow = nullptr;
static PROCESS_INFORMATION serverProc = {};
static bool isAppFullscreen = false;
static WINDOWPLACEMENT prevPlacement = { sizeof(prevPlacement) };
static NOTIFYICONDATAW nid = {};

HICON LoadMelodiaAppIcon(int width = 0, int height = 0) {
    HICON hIcon = static_cast<HICON>(LoadImageW(
        GetModuleHandleW(nullptr),
        MAKEINTRESOURCEW(IDI_MELODIA_ICON),
        IMAGE_ICON,
        width,
        height,
        (width == 0 && height == 0) ? (LR_DEFAULTSIZE | LR_SHARED) : LR_SHARED
    ));
    if (!hIcon) {
        hIcon = LoadIconW(nullptr, MAKEINTRESOURCEW(32512));
    }
    return hIcon;
}

void InitWindowsNotifier(HWND hWnd) {
    nid.cbSize = sizeof(NOTIFYICONDATAW);
    nid.hWnd = hWnd;
    nid.uID = 1001;
    nid.uFlags = NIF_ICON | NIF_TIP | NIF_MESSAGE;
    nid.uCallbackMessage = WM_TRAYICON;
    nid.hIcon = (HICON)LoadImageW(GetModuleHandleW(nullptr), MAKEINTRESOURCEW(101), IMAGE_ICON, GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_SHARED);
    wcsncpy(nid.szTip, L"Melodia", 127);
    nid.szTip[127] = L'\0';
    Shell_NotifyIconW(NIM_ADD, &nid);

    nid.uVersion = NOTIFYICON_VERSION_4;
    Shell_NotifyIconW(NIM_SETVERSION, &nid);
}

void ShowWindowsNotification(const std::wstring& title, const std::wstring& body) {
    nid.uFlags = NIF_INFO;
    nid.dwInfoFlags = NIIF_INFO;
    wcsncpy(nid.szInfoTitle, title.c_str(), 63);
    nid.szInfoTitle[63] = L'\0';
    wcsncpy(nid.szInfo, body.c_str(), 255);
    nid.szInfo[255] = L'\0';
    Shell_NotifyIconW(NIM_MODIFY, &nid);
}

void CleanupWindowsNotifier() {
    Shell_NotifyIconW(NIM_DELETE, &nid);
}

void StartBackendSilent() {
    STARTUPINFOW si = { sizeof(si) };
    si.dwFlags = STARTF_USESHOWWINDOW;
    si.wShowWindow = SW_HIDE;
    wchar_t cmd[] = L"melodia_server.exe";
    CreateProcessW(nullptr, cmd, nullptr, nullptr, FALSE, CREATE_NO_WINDOW, nullptr, nullptr, &si, &serverProc);
}

void StopBackendSilent() {
    if (serverProc.hProcess) {
        TerminateProcess(serverProc.hProcess, 0);
        CloseHandle(serverProc.hProcess);
        CloseHandle(serverProc.hThread);
        serverProc.hProcess = nullptr;
    }
}

void ApplyNativeFullscreen(HWND hWnd, bool enable) {
    if (!hWnd || isAppFullscreen == enable) return;
    DWORD style = GetWindowLongW(hWnd, GWL_STYLE);

    if (enable) {
        GetWindowPlacement(hWnd, &prevPlacement);
        MONITORINFO mi = { sizeof(mi) };
        if (GetMonitorInfoW(MonitorFromWindow(hWnd, MONITOR_DEFAULTTOPRIMARY), &mi)) {
            SetWindowLongW(hWnd, GWL_STYLE, style & ~WS_OVERLAPPEDWINDOW);
            SetWindowPos(
                hWnd, HWND_TOP,
                mi.rcMonitor.left, mi.rcMonitor.top,
                mi.rcMonitor.right - mi.rcMonitor.left,
                mi.rcMonitor.bottom - mi.rcMonitor.top,
                SWP_NOOWNERZORDER | SWP_FRAMECHANGED
            );
            isAppFullscreen = true;
        }
    } else {
        SetWindowLongW(hWnd, GWL_STYLE, style | WS_OVERLAPPEDWINDOW);
        SetWindowPlacement(hWnd, &prevPlacement);
        SetWindowPos(
            hWnd, nullptr, 0, 0, 0, 0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_FRAMECHANGED
        );
        isAppFullscreen = false;
    }
}

class WebMessageHandler : public ICoreWebView2WebMessageReceivedEventHandler {
    HWND hwnd_;
    LONG refCount_ = 1;
public:
    WebMessageHandler(HWND hwnd) : hwnd_(hwnd) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (riid == IID_IUnknown || riid == IID_ICoreWebView2WebMessageReceivedEventHandler) {
            *ppv = static_cast<ICoreWebView2WebMessageReceivedEventHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refCount_); }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG count = InterlockedDecrement(&refCount_);
        if (count == 0) delete this;
        return count;
    }
    HRESULT STDMETHODCALLTYPE Invoke(ICoreWebView2*, ICoreWebView2WebMessageReceivedEventArgs* args) override {
        LPWSTR msgRaw = nullptr;
        if (SUCCEEDED(args->TryGetWebMessageAsString(&msgRaw)) && msgRaw) {
            std::wstring msg(msgRaw);
            CoTaskMemFree(msgRaw);

            if (msg == L"fullscreen:1") {
                ApplyNativeFullscreen(hwnd_, true);
            } else if (msg == L"fullscreen:0") {
                ApplyNativeFullscreen(hwnd_, false);
            } else if (msg.rfind(L"notify:", 0) == 0) {
                std::wstring payload = msg.substr(7);
                size_t sep = payload.find(L'|');
                std::wstring title = (sep != std::wstring::npos) ? payload.substr(0, sep) : L"Melodia Alarm";
                std::wstring body = (sep != std::wstring::npos) ? payload.substr(sep + 1) : payload;
                ShowWindowsNotification(title, body);
            }
        }
        return S_OK;
    }
};

class FullscreenHandler : public ICoreWebView2ContainsFullScreenElementChangedEventHandler {
    HWND hwnd_;
    LONG refCount_ = 1;
public:
    FullscreenHandler(HWND hwnd) : hwnd_(hwnd) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (riid == IID_IUnknown || riid == IID_ICoreWebView2ContainsFullScreenElementChangedEventHandler) {
            *ppv = static_cast<ICoreWebView2ContainsFullScreenElementChangedEventHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refCount_); }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG count = InterlockedDecrement(&refCount_);
        if (count == 0) delete this;
        return count;
    }
    HRESULT STDMETHODCALLTYPE Invoke(ICoreWebView2* sender, IUnknown*) override {
        BOOL containsFS = FALSE;
        if (sender && SUCCEEDED(sender->get_ContainsFullScreenElement(&containsFS))) {
            ApplyNativeFullscreen(hwnd_, containsFS == TRUE);
        }
        return S_OK;
    }
};

class ControllerHandler : public ICoreWebView2CreateCoreWebView2ControllerCompletedHandler {
    HWND hwnd_;
    std::wstring url_;
    LONG refCount_ = 1;
public:
    ControllerHandler(HWND hwnd, const std::wstring& url) : hwnd_(hwnd), url_(url) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (riid == IID_IUnknown || riid == IID_ICoreWebView2CreateCoreWebView2ControllerCompletedHandler) {
            *ppv = static_cast<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refCount_); }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG count = InterlockedDecrement(&refCount_);
        if (count == 0) delete this;
        return count;
    }
    HRESULT STDMETHODCALLTYPE Invoke(HRESULT result, ICoreWebView2Controller* controller) override {
        if (SUCCEEDED(result) && controller) {
            webviewController = controller;
            webviewController->AddRef();
            webviewController->get_CoreWebView2(&webviewWindow);

            EventRegistrationToken token1, token2;
            auto* fsHandler = new FullscreenHandler(hwnd_);
            webviewWindow->add_ContainsFullScreenElementChanged(fsHandler, &token1);
            fsHandler->Release();

            auto* msgHandler = new WebMessageHandler(hwnd_);
            webviewWindow->add_WebMessageReceived(msgHandler, &token2);
            msgHandler->Release();

            RECT bounds;
            GetClientRect(hwnd_, &bounds);
            webviewController->put_Bounds(bounds);
            webviewWindow->Navigate(url_.c_str());
        }
        return S_OK;
    }
};

class EnvironmentHandler : public ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler {
    HWND hwnd_;
    std::wstring url_;
    LONG refCount_ = 1;
public:
    EnvironmentHandler(HWND hwnd, const std::wstring& url) : hwnd_(hwnd), url_(url) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (riid == IID_IUnknown || riid == IID_ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler) {
            *ppv = static_cast<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refCount_); }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG count = InterlockedDecrement(&refCount_);
        if (count == 0) delete this;
        return count;
    }
    HRESULT STDMETHODCALLTYPE Invoke(HRESULT result, ICoreWebView2Environment* env) override {
        if (SUCCEEDED(result) && env) {
            auto* handler = new ControllerHandler(hwnd_, url_);
            env->CreateCoreWebView2Controller(hwnd_, handler);
            handler->Release();
        }
        return S_OK;
    }
};

LRESULT CALLBACK WndProc(HWND hWnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    if (msg == WM_SIZE && webviewController) {
        RECT bounds;
        GetClientRect(hWnd, &bounds);
        webviewController->put_Bounds(bounds);
    } else if (msg == WM_TRAYICON) {
        if (LOWORD(lParam) == NIN_BALLOONUSERCLICK || LOWORD(lParam) == WM_LBUTTONUP) {
            ShowWindow(hWnd, SW_RESTORE);
            SetForegroundWindow(hWnd);
        }
    } else if (msg == WM_DESTROY) {
        CleanupWindowsNotifier();
        StopBackendSilent();
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hWnd, msg, wParam, lParam);
}

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE, LPSTR, int nCmdShow) {
    CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    StartBackendSilent();

    WNDCLASSEXW wc = { sizeof(WNDCLASSEXW) };
    wc.lpfnWndProc = WndProc;
    wc.hInstance = hInstance;
    wc.lpszClassName = L"MelodiaDesktopClass";
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hIcon = (HICON)LoadImageW(hInstance, MAKEINTRESOURCEW(101), IMAGE_ICON, GetSystemMetrics(SM_CXICON), GetSystemMetrics(SM_CYICON), LR_SHARED);
    wc.hIconSm = (HICON)LoadImageW(hInstance, MAKEINTRESOURCEW(101), IMAGE_ICON, GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_SHARED);    RegisterClassExW(&wc);

    HWND hWnd = CreateWindowExW(
        0, L"MelodiaDesktopClass", L"Melodia",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT, 1280, 820,
        nullptr, nullptr, hInstance, nullptr
    );
    InitWindowsNotifier(hWnd);
    ShowWindow(hWnd, nCmdShow);

    wchar_t exePath[MAX_PATH];
    GetModuleFileNameW(nullptr, exePath, MAX_PATH);
    std::wstring dir(exePath);
    dir = dir.substr(0, dir.find_last_of(L"\\/"));
    std::wstring htmlUrl = L"file:///" + dir + L"\\Layout.html";

    auto* envHandler = new EnvironmentHandler(hWnd, htmlUrl);
    CreateCoreWebView2EnvironmentWithOptions(nullptr, nullptr, nullptr, envHandler);
    envHandler->Release();

    MSG msg;
    while (GetMessage(&msg, nullptr, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    CoUninitialize();
    return 0;
}