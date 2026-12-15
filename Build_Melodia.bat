@echo off
cd /d "%~dp0"
set "PATH=Y:\msys2\ucrt64\bin;%PATH%"

taskkill /F /IM Melodia.exe >nul 2>&1
taskkill /F /IM melodia_server.exe >nul 2>&1

windres app.rc -O coff -o app.res
if errorlevel 1 (
    echo Gagal compile app.rc
    pause
    exit /b 1
)

g++ melodia_desktop.cpp app.res -o Melodia.exe -mwindows WebView2Loader.dll -lole32 -lshell32 -luser32 -luuid
if errorlevel 1 (
    echo Gagal compile Melodia.exe
    pause
    exit /b 1
)

echo Selesai! Melodia.exe berhasil diperbarui dengan ikon baru.
pause   