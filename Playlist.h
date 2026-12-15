#pragma once
#include <iostream>
#include <vector>
#include <string>
#include "core.cpp"
using namespace std;

class Playlist {
private:
    string name;
    vector<MP3File> songs;

public:
    Playlist(string playlistName) : name(playlistName) {}

    string getName() const {
        return name;
    }

    void addSong(const MP3File& song) {
        songs.push_back(song);
    }

    vector<MP3File>& getSongs() {
        return songs;
    }

    // Filters the playlist for the UI's "Liked Songs" tab
    vector<MP3File> getFavorites() const {
        vector<MP3File> favs;
        for (const auto& song : songs) {
            if (song.getIsFavorite()) {
                favs.push_back(song);
            }
        }
        return favs;
    }
};