#pragma once
#include <string>
#include <iostream>
#include <unordered_set>
#include <filesystem>
#include "Playlist.h"
using namespace std;
namespace fs = std::filesystem;

class MediaScanner {
    public:
        static bool isPlayableAudio(const fs::path& filePath) {
            return MediaFile::isAudioExtension(filePath.extension().string());
        }

        // Method A: Scans for specific extension (case-insensitive)
        int scanFiles(string directoryPath, string extension) {
            int count = 0;
            if (!fs::exists(directoryPath) || !fs::is_directory(directoryPath)) return 0;
            string targetExt = MediaFile::toLowerCopy(extension);
            if (!targetExt.empty() && targetExt[0] != '.') targetExt = "." + targetExt;

            for (const auto& entry : fs::recursive_directory_iterator(directoryPath, fs::directory_options::skip_permission_denied)) {
                if (entry.is_regular_file() &&
                    MediaFile::toLowerCopy(entry.path().extension().string()) == targetExt) {
                    count++;
                }
            }
            return count;
        }

        // Method B: Scans for ALL playable audio files
        int scanFiles(string directoryPath) {
            int count = 0;
            if (!fs::exists(directoryPath) || !fs::is_directory(directoryPath)) return 0;
            for (const auto& entry : fs::recursive_directory_iterator(directoryPath, fs::directory_options::skip_permission_denied)) {
                if (entry.is_regular_file() && isPlayableAudio(entry.path())) {
                    count++;
                }
            }
            return count;
        }

        // Method C: Generates a playable Playlist object from ALL unique audio titles in folder
        Playlist buildPlaylist(string directoryPath, string playlistName) {
            Playlist newPlaylist(playlistName);
            if (!fs::exists(directoryPath) || !fs::is_directory(directoryPath)) return newPlaylist;

            unordered_set<string> seenTitles;
            for (const auto& entry : fs::recursive_directory_iterator(directoryPath, fs::directory_options::skip_permission_denied)) {
                if (entry.is_regular_file() && isPlayableAudio(entry.path())) {
                    AudioFile song(entry.path().string());
                    string normTitle = MediaFile::toLowerCopy(song.getTitle());
                    if (seenTitles.find(normTitle) != seenTitles.end()) {
                        cout << "[C++ MediaScanner Warning] Duplicate title skipped: \""
                             << song.getTitle() << "\"" << endl;
                        continue;
                    }
                    seenTitles.insert(normTitle);
                    newPlaylist.addSong(song);
                }
            }
            return newPlaylist;
        }
};