#pragma once
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <cctype>
#include <filesystem>
using namespace std;
namespace fs = std::filesystem;

// 1. ENCAPSULATION
class MediaFile {
    private:
        string filePath;
        string title;
        string artist;
        string genre;
        bool isFavorite;

    public:
        static string toLowerCopy(const string& s) {
            string out = s;
            transform(out.begin(), out.end(), out.begin(),
                      [](unsigned char c) { return static_cast<char>(tolower(c)); });
            return out;
        }

        static bool isAudioExtension(const string& ext) {
            string e = toLowerCopy(ext);
            if (!e.empty() && e[0] != '.') e = "." + e;
            static const vector<string> audioExts = {
                ".mp3", ".wav", ".wave", ".ogg", ".oga", ".opus",
                ".flac", ".aac", ".m4a", ".m4b", ".m4p", ".wma",
                ".webm", ".aif", ".aiff", ".aifc", ".alac", ".amr",
                ".ape", ".au", ".caf", ".dts", ".ac3", ".eac3",
                ".mid", ".midi", ".mka", ".mpc", ".ra", ".ram",
                ".snd", ".spx", ".tta", ".voc", ".wv", ".3gp", ".3g2"
            };
            return find(audioExts.begin(), audioExts.end(), e) != audioExts.end();
        }

        // 2. CONSTRUCTORS
        MediaFile(string path) {
            filePath = path;
            string filename = fs::path(path).stem().string();
            
            // Smart filename parsing for "Artist - Title"
            size_t separator = filename.find(" - ");
            if (separator != string::npos) {
                artist = filename.substr(0, separator);
                title = filename.substr(separator + 3);
            } else {
                title = filename;
                artist = "Unknown Artist";
            }
            
            genre = "Uncategorized";
            isFavorite = false;
        }

        // 3. DESTRUCTORS
        virtual ~MediaFile() {
            cout << "Destructor: MediaFile object destroyed." << endl;
        }

        // Getters and Setters
        string getPath() const { return filePath; }
        string getTitle() const { return title; }
        string getArtist() const { return artist; }
        string getGenre() const { return genre; }
        bool getIsFavorite() const { return isFavorite; }

        void setPath(string path) { filePath = path; }
        void setTitle(string t) { title = t; }
        void setArtist(string a) { artist = a; }
        void setGenre(string g) { genre = g; }
        void toggleFavorite() { isFavorite = !isFavorite; }

        // 4. POLYMORPHISM
        virtual void displayInfo() const {
            cout << (isFavorite ? "[♥] " : "[ ] ") << title << " (" << genre << ")" << endl;
        }
};

// 5. INHERITANCE
class MP3File : public MediaFile {
    public:
        MP3File(string path) : MediaFile(path) {}

        ~MP3File() {
            cout << "Destructor: MP3File object destroyed." << endl;
        }

        // POLYMORPHISM (Function Overriding) — displays actual sound format (MP3, WAV, FLAC, etc.)
        void displayInfo() const override {
            string ext = fs::path(getPath()).extension().string();
            if (!ext.empty() && ext[0] == '.') ext = ext.substr(1);
            transform(ext.begin(), ext.end(), ext.begin(),
                      [](unsigned char c) { return static_cast<char>(toupper(c)); });
            if (ext.empty()) ext = "AUDIO";

            cout << (getIsFavorite() ? "[♥] " : "[ ] ") 
                 << ext << ": " << getTitle() << " | Artist: " << getArtist() 
                 << " | Genre: " << getGenre() << endl;
        }
};

// Inherits from MP3File so Playlist::addSong and ToDoItem accept all audio formats
class AudioFile : public MP3File {
    public:
        AudioFile(string path) : MP3File(path) {}

        ~AudioFile() {
            cout << "Destructor: AudioFile object destroyed." << endl;
        }
};