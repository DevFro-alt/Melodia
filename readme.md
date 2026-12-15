# 🎵 Melodia — Music Every Moment in Rhythm

**Melodia** is a Windows desktop application that combines a local **Music Player** and a **To-Do List Schedule** with music-backed alarm notifications. Every scheduled task can be linked to a specific audio track—when the deadline arrives, Melodia automatically pauses your currently playing music, displays an in-app toast and native Windows desktop notification, and plays your chosen track as the alarm.

---

## ✨ Key Features

### 🎶 Music Player & Library Management
- **Flexible Audio Import:** Import individual audio files manually or scan an entire folder recursively (supports 37+ audio formats including `.mp3`, `.wav`, `.flac`, `.ogg`, `.m4a`, `.aac`, `.opus`, `.wma`, etc.).
- **Playback Controls:** Play/Pause, Next/Previous, progress scrubber, volume & mute controls, **Shuffle**, and **Repeat** (`Off`, `Repeat One`, `Repeat All`).
- **Metadata & Customization:** Automatically reads embedded tags via `jsmediatags` (title, artist, genre, cover art). Users can customize track titles, artists, **multi-genre tags** (60+ built-in genres + custom genres), and **cover images/GIFs**.
- **Duplicate Protection:** Automatically rejects duplicate song titles during import or renaming.
- **Playlists & Favorites:** Mark tracks as favorites (**Liked Songs**), create and manage custom playlists, and search tracks in real time (`Ctrl + K`).

### 📅 To-Do List & Music-Backed Alarms
- **Task Scheduling:** Create, edit, complete, and delete tasks with a description, target date, time, recurrence (`None`, `Daily`, `Weekdays`), and a linked alarm track.
- **Smart Status & Filtering:** Filter tasks by `All`, `Today`, or `Upcoming`, with automatic `DUE TODAY` and `OVERDUE` indicators plus a bell reminder panel showing live countdowns.
- **Seamless Alarm Intersection:** When a scheduled time is reached, Melodia pauses background playback, triggers a native Windows notification (`Shell_NotifyIconW`) alongside an in-app toast, and loops the alarm audio. Stopping the alarm resumes your previous track automatically.

### ⚙️ Desktop Experience & Settings
- **Bilingual Interface:** Switch instantly between **Indonesian** and **English**.
- **Light & Dark Mode:** Animated sky toggle for Light and Dark themes.
- **Native Fullscreen Mode:** Borderless fullscreen toggle integrated with the Win32 host without locking window switching.
- **Persistent Local Storage:** Audio files and cover art are stored permanently in **IndexedDB (`MelodiaAudioDB`)**, while tasks, favorites, custom playlists, and preferences are saved in **`localStorage`**.

---

## 🏗️ System Architecture & Tech Stack

Melodia is structured into three layers:

1. **Desktop Host (`melodia_desktop.cpp` → `Melodia.exe`)**
   - Built with **C++**, **Win32 API**, and **Microsoft WebView2**.
   - Hosts the UI window (`1280×820`), handles native Windows tray notifications (`Shell_NotifyIconW`), manages native fullscreen messages, and silently launches/terminates the backend server.
2. **Backend Engine (`main.cpp` + OOP Headers → `melodia_server.exe`)**
   - Built with **C++ (OOP, STL, `std::filesystem`, `std::chrono`)** and **Winsock2** HTTP server on `localhost:8080`.
   - Implements core domain models and REST-style endpoints (`/api/add-task`, `/api/import-audio`, `/api/toggle-like`, `/api/edit-song`, `/api/create-playlist`).
3. **Frontend UI (`Layout.html`, `Layout.css`, `todolist.js`)**
   - Built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **IndexedDB**, **`localStorage`**, and **`jsmediatags`**.
   - Handles audio playback, real-time 1-second alarm monitoring, search, theming, and internationalization.

---

## 🧩 OOP Concepts Implemented (C++ Core)

- **Encapsulation:** Private attributes with getters/setters and controlled state mutators (`toggleFavorite()`, `setTriggered()`) across `MediaFile`, `Playlist`, `ToDoItem`, and `ScheduleManager`.
- **Constructors & Virtual Destructors:** Smart `"Artist - Title"` filename parsing in `MediaFile(string path)` and virtual destructor (`virtual ~MediaFile()`) for safe polymorphic cleanup.
- **Multilevel Inheritance:** `MediaFile` → `MP3File` → `AudioFile`, plus COM event-handler inheritance in `melodia_desktop.cpp`.
- **Polymorphism:**
  - *Overriding:* `displayInfo()` overridden in `MP3File` to display actual audio formats.
  - *Overloading:* `MediaScanner::scanFiles(dir, ext)` and `MediaScanner::scanFiles(dir)`.
- **Composition & Aggregation:** `Playlist` aggregates `vector<MP3File>`, `ToDoItem` composes an `MP3File` alarm track, and `ScheduleManager` manages `vector<ToDoItem>`.

---

## 📁 Project Structure

```text
Melodia/
├── melodia_desktop.cpp   # Win32 + WebView2 desktop host & Windows notifier
├── main.cpp              # C++ Winsock HTTP server & OOP API endpoints
├── core.cpp              # MediaFile, MP3File, and AudioFile classes
├── Playlist.h            # Playlist management & favorite filtering
├── MediaScanner.h        # Recursive audio directory scanner
├── ToDoItem.h            # Scheduled task & alarm matching logic
├── ScheduleManager.h     # Task collection & OS-clock alarm checker
├── app.rc                # Windows application icon & version metadata
├── Layout.html           # Main application UI markup
├── Layout.css            # Frosted-glass UI styling & Dark/Light themes
└── todolist.js           # Audio player, IndexedDB/localStorage, alarm timer & i18n
```

---

## 🚀 Getting Started

### Prerequisites
- Windows 10/11
- [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)
- C++17 compiler (MinGW-w64 / MSVC) with Winsock2 (`ws2_32`) and WebView2 SDK (for building from source)

### Running the Application
1. Ensure `Melodia.exe`, `melodia_server.exe`, `Layout.html`, `Layout.css`, `todolist.js`, `logo melodia utama (1).ico`, and `WebView2Loader.dll` are in the same directory.
2. Double-click **`Melodia.exe`** to launch the desktop application.
3. Click **`+ Import Audio`** to add individual audio files or scan a music folder, then head to **Schedule** to create your first music-backed task alarm.

---

## 👥 Contributors

| Name | Role |
| :--- | :--- |
| **Mohammad Kemal Pasha** | Backend Developer (C++ OOP Engine, Winsock Server, WebView2 Desktop Host) |
| **Fiqri Ramadhani** | Frontend Developer (UI/UX, HTML/CSS/JS, Audio Player, Alarm & Storage Logic) |

---

## 🤖 AI Usage Disclosure

Portions of the development workflow, documentation, diagrams, and code refinements in this project were assisted by AI tools. All generated outputs were reviewed, tested, and verified directly against the application source code by the contributors.