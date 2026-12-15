#pragma once
#include <iostream>
#include <string>
#include "core.cpp"
using namespace std;

class ToDoItem {
private:
    string title;
    string description;
    int targetHour;
    int targetMinute;
    int targetDayOfWeek;
    MP3File alarmSong;
    bool isTriggered;

public:
    ToDoItem(string t, string d, int h, int m, int day, MP3File song)
        : title(t), description(d), targetHour(h), targetMinute(m), targetDayOfWeek(day), alarmSong(song), isTriggered(false) {}

    string getTitle() const { return title; }
    string getDescription() const { return description; }
    MP3File getAlarmSong() const { return alarmSong; }
    
    void setTriggered(bool state) { isTriggered = state; }

    bool isTimeToRing(int currentHour, int currentMinute, int currentDay) {
        if (!isTriggered && currentHour == targetHour && currentMinute == targetMinute && 
           (targetDayOfWeek == -1 || currentDay == targetDayOfWeek)) {
            return true;
        }
        return false;
    }
};