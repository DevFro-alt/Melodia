#define _WIN32_WINNT 0x0601
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include "MediaScanner.h"
#include "ScheduleManager.h"

#pragma comment(lib, "ws2_32.lib")

using namespace std;

string readFileBytes(const string& path) {
    ifstream file(path, ios::binary);
    if (!file.is_open()) return "";
    ostringstream ss;
    ss << file.rdbuf();
    return ss.str();
}

bool hasSuffix(const string& str, const string& suffix) {
    string lowerStr = MediaFile::toLowerCopy(str);
    string lowerSuf = MediaFile::toLowerCopy(suffix);
    return lowerStr.size() >= lowerSuf.size() &&
           lowerStr.compare(lowerStr.size() - lowerSuf.size(), lowerSuf.size(), lowerSuf) == 0;
}

bool hasDuplicateSongTitle(Playlist& playlist, const string& candidateTitle, const string& ignoreCurrentTitle = "") {
    string normCandidate = MediaFile::toLowerCopy(candidateTitle);
    string normIgnore = MediaFile::toLowerCopy(ignoreCurrentTitle);
    for (auto& s : playlist.getSongs()) {
        string normExisting = MediaFile::toLowerCopy(s.getTitle());
        if (!normIgnore.empty() && normExisting == normIgnore) continue;
        if (normExisting == normCandidate) return true;
    }
    return false;
}

string getMimeType(const string& path) {
    if (hasSuffix(path, ".html")) return "text/html; charset=utf-8";
    if (hasSuffix(path, ".css"))  return "text/css; charset=utf-8";
    if (hasSuffix(path, ".js"))   return "application/javascript; charset=utf-8";
    if (hasSuffix(path, ".mp3"))  return "audio/mpeg";
    if (hasSuffix(path, ".wav") || hasSuffix(path, ".wave")) return "audio/wav";
    if (hasSuffix(path, ".ogg") || hasSuffix(path, ".oga"))  return "audio/ogg";
    if (hasSuffix(path, ".opus")) return "audio/opus";
    if (hasSuffix(path, ".flac")) return "audio/flac";
    if (hasSuffix(path, ".aac"))  return "audio/aac";
    if (hasSuffix(path, ".m4a") || hasSuffix(path, ".m4b")) return "audio/mp4";
    if (hasSuffix(path, ".webm")) return "audio/webm";
    if (hasSuffix(path, ".wma"))  return "audio/x-ms-wma";
    if (hasSuffix(path, ".aif") || hasSuffix(path, ".aiff")) return "audio/aiff";
    if (hasSuffix(path, ".mid") || hasSuffix(path, ".midi")) return "audio/midi";
    if (hasSuffix(path, ".png"))  return "image/png";
    if (hasSuffix(path, ".jpg") || hasSuffix(path, ".jpeg")) return "image/jpeg";
    if (hasSuffix(path, ".gif"))  return "image/gif";
    if (hasSuffix(path, ".webp")) return "image/webp";
    if (hasSuffix(path, ".svg"))  return "image/svg+xml";
    if (hasSuffix(path, ".ico"))  return "image/x-icon";
    return "application/octet-stream";
}

string urlDecode(const string& str) {
    string res;
    for (size_t i = 0; i < str.size(); ++i) {
        if (str[i] == '%' && i + 2 < str.size()) {
            int val = stoi(str.substr(i + 1, 2), nullptr, 16);
            res += static_cast<char>(val);
            i += 2;
        } else if (str[i] == '+') {
            res += ' ';
        } else {
            res += str[i];
        }
    }
    return res;
}

string getQueryParam(const string& query, const string& key) {
    string token = key + "=";
    size_t pos = query.find(token);
    if (pos == string::npos) return "";
    size_t start = pos + token.length();
    size_t end = query.find('&', start);
    return urlDecode(query.substr(start, end == string::npos ? string::npos : end - start));
}

