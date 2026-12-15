#pragma once
#include <iostream>
#include <vector>
#include <chrono>
#include <ctime>
#include "ToDoItem.h"
using namespace std;

class ScheduleManager {
private:
    vector<ToDoItem> tasks;

public:
    void addTask(const ToDoItem& task) {
        tasks.push_back(task);
    }

    // The frontend UI will run a background timer that calls this method every second
    void checkAlarms() {
        // 1. Grab the exact real-time OS clock data (Windows Time)
       auto now = chrono::system_clock::now();
        time_t currentTime = chrono::system_clock::to_time_t(now);
        tm* localTime = localtime(&currentTime);

        int currentHour = localTime->tm_hour;
        int currentMinute = localTime->tm_min;
        int currentDay = localTime->tm_wday; // 0 = Sunday

        // 2. Loop through the schedule and trigger alarms
        for (auto& task : tasks) {
            if (task.isTimeToRing(currentHour, currentMinute, currentDay)) {
                task.setTriggered(true); 

                // 3. This is where the UI popup and audio playback will happen
                cout << "\n[ALARM POP-UP TRIGGERED!]" << endl;
                cout << "Notification: " << task.getTitle() << endl;
                cout << "Description: " << task.getDescription() << endl;
                cout << ">>> Playing Alarm Audio: ";
                task.getAlarmSong().displayInfo();
            }
        }
    }
};