int main() {
    cout << "=========================================================" << endl;
    cout << "   MELODIA BACKEND ENGINE (C++ OOP + Windows Server)     " << endl;
    cout << "=========================================================" << endl;

    MediaScanner scanner;
    int audioCount = scanner.scanFiles(".");
    Playlist myPlaylist = scanner.buildPlaylist(".", "Semua Lagu");
    vector<Playlist> customPlaylists;
    ScheduleManager scheduler;

    cout << "[C++ MediaScanner] Ditemukan " << audioCount << " file audio di folder proyek." << endl;
    for (auto& song : myPlaylist.getSongs()) {
        song.displayInfo();
    }

    WSADATA wsaData;
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        cout << "Gagal inisialisasi Winsock!" << endl;
        return 1;
    }

    SOCKET serverSocket = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    sockaddr_in serverAddr{};
    serverAddr.sin_family = AF_INET;
    serverAddr.sin_addr.s_addr = INADDR_ANY;
    serverAddr.sin_port = htons(8080);

    if (bind(serverSocket, (sockaddr*)&serverAddr, sizeof(serverAddr)) == SOCKET_ERROR) {
        cout << "Port 8080 sedang dipakai. Tutup aplikasi lain lalu coba lagi." << endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    listen(serverSocket, SOMAXCONN);
    cout << "\n[SERVER AKTIF] Melodia backend berjalan di http://localhost:8080" << endl;
    cout << "[INFO] Mode aplikasi desktop aktif (tanpa membuka browser eksternal).\n" << endl;

    while (true) {
        SOCKET clientSocket = accept(serverSocket, NULL, NULL);
        if (clientSocket == INVALID_SOCKET) continue;

        char buffer[4096] = {0};
        int bytesReceived = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);
        if (bytesReceived <= 0) {
            closesocket(clientSocket);
            continue;
        }

        string request(buffer, bytesReceived);
        istringstream reqStream(request);
        string method, fullUrl, version;
        reqStream >> method >> fullUrl >> version;

        string path = fullUrl;
        string query = "";
        size_t qPos = fullUrl.find('?');
        if (qPos != string::npos) {
            path = fullUrl.substr(0, qPos);
            query = fullUrl.substr(qPos + 1);
        }

        // 1. C++ API ENDPOINT: Add Task to ScheduleManager:
        if (path == "/api/add-task") {
            string title = getQueryParam(query, "title");
            string timeStr = getQueryParam(query, "time");
            string songFile = getQueryParam(query, "song");

            int hour = 12, minute = 0;
            if (timeStr.size() >= 5) {
                hour = stoi(timeStr.substr(0, 2));
                minute = stoi(timeStr.substr(3, 2));
            }

            AudioFile chosenSong(songFile.empty() ? "alarm.mp3" : songFile);
            ToDoItem newItem(title, "Scheduled via Melodia UI", hour, minute, -1, chosenSong);
            scheduler.addTask(newItem);

            cout << "[C++ ScheduleManager] Task ditambahkan -> \"" << title 
                 << "\" | Jam " << timeStr << " | Audio: " << songFile << endl;
            scheduler.checkAlarms();

            string json = "{\"status\":\"ok\",\"message\":\"Saved to C++ ScheduleManager\"}";
            string resp = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
                          to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
            send(clientSocket, resp.c_str(), resp.size(), 0);
        }
        // 2. C++ API ENDPOINT: Import Audio Files (Reject Duplicate Titles):
        else if (path == "/api/import-audio") {
            string mode = getQueryParam(query, "mode");
            string filesParam = getQueryParam(query, "files");

            stringstream ss(filesParam);
            string fileName;
            int addedCount = 0;
            while (getline(ss, fileName, '|')) {
                if (!fileName.empty()) {
                    AudioFile imported(fileName);
                    if (hasDuplicateSongTitle(myPlaylist, imported.getTitle())) {
                        cout << "[C++ Warning] Duplicate song title rejected: \""
                             << imported.getTitle() << "\"" << endl;
                        continue;
                    }
                    myPlaylist.addSong(imported);
                    addedCount++;
                }
            }

            cout << "[C++ MediaScanner] Import Music (" << (mode == "folder" ? "Scan Folder" : "Manual")
                 << ") -> " << addedCount << " file audio unik ditambahkan." << endl;

            string json = "{\"status\":\"ok\"}";
            string resp = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
                          to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
            send(clientSocket, resp.c_str(), resp.size(), 0);
        }
        // 3. C++ API ENDPOINT: Toggle Favorite in Playlist:
        else if (path == "/api/toggle-like") {
            string title = getQueryParam(query, "title");
            for (auto& s : myPlaylist.getSongs()) {
                if (s.getTitle() == title || s.getPath().find(title) != string::npos) {
                    s.toggleFavorite();
                    cout << "[C++ Playlist] Status Favorite diubah: ";
                    s.displayInfo();
                }
            }
            string json = "{\"status\":\"ok\"}";
            string resp = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
                          to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
            send(clientSocket, resp.c_str(), resp.size(), 0);
        }
        // 4. C++ API ENDPOINT: Customize Song Metadata (Reject Duplicate Titles):
        else if (path == "/api/edit-song") {
            string oldTitle = getQueryParam(query, "oldTitle");
            string newTitle = getQueryParam(query, "title");
            string newArtist = getQueryParam(query, "artist");
            string newGenre = getQueryParam(query, "genre");

            if (!newTitle.empty() && hasDuplicateSongTitle(myPlaylist, newTitle, oldTitle)) {
                cout << "[C++ Warning] Rename rejected — duplicate title in All Songs: \""
                     << newTitle << "\"" << endl;
                string json = "{\"status\":\"error\",\"message\":\"Duplicate title\"}";
                string resp = "HTTP/1.1 409 Conflict\r\nContent-Type: application/json\r\nContent-Length: " +
                              to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
                send(clientSocket, resp.c_str(), resp.size(), 0);
                closesocket(clientSocket);
                continue;
            }

            bool updated = false;
            for (auto& s : myPlaylist.getSongs()) {
                if (s.getTitle() == oldTitle || s.getPath().find(oldTitle) != string::npos) {
                    if (!newTitle.empty()) s.setTitle(newTitle);
                    if (!newArtist.empty()) s.setArtist(newArtist);
                    if (!newGenre.empty()) s.setGenre(newGenre);
                    cout << "[C++ MediaFile] Metadata diperbarui -> ";
                    s.displayInfo();
                    updated = true;
                }
            }
            if (!updated) {
                cout << "[C++ MediaFile] Customize lagu UI -> Title: " << newTitle
                     << " | Artist: " << newArtist << " | Genre: " << newGenre << endl;
            }

            string json = "{\"status\":\"ok\"}";
            string resp = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
                          to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
            send(clientSocket, resp.c_str(), resp.size(), 0);
        }
        // 5. C++ API ENDPOINT: Create / Update Custom Playlist:
        else if (path == "/api/create-playlist") {
            string plName = getQueryParam(query, "name");
            string songsParam = getQueryParam(query, "songs");

            if (!plName.empty()) {
                Playlist newPl(plName);
                stringstream ss(songsParam);
                string songName;
                while (getline(ss, songName, '|')) {
                    if (!songName.empty()) {
                        AudioFile item(songName);
                        item.setTitle(songName);
                        newPl.addSong(item);
                    }
                }
                customPlaylists.push_back(newPl);
                cout << "[C++ Playlist] Playlist \"" << newPl.getName()
                     << "\" dikonfirmasi (" << newPl.getSongs().size() << " lagu)." << endl;
            }

            string json = "{\"status\":\"ok\"}";
            string resp = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
                          to_string(json.size()) + "\r\nConnection: close\r\n\r\n" + json;
            send(clientSocket, resp.c_str(), resp.size(), 0);
        }
        // 6. SERVE FRONTEND FILES:
        else {
            if (path == "/") path = "/Layout.html";
            string localFile = path.substr(1);
            string content = readFileBytes(localFile);

            if (!content.empty()) {
                string mime = getMimeType(localFile);
                string header = "HTTP/1.1 200 OK\r\nContent-Type: " + mime +
                                "\r\nContent-Length: " + to_string(content.size()) +
                                "\r\nConnection: close\r\n\r\n";
                send(clientSocket, header.c_str(), header.size(), 0);
                send(clientSocket, content.data(), content.size(), 0);
            } else {
                string notFound = "HTTP/1.1 404 Not Found\r\nContent-Length: 9\r\nConnection: close\r\n\r\nNot Found";
                send(clientSocket, notFound.c_str(), notFound.size(), 0);
            }
        }

        closesocket(clientSocket);
    }

    closesocket(serverSocket);
    WSACleanup();
    return 0;
}