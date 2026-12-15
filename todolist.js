document.addEventListener("DOMContentLoaded", function() {

    // 0. SAFE DOM HELPERS, LANGUAGE ENGINE (INDONESIAN + EMOJIS / FORMAL ENGLISH NO EMOJIS), & THEME:
    function bindClick(id, handler) {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", handler);
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function normalizeSongTitle(title) {
        return String(title || "")
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();
    }

    function stripEmojis(text) {
        return String(text ?? "")
            .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
            .replace(/\s{2,}/g, " ")
            .trim();
    }

    let currentLang = localStorage.getItem("melodia_language") === "en" ? "en" : "id";

    const I18N = {
        id: {
            // Navigation & App
            navHome: "🏠 Beranda",
            navSchedule: "📅 Jadwal",
            navAllSongs: "🎶 Semua Lagu",
            navLikedSongs: "❤️ Lagu Disukai",
            navPlaylists: "📂 Daftar Putar",
            navSettings: "⚙️ Pengaturan",
            shutdownTitle: "⏻ Melodia",
            shutdownConfirm: "Apakah Anda ingin menutup aplikasi Melodia?",
            shutdownOk: "Tutup",
            searchPlaceholder: "Cari lagu, artis, atau genre... (Ctrl+K)",

            // Theme & Settings
            settingsHeading: "⚙️ Pengaturan",
            settingsSubtitle: "Sesuaikan tema tampilan, bahasa, layar penuh, volume alarm, dan data aplikasi.",
            themeLabel: "Appearance (Tema Tampilan)",
            themeDesc: "Geser untuk beralih antara Light Mode (UI saat ini) & Dark Mode",
            darkModeLabel: "🌙 Mode Gelap",
            lightModeLabel: "☀️ Mode Terang",
            fullscreenLabel: "🖥️ Fullscreen",
            fullscreenBadge: "Utama",
            fullscreenDesc: "Sembunyikan taskbar Windows & bilah atas tanpa mengunci layar (tetap bisa berpindah window)",
            fullscreenOn: "Aktif",
            fullscreenOff: "Nonaktif",
            languageHeading: "🌐 Pilih Bahasa",
            languageSubheading: "Pilih bahasa antarmuka aplikasi Melodia",
            langIndonesianTitle: "Indonesian",
            langIndonesianDesc: "Bahasa Indonesia",
            langEnglishTitle: "English",
            langEnglishDesc: "Bahasa Inggris",
            langActiveBadge: "✓ Aktif",
            alarmVolLabel: "Alarm Volume",
            alarmVolDesc: "Volume nada dering saat Task Reminder berbunyi",
            notifSettingLabel: "Windows Desktop Notification",
            notifSettingDesc: "Izinkan pop-up notifikasi sistem Windows saat alarm aktif",
            notifSettingBtn: "🔔 Izinkan Notifikasi",
            notifAlertTitle: "🔔 Notifikasi",
            notifAlertStatus: "Status izin notifikasi Windows: ",
            resetSettingLabel: "Reset Demo Data",
            resetSettingDesc: "Kembalikan daftar tugas, lagu, & playlist ke kondisi awal",
            resetSettingBtn: "⚠️ Reset Semua Data",
            resetConfirmTitle: "⚙️ Reset Data",
            resetConfirmBody: "Reset semua tugas, metadata lagu, dan daftar putar ke pengaturan awal?",
            resetConfirmOk: "Reset",

            // Player & Library
            noSongTitle: "Belum ada lagu",
            noSongArtist: "Klik Impor Musik untuk mulai memutar musik",
            noSongGenre: "Tanpa Musik",
            miniNoSongArtist: "Impor Musik terlebih dahulu",
            importMusicBtn: "+ Impor Musik",
            importMusicCardLabel: "Impor Musik",
            allSongsHeading: "🎶 Semua Lagu",
            likedSongsHeading: "❤️ Lagu Disukai",
            playlistsHeading: "📂 Daftar Putar",
            todaysTasksHeading: "📋 To-do Lists",
            nextAlarmHeading: "⏰ Alarm Berikutnya",
            seeAll: "Lihat Semua",
            quickAddTask: "+ Tambah",
            noScheduledAlarm: "Tidak ada alarm terjadwal",
            emptyHomeSongs: "Belum ada lagu yang ditambahkan. Klik \"+ Impor Musik\" untuk memindai folder atau memilih file audio!",
            emptyAllSongs: "Belum ada lagu yang ditambahkan. Klik tombol \"+ Impor Musik\" di pojok kanan atas untuk menambahkan lagu!",
            emptyLikedSongs: "Belum ada lagu yang disukai. Beri tanda suka pada lagu terlebih dahulu!",
            likedEditStart: "Edit ✏️",
            likedEditDone: "Selesai ✓",
            likedInlineEdit: "✏️ Edit",
            likedInlineRemove: "💔 Hapus",
            createPlaylistBtn: "+ Buat Daftar Putar",
            newPlaylistBtn: "+ Daftar Putar Baru",
            shuffleOn: "Acak: Aktif",
            shuffleOff: "Acak: Nonaktif",
            repeatOne: "Ulangi: 1 Lagu",
            repeatAll: "Ulangi: Semua Lagu",
            repeatOff: "Ulangi: Nonaktif",
            uncategorized: "Belum Dikategorikan",
            tracksCount: (n) => `${n} lagu`,

            // Import Modal & Duplicate Warnings
            importModalTitle: "🎵 Impor Musik",
            importModalDesc: "Apakah Anda ingin memindai seluruh folder secara otomatis atau memilih file audio secara manual?",
            importModalSub: "Mendukung semua format audio: MP3, WAV, FLAC, OGG, M4A, AAC, OPUS, WMA, AIFF, MIDI, dll.",
            importFolderTitle: "Pindai Seluruh Folder",
            importFolderDesc: "Otomatis mengimpor seluruh file audio yang dapat diputar di dalam folder",
            importManualTitle: "Pilih Secara Manual (Satu per Satu)",
            importManualDesc: "Pilih file audio tertentu secara manual dari perangkat Anda",
            cancelBtn: "Batal",
            okBtn: "OK",
            noAudioInFolder: "Tidak ditemukan file audio yang dapat diputar di folder tersebut.",
            unsupportedAudioFile: "File yang dipilih bukan format audio yang didukung.",
            duplicateWarningTitle: "⚠️ Peringatan: Judul Lagu Duplikat",
            duplicateImportedHeader: (n) => `${n} lagu baru berhasil ditambahkan.\n\n`,
            duplicateRejectedBody: (list, extra) =>
                `Lagu dengan judul yang sama sudah ada di Semua Lagu sehingga tidak dapat dimasukkan:\n${list}${extra}`,
            duplicateMoreCount: (n) => `\n...dan ${n} lagu duplikat lainnya.`,
            folderScanSuccessTitle: "📁 Pemindaian Folder Selesai",
            folderScanSuccessBody: (n) => `Berhasil memindai folder dan mengimpor ${n} file audio!`,

            // Customize / Edit Song Modal
            editSongModalTitle: "✏️ Sesuaikan Lagu",
            editCoverLabel: "🖼️ Gambar Sampul / GIF",
            editCoverChooseBtn: "📁 Pilih Gambar / GIF",
            editCoverResetBtn: "↺ Atur Ulang",
            editCoverHint: "Mendukung PNG, JPG, WEBP, GIF, SVG, BMP, AVIF, dll.",
            editCoverRestored: "Sampul bawaan dipulihkan",
            editTitleLabel: "Judul Lagu",
            editArtistLabel: "Artis",
            editGenreLabel: "Genre",
            editSaveBtn: "Simpan Perubahan",
            invalidImageTitle: "⚠️ Format Gambar Tidak Valid",
            invalidImageBody: "File yang dipilih bukan format gambar atau GIF yang didukung.",
            imageReadErrorTitle: "⚠️ Kesalahan",
            imageReadErrorBody: "Gagal membaca file gambar tersebut.",
            emptyTitleAlertTitle: "⚠️ Perhatian",
            emptyTitleAlertBody: "Judul lagu tidak boleh kosong!",
            duplicateRenameBody: (title) =>
                `Judul lagu "${title}" sudah digunakan oleh lagu lain di Semua Lagu!\nSilakan gunakan judul yang berbeda.`,
            genreClearAll: "Hapus semua",
            genrePlaceholder: "Cari atau tambah genre baru...",
            genreAddBtn: "+ Tambah",
            genreSelectedCount: (n) => (n > 0 ? `${n} dipilih` : "Belum Dikategorikan"),
            genreEmptyHint: "Belum Dikategorikan — pilih satu atau beberapa genre di bawah",
            genreNoMatch: (q) => `Tidak ada genre yang cocok. Klik <strong>+ Tambah</strong> untuk membuat "${q}".`,

            // Delete Song & Playlists
            deleteSongTitle: "🗑️ Hapus Lagu",
            deleteSongConfirm: (title) =>
                `Hapus lagu "${title}" secara permanen dari aplikasi Melodia? (File asli di perangkat Anda tidak akan terhapus)`,
            deleteBtn: "Hapus",
            playlistModalCreate: "📂 Buat Daftar Putar Baru",
            playlistModalEdit: (name) => `✏️ Edit Daftar Putar "${name}"`,
            playlistNamePlaceholder: "Nama daftar putar...",
            playlistConfirmBtn: "Simpan Daftar Putar",
            playlistEmptyAlertTitle: "⚠️ Perhatian",
            playlistEmptyAlertBody: "Masukkan nama daftar putar terlebih dahulu!",
            playlistNoSongsHint: "Belum ada lagu di Semua Lagu. Impor Musik terlebih dahulu!",
            playlistDetailEmpty: (name) =>
                `Daftar putar "${name}" belum memiliki lagu. Klik "Edit Daftar Putar" untuk menambahkan.`,
            playlistEmptyPlayAlert: (name) => `Daftar putar "${name}" masih kosong.`,
            playlistsAlertTitle: "📂 Daftar Putar",
            deletePlaylistTitle: "🗑️ Hapus Daftar Putar",
            deletePlaylistConfirm: (name) =>
                `Hapus daftar putar "${name}"? (Lagu di Semua Lagu tidak akan terhapus)`,
            plDetailBack: "← Kembali",
            plDetailPlay: "▶ Putar",
            plDetailEdit: "✏️ Edit Daftar Putar",
            plDetailDelete: "🗑️ Hapus",

            // Schedule & Tasks
            scheduleHeading: "📅 Jadwal",
            scheduleSubtitle: "Atur tugas Anda dan biarkan Melodia mengingatkan Anda!",
            filterAll: "Semua",
            filterToday: "Hari Ini",
            filterUpcoming: "Mendatang",
            syncedPrefix: "● Tersinkron:",
            addTaskHeading: `<span class="green-plus">＋</span> Tambah Tugas Baru`,
            editTaskHeading: `<span class="green-plus">✏️</span> Edit Tugas`,
            taskDescLabel: "Deskripsi Tugas",
            taskDescPlaceholder: "Masukkan nama atau catatan tugas...",
            taskDateLabel: "Tanggal",
            taskTimeLabel: "Waktu",
            taskMusicLabel: "Musik Alarm",
            taskRepeatLabel: "Ulangi",
            repeatOptNone: "Tidak Berulang",
            repeatOptDaily: "Setiap Hari",
            repeatOptWeekdays: "Hari Kerja (Sen–Jum)",
            repeatOptWeekly: "Setiap Minggu",
            repeatOptMonthly: "Setiap Bulan",
            saveTaskBtn: "+ Tambah Tugas",
            saveTaskChangesBtn: "💾 Simpan Perubahan",
            clearTaskBtn: "Bersihkan",
            noImportedMusicOpt: "-- Belum ada lagu (Impor Musik dulu) --",
            defaultAlarmLabel: "Alarm Bawaan",
            emptyTasksToday: "Belum ada tugas hari ini.",
            emptyScheduleAll: "Belum ada jadwal tugas. Tambahkan tugas baru di kolom tengah!",
            emptyScheduleToday: "Tidak ada tugas untuk hari ini.",
            emptyScheduleUpcoming: "Tidak ada tugas mendatang.",
            badgeOverdue: "TERLEWAT",
            badgeDueToday: "HARI INI",
            repeatLabels: {
                daily: "Harian",
                weekdays: "Hari Kerja",
                weekly: "Mingguan",
                monthly: "Bulanan"
            },
            incompleteTaskTitle: "⚠️ Data Belum Lengkap",
            incompleteTaskBody: "Isi Deskripsi Tugas, Tanggal, dan Waktu terlebih dahulu!",
            taskUpdatedTitle: "📅 Jadwal Diperbarui",
            taskUpdatedBody: (desc, time) => `Jadwal "${desc}" berhasil diperbarui ke pukul ${time}!`,
            taskSavedTitle: "📅 Jadwal Tersimpan",
            taskSavedBody: (desc, time) => `Jadwal "${desc}" pada pukul ${time} berhasil disimpan!`,

            // Reminder Toast & Search
            reminderPanelTitle: "🔔 Pengingat Aktif",
            reminderStopBtn: "⏹ Hentikan Alarm",
            reminderNoActiveTitle: "🔔 Tidak ada alarm aktif",
            reminderNoActiveTask: "Belum ada daftar tugas terjadwal",
            reminderNoActiveDesc: "Tambahkan tugas di Jadwal untuk melihat hitung mundur.",
            reminderEditBtn: "✏️ Edit",
            reminderRemoveBtn: "🗑️ Hapus",
            notifMidnightTitle: "📅 Tenggat Hari Ini (00:00)!",
            notifDeadlineTitle: "🔔 Pengingat Tugas!",
            searchResultsHeading: (kw, count) => `🔍 Hasil Pencarian untuk "${kw}" (${count})`,
            searchNoResults: (kw) => `Tidak ada lagu yang cocok dengan "${kw}".`
        },

        en: {
            // Navigation & App (Formal Corporate English — Zero Emojis)
            navHome: "Home",
            navSchedule: "Schedule",
            navAllSongs: "All Tracks",
            navLikedSongs: "Liked Tracks",
            navPlaylists: "Playlists",
            navSettings: "Settings",
            shutdownTitle: "Close Application",
            shutdownConfirm: "Are you sure you want to close the Melodia application?",
            shutdownOk: "Confirm",
            searchPlaceholder: "Search tracks, artists, or genres (Ctrl+K)",

            // Theme & Settings
            settingsHeading: "Settings",
            settingsSubtitle: "Configure display preferences, application language, audio alerts, and system data.",
            themeLabel: "Appearance",
            themeDesc: "Toggle between Light Mode and Dark Mode interface themes",
            darkModeLabel: "Dark Theme",
            lightModeLabel: "Light Theme",
            fullscreenLabel: "Fullscreen",
            fullscreenBadge: "Primary",
            fullscreenDesc: "Hide the Windows taskbar and window title bar while preserving window switching",
            fullscreenOn: "Enabled",
            fullscreenOff: "Disabled",
            languageHeading: "Select your language",
            languageSubheading: "Choose the interface language for the application",
            langIndonesianTitle: "Indonesian",
            langIndonesianDesc: "Indonesian Language",
            langEnglishTitle: "English",
            langEnglishDesc: "English language",
            langActiveBadge: "Active",
            alarmVolLabel: "Alarm Volume",
            alarmVolDesc: "Adjust alert playback volume when a scheduled reminder triggers",
            notifSettingLabel: "Windows Desktop Notification",
            notifSettingDesc: "Allow native Windows system notification banners when alarms trigger",
            notifSettingBtn: "Enable Notifications",
            notifAlertTitle: "Notification Permissions",
            notifAlertStatus: "Current desktop notification permission status: ",
            resetSettingLabel: "Reset Application Data",
            resetSettingDesc: "Restore all scheduled tasks, track metadata, and playlists to default state",
            resetSettingBtn: "Reset All Data",
            resetConfirmTitle: "Confirm Data Reset",
            resetConfirmBody: "Reset all scheduled tasks, track metadata, and playlists to their default state?",
            resetConfirmOk: "Reset",

            // Player & Library
            noSongTitle: "No Track Selected",
            noSongArtist: "Select Import Audio to begin playback",
            noSongGenre: "No Media",
            miniNoSongArtist: "Import audio to begin",
            importMusicBtn: "Import Audio",
            importMusicCardLabel: "Import Audio",
            allSongsHeading: "All Tracks",
            likedSongsHeading: "Liked Tracks",
            playlistsHeading: "Playlists",
            todaysTasksHeading: "To-do Lists",
            nextAlarmHeading: "Upcoming Alarm",
            seeAll: "View All",
            quickAddTask: "New Task",
            noScheduledAlarm: "No Scheduled Alarms",
            emptyHomeSongs: "No audio tracks have been imported. Select \"Import Audio\" to scan a directory or select audio files.",
            emptyAllSongs: "No audio tracks have been imported. Select \"Import Audio\" in the upper-right corner to add tracks.",
            emptyLikedSongs: "No liked tracks found. Mark tracks as liked to display them here.",
            likedEditStart: "Manage",
            likedEditDone: "Done",
            likedInlineEdit: "Edit",
            likedInlineRemove: "Remove",
            createPlaylistBtn: "Create Playlist",
            newPlaylistBtn: "New Playlist",
            shuffleOn: "Shuffle: Enabled",
            shuffleOff: "Shuffle: Disabled",
            repeatOne: "Repeat: Single Track",
            repeatAll: "Repeat: All Tracks",
            repeatOff: "Repeat: Disabled",
            uncategorized: "Uncategorized",
            tracksCount: (n) => `${n} ${n === 1 ? "track" : "tracks"}`,

            // Import Modal & Duplicate Warnings
            importModalTitle: "Import Audio",
            importModalDesc: "Select whether to scan an entire directory automatically or choose individual audio files manually.",
            importModalSub: "Supported audio formats: MP3, WAV, FLAC, OGG, M4A, AAC, OPUS, WMA, AIFF, MIDI, and more.",
            importFolderTitle: "Scan Entire Directory",
            importFolderDesc: "Automatically import all supported audio files within a selected folder",
            importManualTitle: "Select Files Manually",
            importManualDesc: "Choose specific audio files manually from your device",
            cancelBtn: "Cancel",
            okBtn: "Confirm",
            noAudioInFolder: "No supported audio files were found in the selected directory.",
            unsupportedAudioFile: "The selected file is not a supported audio format.",
            duplicateWarningTitle: "Duplicate Track Title Warning",
            duplicateImportedHeader: (n) => `${n} new ${n === 1 ? "track was" : "tracks were"} imported successfully.\n\n`,
            duplicateRejectedBody: (list, extra) =>
                `The following tracks match existing titles in All Tracks and were excluded:\n${list}${extra}`,
            duplicateMoreCount: (n) => `\n...and ${n} additional duplicate ${n === 1 ? "track" : "tracks"}.`,
            folderScanSuccessTitle: "Directory Scan Complete",
            folderScanSuccessBody: (n) => `Directory scan completed. ${n} audio ${n === 1 ? "file was" : "files were"} imported.`,

            // Customize / Edit Song Modal
            editSongModalTitle: "Edit Track Metadata",
            editCoverLabel: "Cover Artwork / GIF",
            editCoverChooseBtn: "Select Image / GIF",
            editCoverResetBtn: "Reset Default",
            editCoverHint: "Supports PNG, JPG, WEBP, GIF, SVG, BMP, AVIF, and more.",
            editCoverRestored: "Default cover artwork restored",
            editTitleLabel: "Track Title",
            editArtistLabel: "Artist",
            editGenreLabel: "Genre",
            editSaveBtn: "Save Changes",
            invalidImageTitle: "Invalid Image Format",
            invalidImageBody: "The selected file is not a supported image or GIF format.",
            imageReadErrorTitle: "File Read Error",
            imageReadErrorBody: "Unable to read the selected image file.",
            emptyTitleAlertTitle: "Validation Required",
            emptyTitleAlertBody: "Track title cannot be empty.",
            duplicateRenameBody: (title) =>
                `The track title "${title}" is already assigned to another entry in All Tracks.\nPlease enter a unique title.`,
            genreClearAll: "Clear all",
            genrePlaceholder: "Search or enter a custom genre...",
            genreAddBtn: "Add",
            genreSelectedCount: (n) => (n > 0 ? `${n} selected` : "Uncategorized"),
            genreEmptyHint: "Uncategorized — select one or more genres below",
            genreNoMatch: (q) => `No matching genre found. Select <strong>Add</strong> to create "${q}".`,

            // Delete Song & Playlists
            deleteSongTitle: "Confirm Track Removal",
            deleteSongConfirm: (title) =>
                `Permanently remove "${title}" from Melodia? The source file on your device will remain intact.`,
            deleteBtn: "Remove",
            playlistModalCreate: "Create New Playlist",
            playlistModalEdit: (name) => `Edit Playlist "${name}"`,
            playlistNamePlaceholder: "Enter playlist title...",
            playlistConfirmBtn: "Save Playlist",
            playlistEmptyAlertTitle: "Validation Required",
            playlistEmptyAlertBody: "Please enter a playlist title before saving.",
            playlistNoSongsHint: "No tracks available in All Tracks. Import audio files first.",
            playlistDetailEmpty: (name) =>
                `The playlist "${name}" contains no tracks. Select "Edit Playlist" to add tracks.`,
            playlistEmptyPlayAlert: (name) => `The playlist "${name}" is currently empty.`,
            playlistsAlertTitle: "Playlists",
            deletePlaylistTitle: "Confirm Playlist Deletion",
            deletePlaylistConfirm: (name) =>
                `Delete playlist "${name}"? Tracks in All Tracks will not be affected.`,
            plDetailBack: "Back",
            plDetailPlay: "Play",
            plDetailEdit: "Edit Playlist",
            plDetailDelete: "Delete",

            // Schedule & Tasks
            scheduleHeading: "Schedule",
            scheduleSubtitle: "Manage scheduled tasks and configure automated audio reminders.",
            filterAll: "All",
            filterToday: "Today",
            filterUpcoming: "Upcoming",
            syncedPrefix: "● Synced:",
            addTaskHeading: `<span class="green-plus">+</span> Create New Task`,
            editTaskHeading: `<span class="green-plus">+</span> Edit Task`,
            taskDescLabel: "Task Description",
            taskDescPlaceholder: "Enter task title or description...",
            taskDateLabel: "Date",
            taskTimeLabel: "Time",
            taskMusicLabel: "Alarm Audio",
            taskRepeatLabel: "Recurrence",
            repeatOptNone: "Does Not Repeat",
            repeatOptDaily: "Daily",
            repeatOptWeekdays: "Weekdays (Mon–Fri)",
            repeatOptWeekly: "Weekly",
            repeatOptMonthly: "Monthly",
            saveTaskBtn: "Save Task",
            saveTaskChangesBtn: "Save Changes",
            clearTaskBtn: "Clear",
            noImportedMusicOpt: "-- No tracks available (Import Audio first) --",
            defaultAlarmLabel: "Default Alarm",
            emptyTasksToday: "No tasks scheduled for today.",
            emptyScheduleAll: "No scheduled tasks found. Create a new task using the form.",
            emptyScheduleToday: "No tasks scheduled for today.",
            emptyScheduleUpcoming: "No upcoming tasks scheduled.",
            badgeOverdue: "OVERDUE",
            badgeDueToday: "DUE TODAY",
            repeatLabels: {
                daily: "Daily",
                weekdays: "Weekdays",
                weekly: "Weekly",
                monthly: "Monthly"
            },
            incompleteTaskTitle: "Incomplete Information",
            incompleteTaskBody: "Please complete the Task Description, Date, and Time fields.",
            taskUpdatedTitle: "Schedule Updated",
            taskUpdatedBody: (desc, time) => `Task "${desc}" has been updated to ${time}.`,
            taskSavedTitle: "Schedule Saved",
            taskSavedBody: (desc, time) => `Task "${desc}" has been scheduled for ${time}.`,

            // Reminder Toast & Search
            reminderPanelTitle: "Active Reminders",
            reminderStopBtn: "Stop Alarm",
            reminderNoActiveTitle: "No Active Alarms",
            reminderNoActiveTask: "No scheduled tasks found",
            reminderNoActiveDesc: "Create a scheduled task in Schedule to monitor countdowns.",
            reminderEditBtn: "Edit",
            reminderRemoveBtn: "Remove",
            notifMidnightTitle: "Task Due Today (00:00)",
            notifDeadlineTitle: "Scheduled Task Reminder",
            searchResultsHeading: (kw, count) => `Search Results for "${kw}" (${count})`,
            searchNoResults: (kw) => `No tracks matched "${kw}".`
        }
    };

    function t(key, ...args) {
        const dict = I18N[currentLang] || I18N.id;
        const val = dict[key] !== undefined ? dict[key] : I18N.id[key];
        const resolved = typeof val === "function" ? val(...args) : val;
        return currentLang === "en" ? stripEmojis(resolved) : resolved;
    }

    const themeSkyCheckbox = document.getElementById("theme-sky-checkbox");
    const themeStatusLabel = document.getElementById("theme-status-label");

    function applyTheme(theme) {
        const isDark = theme === "dark";
        document.body.classList.toggle("dark-mode", isDark);
        localStorage.setItem("melodia_theme", isDark ? "dark" : "light");

        if (themeSkyCheckbox) themeSkyCheckbox.checked = isDark;
        if (themeStatusLabel) {
            themeStatusLabel.textContent = isDark ? t("darkModeLabel") : t("lightModeLabel");
        }
    }

    applyTheme(localStorage.getItem("melodia_theme") || "light");

    if (themeSkyCheckbox) {
        themeSkyCheckbox.addEventListener("change", () => {
            applyTheme(themeSkyCheckbox.checked ? "dark" : "light");
        });
    }

    // Request Native Windows Desktop Notification permission when the app opens
    if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission().catch(() => {});
    }

    function escapeHtml(str) {
        const amp = String.fromCharCode(38);
        return String(str ?? "")
            .replace(/&/g, amp + "amp;")
            .replace(/</g, amp + "lt;")
            .replace(/>/g, amp + "gt;")
            .replace(/"/g, amp + "quot;")
            .replace(/'/g, amp + "#39;");
    }

    function notifyBackend(url) {
        if (window.location.protocol.startsWith("http")) {
            fetch(url).catch(() => {});
        }
    }

    // 0A. IN-APP DIALOG (BROWSER ALERT & CONFIRM REPLACEMENT):
    const appDialogModal = document.getElementById("app-dialog-modal");
    const appDialogTitle = document.getElementById("app-dialog-title");
    const appDialogMessage = document.getElementById("app-dialog-message");
    const appDialogOk = document.getElementById("app-dialog-ok");
    const appDialogCancel = document.getElementById("app-dialog-cancel");
    const appDialogClose = document.getElementById("app-dialog-close");
    let appDialogResolver = null;

    function closeAppDialog(result = false) {
        if (appDialogModal) appDialogModal.classList.remove("open");
        if (appDialogResolver) {
            const resolve = appDialogResolver;
            appDialogResolver = null;
            resolve(result);
        }
    }

    function showAppAlert(message, title = null) {
        const resolvedTitle = title || (currentLang === "en" ? "Melodia" : "🎵 Melodia");
        const cleanTitle = currentLang === "en" ? stripEmojis(resolvedTitle) : resolvedTitle;
        const cleanMsg = currentLang === "en" ? stripEmojis(message) : message;

        return new Promise((resolve) => {
            if (!appDialogModal || !appDialogOk) {
                resolve(true);
                return;
            }
            appDialogResolver = resolve;
            if (appDialogTitle) appDialogTitle.textContent = cleanTitle;
            if (appDialogMessage) {
                appDialogMessage.style.whiteSpace = "pre-line";
                appDialogMessage.textContent = cleanMsg;
            }
            if (appDialogCancel) appDialogCancel.style.display = "none";
            appDialogOk.textContent = t("okBtn");
            appDialogOk.style.background = "";
            appDialogModal.classList.add("open");
            appDialogOk.focus();
        });
    }

    function showAppConfirm(message, title = null, okLabel = null, isDanger = false) {
        const resolvedTitle = title || (currentLang === "en" ? "Confirmation" : "⚠️ Konfirmasi");
        const cleanTitle = currentLang === "en" ? stripEmojis(resolvedTitle) : resolvedTitle;
        const cleanMsg = currentLang === "en" ? stripEmojis(message) : message;
        const cleanOk = currentLang === "en" ? stripEmojis(okLabel || t("okBtn")) : (okLabel || t("okBtn"));

        return new Promise((resolve) => {
            if (!appDialogModal || !appDialogOk) {
                resolve(true);
                return;
            }
            appDialogResolver = resolve;
            if (appDialogTitle) appDialogTitle.textContent = cleanTitle;
            if (appDialogMessage) {
                appDialogMessage.style.whiteSpace = "pre-line";
                appDialogMessage.textContent = cleanMsg;
            }
            if (appDialogCancel) {
                appDialogCancel.style.display = "inline-block";
                appDialogCancel.textContent = t("cancelBtn");
            }
            appDialogOk.textContent = cleanOk;
            appDialogOk.style.background = isDanger ? "#ef4444" : "";
            appDialogModal.classList.add("open");
            appDialogOk.focus();
        });
    }

    if (appDialogOk) appDialogOk.addEventListener("click", () => closeAppDialog(true));
    if (appDialogCancel) appDialogCancel.addEventListener("click", () => closeAppDialog(false));
    if (appDialogClose) appDialogClose.addEventListener("click", () => closeAppDialog(false));
    if (appDialogModal) {
        appDialogModal.addEventListener("click", (e) => {
            if (e.target === appDialogModal) closeAppDialog(false);
        });
    }

    // 0B. PERMANENT LOCAL DATABASE (INDEXEDDB) FOR ALL AUDIO FILES:
    const DB_NAME = "MelodiaAudioDB";
    const STORE_NAME = "songs";

    function openAudioDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function saveSongToDB(songData) {
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");
            const store = tx.objectStore(STORE_NAME);
            const req = store.add(songData);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function updateSongInDB(dbId, updates) {
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");
            const store = tx.objectStore(STORE_NAME);
            const getReq = store.get(dbId);
            getReq.onsuccess = () => {
                const record = getReq.result;
                if (!record) return resolve();
                Object.assign(record, updates);
                const putReq = store.put(record);
                putReq.onsuccess = () => resolve();
                putReq.onerror = () => reject(putReq.error);
            };
            getReq.onerror = () => reject(getReq.error);
        });
    }

    async function deleteSongFromDB(dbId) {
        if (!dbId) return;
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");
            const store = tx.objectStore(STORE_NAME);
            const req = store.delete(dbId);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async function loadAllSongsFromDB() {
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readonly");
            const store = tx.objectStore(STORE_NAME);
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    }

    function formatLocalDate(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const d = String(dateObj.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function getLocalTodayStr() {
        return formatLocalDate(new Date());
    }

    function isTaskOverdue(task) {
        if (!task.date || !task.time) return false;
        const deadline = new Date(`${task.date}T${task.time}:00`);
        return new Date() > deadline;
    }

    // 0C. COMPLETE MUSIC GENRE CATALOG & MULTI-GENRE HELPERS:
    const DEFAULT_GENRE_CATALOG = [
        "Pop",
        "K-Pop",
        "J-Pop",
        "Indie Pop",
        "Synth-Pop",
        "Electropop",
        "Pop Indonesia",
        "Rock",
        "Alternative Rock",
        "Indie Rock",
        "Pop Rock",
        "Classic Rock",
        "Punk",
        "Metal",
        "Hard Rock",
        "Hip-Hop",
        "Rap",
        "Trap",
        "R&B",
        "Soul",
        "Neo-Soul",
        "Funk",
        "Electronic",
        "EDM",
        "House",
        "Deep House",
        "Techno",
        "Trance",
        "Dubstep",
        "Drum & Bass",
        "Ambient",
        "Chillout",
        "Downtempo",
        "Synthwave",
        "Lo-Fi",
        "Lo-Fi Beats",
        "Study / Focus",
        "Instrumental",
        "Acoustic",
        "Piano",
        "Jazz",
        "Smooth Jazz",
        "Blues",
        "Classical",
        "Orchestral",
        "Soundtrack / OST",
        "Anime OST",
        "Game OST",
        "Country",
        "Folk",
        "Reggae",
        "Ska",
        "Latin",
        "Reggaeton",
        "Bossa Nova",
        "Dangdut",
        "Gospel / Religi",
        "World",
        "Podcast / Spoken",
        "Alarm / Ringtone"
    ];

    let customUserGenres = JSON.parse(localStorage.getItem("melodia_custom_genres") || "[]");

    function saveCustomUserGenres() {
        try {
            localStorage.setItem("melodia_custom_genres", JSON.stringify(customUserGenres));
        } catch (_) {}
    }

    function parseGenreList(rawGenre) {
        const items = Array.isArray(rawGenre)
            ? rawGenre
            : String(rawGenre || "").split(/[,;|]+/);

        const seen = new Set();
        const result = [];
        items.forEach(item => {
            const clean = String(item || "").trim().replace(/\s+/g, " ");
            if (!clean) return;
            const key = clean.toLowerCase();
            if (key === "uncategorized" || key === "belum dikategorikan") return;
            if (!seen.has(key)) {
                seen.add(key);
                result.push(clean);
            }
        });
        return result;
    }

    function formatGenresDisplay(genresOrRaw) {
        const list = parseGenreList(genresOrRaw);
        return list.length > 0 ? list.join(", ") : t("uncategorized");
    }

    function renderGenreBadgesHtml(genresOrRaw) {
        const list = parseGenreList(genresOrRaw);
        if (list.length === 0) {
            return `<span class="genre-badge">${escapeHtml(t("uncategorized"))}</span>`;
        }
        return list
            .map(g => `<span class="genre-badge">${escapeHtml(g)}</span>`)
            .join(" ");
    }

    function registerGenresToCatalog(genresList) {
        const existingLower = new Set([
            ...DEFAULT_GENRE_CATALOG.map(g => g.toLowerCase()),
            ...customUserGenres.map(g => g.toLowerCase())
        ]);
        let added = false;
        parseGenreList(genresList).forEach(g => {
            if (!existingLower.has(g.toLowerCase())) {
                existingLower.add(g.toLowerCase());
                customUserGenres.push(g);
                added = true;
            }
        });
        if (added) saveCustomUserGenres();
    }

    function getAllAvailableGenres() {
        const seen = new Set();
        const merged = [];
        [...customUserGenres, ...DEFAULT_GENRE_CATALOG].forEach(g => {
            const clean = String(g || "").trim();
            if (!clean) return;
            const key = clean.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                merged.push(clean);
            }
        });
        return merged;
    }

    // 1. MELODIA INITIAL STATE & DATA:
    const DEFAULT_COVER = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80";
    const mainAudio = new Audio();
    const alarmAudio = new Audio();
    alarmAudio.loop = true;

    let isPlaying = false;
    let wasPlayingBeforeAlarm = false;
    let currentPage = "home";
    let editingTaskId = null;
    let isLikedEditMode = false;
    let scheduleFilter = "all";

    let songMetaOverrides = JSON.parse(localStorage.getItem("melodia_song_meta") || "{}");

    function saveMetaOverridesSafely() {
        try {
            localStorage.setItem("melodia_song_meta", JSON.stringify(songMetaOverrides));
        } catch (err) {
            const compactOverrides = {};
            Object.keys(songMetaOverrides).forEach(k => {
                const { title, artist, genre, genres } = songMetaOverrides[k];
                compactOverrides[k] = { title, artist, genre, genres };
            });
            try {
                localStorage.setItem("melodia_song_meta", JSON.stringify(compactOverrides));
            } catch (_) {}
        }
    }

    function applyMetaOverride(songObj) {
        const ov = songMetaOverrides[songObj.id];
        if (ov) {
            if (ov.title) songObj.title = ov.title;
            if (ov.artist) songObj.artist = ov.artist;
            if (Array.isArray(ov.genres) && ov.genres.length > 0) {
                songObj.genres = parseGenreList(ov.genres);
                songObj.genre = formatGenresDisplay(songObj.genres);
            } else if (ov.genre) {
                songObj.genres = parseGenreList(ov.genre);
                songObj.genre = formatGenresDisplay(songObj.genres);
            }
            if (ov.cover) songObj.cover = ov.cover;
        }
        songObj.genres = parseGenreList(songObj.genres || songObj.genre);
        songObj.genre = formatGenresDisplay(songObj.genres);
        registerGenresToCatalog(songObj.genres);
        if (!songObj.cover) songObj.cover = DEFAULT_COVER;
        return songObj;
    }

    let songs = [];
    let currentSongIndex = 0;
    let likedTitles = JSON.parse(localStorage.getItem("melodia_liked") || "[]");
    let customPlaylists = JSON.parse(localStorage.getItem("melodia_custom_playlists") || "[]");
    let activeCustomPlaylistId = null;
    let editingCustomPlaylistId = null;
    let editingSongId = null;
    let pendingEditSongCover = null;
    let pendingEditSongGenres = [];
    let tasks = JSON.parse(localStorage.getItem("melodia_tasks_v2") || "null") || [];

    // 2. MAIN MUSIC PLAYER + MINI PLAYER + VINYL + EQUALIZER + VOLUME:
    const heroCover = document.getElementById("hero-cover");
    const heroTitle = document.getElementById("hero-title");
    const heroArtist = document.getElementById("hero-artist");
    const heroGenre = document.getElementById("hero-genre");
    const heroLikeBtn = document.getElementById("hero-like-btn");
    const heroEditBtn = document.getElementById("hero-edit-btn");
    const vinylDisc = document.getElementById("vinyl-disc");
    const eqBars = document.getElementById("equalizer-bars");
    const playPauseBtn = document.getElementById("play-pause-btn");
    const shuffleBtn = document.getElementById("shuffle-btn");
    const repeatBtn = document.getElementById("repeat-btn");
    const progressBar = document.getElementById("progress-bar");
    const currentTimeEl = document.getElementById("current-time");
    const totalDurationEl = document.getElementById("total-duration");

    const miniCover = document.getElementById("mini-cover");
    const miniTitle = document.getElementById("mini-title");
    const miniArtist = document.getElementById("mini-artist");
    const miniPlayBtn = document.getElementById("mini-play-btn");

    const PLAY_SVG = `<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    const PAUSE_SVG = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`;

    let isShuffle = localStorage.getItem("melodia_shuffle") === "true";
    let repeatMode = localStorage.getItem("melodia_repeat") || "off";
    let shuffleHistory = [];
    let shuffleQueue = [];

    function setPlaybackUI(playing) {
        isPlaying = playing;
        if (playPauseBtn) playPauseBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
        if (miniPlayBtn) miniPlayBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
        if (vinylDisc) vinylDisc.classList.toggle("spinning", playing);
        if (eqBars) eqBars.classList.toggle("playing", playing);
    }

    function updateShuffleRepeatUI() {
        mainAudio.loop = (repeatMode === "one");

        if (shuffleBtn) {
            shuffleBtn.classList.toggle("active", isShuffle);
            shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
            shuffleBtn.title = isShuffle ? t("shuffleOn") : t("shuffleOff");
        }
        if (repeatBtn) {
            const isRepeatActive = repeatMode !== "off";
            repeatBtn.classList.toggle("active", isRepeatActive);
            repeatBtn.classList.toggle("repeat-one", repeatMode === "one");
            repeatBtn.setAttribute("aria-pressed", String(isRepeatActive));
            repeatBtn.title =
                repeatMode === "one"
                    ? t("repeatOne")
                    : repeatMode === "all"
                    ? t("repeatAll")
                    : t("repeatOff");
        }
    }

    function getNextShuffleIndex() {
        if (songs.length <= 1) return currentSongIndex;

        shuffleQueue = shuffleQueue.filter(i => i >= 0 && i < songs.length && i !== currentSongIndex);
        if (shuffleQueue.length === 0) {
            for (let i = 0; i < songs.length; i++) {
                if (i !== currentSongIndex) shuffleQueue.push(i);
            }
            for (let i = shuffleQueue.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffleQueue[i], shuffleQueue[j]] = [shuffleQueue[j], shuffleQueue[i]];
            }
        }
        return shuffleQueue.shift();
    }

    function updateNowPlayingDisplay() {
        if (heroEditBtn) {
            heroEditBtn.textContent = currentLang === "en" ? "Edit" : "✏️";
        }

        if (songs.length === 0 || !songs[currentSongIndex]) {
            if (heroCover) heroCover.src = DEFAULT_COVER;
            if (heroTitle) heroTitle.textContent = t("noSongTitle");
            if (heroArtist) heroArtist.textContent = t("noSongArtist");
            if (heroGenre) heroGenre.textContent = t("noSongGenre");
            if (miniCover) miniCover.src = DEFAULT_COVER;
            if (miniTitle) miniTitle.textContent = t("noSongTitle");
            if (miniArtist) miniArtist.textContent = t("miniNoSongArtist");
            if (heroLikeBtn) {
                heroLikeBtn.textContent = currentLang === "en" ? "Like" : "🤍";
            }
            if (progressBar) progressBar.value = 0;
            if (currentTimeEl) currentTimeEl.textContent = "00:00";
            if (totalDurationEl) totalDurationEl.textContent = "00:00";
            return;
        }
        const s = songs[currentSongIndex];
        const genreLabel = formatGenresDisplay(s.genres || s.genre);
        const isLiked = likedTitles.includes(s.title);
        if (heroCover) heroCover.src = s.cover;
        if (heroTitle) heroTitle.textContent = s.title;
        if (heroArtist) heroArtist.textContent = s.artist;
        if (heroGenre) heroGenre.textContent = genreLabel;
        if (miniCover) miniCover.src = s.cover;
        if (miniTitle) miniTitle.textContent = s.title;
        if (miniArtist) miniArtist.textContent = s.artist;
        if (heroLikeBtn) {
            heroLikeBtn.textContent = currentLang === "en"
                ? (isLiked ? "Liked" : "Like")
                : (isLiked ? "❤️" : "🤍");
        }
    }

    function loadSong(index, autoPlay = true) {
        if (songs.length === 0) {
            currentSongIndex = 0;
            mainAudio.pause();
            mainAudio.removeAttribute("src");
            setPlaybackUI(false);
            updateNowPlayingDisplay();
            renderPlaylistCards();
            if (currentPage === "playlist" || currentPage === "liked") {
                renderFullLibrary(currentPage);
            } else if (currentPage === "playlists") {
                renderCustomPlaylistsPage();
            }
            return;
        }

        currentSongIndex = (index + songs.length) % songs.length;
        const s = songs[currentSongIndex];

        updateNowPlayingDisplay();
        mainAudio.src = s.src;

        if (autoPlay) {
            mainAudio.play().catch(() => {});
            setPlaybackUI(true);
        } else {
            setPlaybackUI(false);
        }
        renderPlaylistCards();
        if (currentPage === "playlist" || currentPage === "liked") {
            renderFullLibrary(currentPage);
        } else if (currentPage === "playlists") {
            renderCustomPlaylistsPage();
        }
    }

    function playNextSong(fromEnded = false) {
        if (songs.length === 0) return;

        if (fromEnded && repeatMode === "one") {
            mainAudio.currentTime = 0;
            mainAudio.play().catch(() => {});
            setPlaybackUI(true);
            return;
        }

        if (isShuffle) {
            shuffleHistory.push(currentSongIndex);
            const nextIdx = getNextShuffleIndex();
            loadSong(nextIdx, true);
            return;
        }

        if (fromEnded && repeatMode === "off" && currentSongIndex >= songs.length - 1) {
            mainAudio.currentTime = 0;
            if (progressBar) progressBar.value = 0;
            if (currentTimeEl) currentTimeEl.textContent = "00:00";
            setPlaybackUI(false);
            return;
        }

        loadSong(currentSongIndex + 1, true);
    }

    function playPrevSong() {
        if (songs.length === 0) return;

        if (mainAudio.currentTime > 3) {
            mainAudio.currentTime = 0;
            if (!isPlaying) {
                mainAudio.play().catch(() => {});
                setPlaybackUI(true);
            }
            return;
        }

        if (isShuffle && shuffleHistory.length > 0) {
            const prevIdx = shuffleHistory.pop();
            loadSong(prevIdx, true);
            return;
        }

        loadSong(currentSongIndex - 1, true);
    }

    function togglePlayPause() {
        if (songs.length === 0) return;
        if (!mainAudio.src) {
            loadSong(0, true);
            return;
        }
        if (isPlaying) {
            mainAudio.pause();
            setPlaybackUI(false);
        } else {
            mainAudio.play().catch(() => {});
            setPlaybackUI(true);
        }
    }

    if (shuffleBtn) {
        shuffleBtn.addEventListener("click", () => {
            isShuffle = !isShuffle;
            shuffleQueue = [];
            if (!isShuffle) shuffleHistory = [];
            localStorage.setItem("melodia_shuffle", String(isShuffle));
            updateShuffleRepeatUI();
        });
    }

    if (repeatBtn) {
        repeatBtn.addEventListener("click", () => {
            repeatMode =
                repeatMode === "off"
                    ? "one"
                    : repeatMode === "one"
                    ? "all"
                    : "off";
            localStorage.setItem("melodia_repeat", repeatMode);
            updateShuffleRepeatUI();
        });
    }

    bindClick("play-pause-btn", togglePlayPause);
    bindClick("mini-play-btn", togglePlayPause);
    bindClick("next-btn", () => playNextSong(false));
    bindClick("mini-next-btn", () => playNextSong(false));
    bindClick("prev-btn", playPrevSong);
    bindClick("mini-prev-btn", playPrevSong);
    mainAudio.addEventListener("ended", () => playNextSong(true));

    updateShuffleRepeatUI();

    if (heroEditBtn) {
        heroEditBtn.addEventListener("click", () => {
            if (songs[currentSongIndex]) {
                openEditSongModal(songs[currentSongIndex]);
            }
        });
    }

    if (heroLikeBtn) {
        heroLikeBtn.addEventListener("click", () => {
            if (songs.length === 0 || !songs[currentSongIndex]) return;
            const title = songs[currentSongIndex].title;
            if (likedTitles.includes(title)) {
                likedTitles = likedTitles.filter(t => t !== title);
            } else {
                likedTitles.push(title);
            }
            updateNowPlayingDisplay();
            notifyBackend(`/api/toggle-like?title=${encodeURIComponent(title)}`);
            localStorage.setItem("melodia_liked", JSON.stringify(likedTitles));
            if (currentPage === "liked") {
                renderFullLibrary("liked");
            }
        });
    }

    function fmtSec(sec) {
        if (isNaN(sec)) return "00:00";
        const m = String(Math.floor(sec / 60)).padStart(2, "0");
        const s = String(Math.floor(sec % 60)).padStart(2, "0");
        return `${m}:${s}`;
    }

    mainAudio.addEventListener("loadedmetadata", () => {
        if (totalDurationEl) totalDurationEl.textContent = fmtSec(mainAudio.duration);
    });

    mainAudio.addEventListener("timeupdate", () => {
        if (!mainAudio.duration) return;
        if (progressBar) progressBar.value = (mainAudio.currentTime / mainAudio.duration) * 100;
        if (currentTimeEl) currentTimeEl.textContent = fmtSec(mainAudio.currentTime);
    });

    if (progressBar) {
        progressBar.addEventListener("input", () => {
            if (!mainAudio.duration) return;
            mainAudio.currentTime = (progressBar.value / 100) * mainAudio.duration;
        });
    }

    const volumeSlider = document.getElementById("volume-slider");
    const volMuteBtn = document.getElementById("vol-mute-btn");
    const volPercent = document.getElementById("vol-percent");
    let lastVolume = 0.75;

    mainAudio.volume = lastVolume;

    function updateVolumeIconUI() {
        if (!volMuteBtn) return;
        const v = mainAudio.volume;
        if (currentLang === "en") {
            volMuteBtn.textContent = v === 0 ? "Mute" : "Vol";
            volMuteBtn.style.fontSize = "0.74rem";
            volMuteBtn.style.fontWeight = "700";
        } else {
            volMuteBtn.textContent = v === 0 ? "🔇" : v < 0.5 ? "🔉" : "🔊";
            volMuteBtn.style.fontSize = "";
            volMuteBtn.style.fontWeight = "";
        }
    }

    if (volumeSlider && volMuteBtn && volPercent) {
        volumeSlider.addEventListener("input", () => {
            const val = volumeSlider.value / 100;
            mainAudio.volume = val;
            volPercent.textContent = `${volumeSlider.value}%`;
            updateVolumeIconUI();
        });

        volMuteBtn.addEventListener("click", () => {
            if (mainAudio.volume > 0) {
                lastVolume = mainAudio.volume;
                mainAudio.volume = 0;
                volumeSlider.value = 0;
                volPercent.textContent = "0%";
            } else {
                mainAudio.volume = lastVolume;
                volumeSlider.value = Math.round(lastVolume * 100);
                volPercent.textContent = `${volumeSlider.value}%`;
            }
            updateVolumeIconUI();
        });
    }

    // 3. ALL SONGS, ALARM DROPDOWN, & IMPORT MUSIC (WITH DUPLICATE TITLE PROTECTION):
    const playlistCardsRow = document.getElementById("playlist-cards-row");
    const musicFileInput = document.getElementById("music-file-input");
    const inputTaskMusic = document.getElementById("input-task-music");
    const addMusicCardBtn = document.getElementById("add-music-card-btn");

    const ALL_AUDIO_ACCEPT = "audio/*,.mp3,.wav,.wave,.ogg,.oga,.opus,.flac,.aac,.m4a,.m4b,.m4p,.wma,.webm,.aif,.aiff,.aifc,.alac,.amr,.ape,.au,.caf,.dts,.ac3,.eac3,.mid,.midi,.mka,.mpc,.ra,.ram,.snd,.spx,.tta,.voc,.wv,.3gp,.3g2";
    if (musicFileInput) {
        musicFileInput.setAttribute("accept", ALL_AUDIO_ACCEPT);
        musicFileInput.setAttribute("multiple", "multiple");
    }

    const musicFolderInput = document.createElement("input");
    musicFolderInput.type = "file";
    musicFolderInput.id = "music-folder-input";
    musicFolderInput.setAttribute("webkitdirectory", "");
    musicFolderInput.setAttribute("directory", "");
    musicFolderInput.setAttribute("multiple", "");
    musicFolderInput.hidden = true;
    document.body.appendChild(musicFolderInput);

    const AUDIO_EXT_REGEX = /\.(mp3|wav|wave|ogg|oga|opus|flac|aac|m4a|m4b|m4p|wma|webm|aif|aiff|aifc|alac|amr|ape|au|caf|dts|ac3|eac3|mid|midi|mka|mpc|ra|ram|snd|spx|tta|voc|wv|3gp|3g2)$/i;

    function isPlayableAudioFile(file) {
        if (!file) return false;
        const mime = (file.type || "").toLowerCase();
        if (mime.startsWith("audio/")) return true;
        if (AUDIO_EXT_REGEX.test(file.name)) return true;
        if (mime && mainAudio.canPlayType(mime) !== "") return true;
        return false;
    }

    let importChoiceModal = document.getElementById("import-choice-modal");
    if (!importChoiceModal) {
        importChoiceModal = document.createElement("div");
        importChoiceModal.id = "import-choice-modal";
        importChoiceModal.style.cssText = [
            "position:fixed",
            "inset:0",
            "background:rgba(15,23,42,0.55)",
            "backdrop-filter:blur(8px)",
            "-webkit-backdrop-filter:blur(8px)",
            "display:none",
            "align-items:center",
            "justify-content:center",
            "z-index:10000",
            "padding:16px"
        ].join(";");
        document.body.appendChild(importChoiceModal);
    }

    function renderImportChoiceModalContent() {
        if (!importChoiceModal) return;
        const folderIconHtml = currentLang === "en" ? "" : `<span style="font-size:1.5rem;">📁</span>`;
        const manualIconHtml = currentLang === "en" ? "" : `<span style="font-size:1.5rem;">🎶</span>`;

        importChoiceModal.innerHTML = `
            <div id="import-choice-box" style="width:100%; max-width:440px; border-radius:22px; padding:22px 24px; box-shadow:0 24px 55px rgba(15,23,42,0.42); border:1.5px solid rgba(255,255,255,0.65);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="font-size:1.12rem; font-weight:800; margin:0;">${escapeHtml(t("importModalTitle"))}</h3>
                    <button id="import-choice-close" style="background:transparent; border:none; font-size:1.1rem; cursor:pointer; color:inherit;">✕</button>
                </div>
                <p style="font-size:0.84rem; opacity:0.85; line-height:1.45; margin-bottom:16px;">
                    ${escapeHtml(t("importModalDesc"))}
                    <br><span style="font-size:0.74rem; opacity:0.75;">${escapeHtml(t("importModalSub"))}</span>
                </p>
                <div style="display:flex; flex-direction:column; gap:10px;">
                    <button id="import-mode-folder-btn" style="display:flex; align-items:center; gap:12px; width:100%; text-align:left; padding:13px 15px; border-radius:14px; border:1.5px solid #84cc16; background:linear-gradient(135deg, rgba(163,230,53,0.22), rgba(132,204,22,0.12)); color:inherit; cursor:pointer;">
                        ${folderIconHtml}
                        <div>
                            <div style="font-weight:800; font-size:0.92rem;">${escapeHtml(t("importFolderTitle"))}</div>
                            <div style="font-size:0.75rem; opacity:0.8;">${escapeHtml(t("importFolderDesc"))}</div>
                        </div>
                    </button>
                    <button id="import-mode-manual-btn" style="display:flex; align-items:center; gap:12px; width:100%; text-align:left; padding:13px 15px; border-radius:14px; border:1.5px solid rgba(148,163,184,0.45); background:rgba(255,255,255,0.12); color:inherit; cursor:pointer;">
                        ${manualIconHtml}
                        <div>
                            <div style="font-weight:800; font-size:0.92rem;">${escapeHtml(t("importManualTitle"))}</div>
                            <div style="font-size:0.75rem; opacity:0.8;">${escapeHtml(t("importManualDesc"))}</div>
                        </div>
                    </button>
                </div>
                <div style="display:flex; justify-content:flex-end; margin-top:16px;">
                    <button id="import-choice-cancel" class="btn-cancel" style="padding:8px 16px;">${escapeHtml(t("cancelBtn"))}</button>
                </div>
            </div>
        `;

        bindClick("import-choice-close", closeImportChoiceModal);
        bindClick("import-choice-cancel", closeImportChoiceModal);
        bindClick("import-mode-folder-btn", () => {
            closeImportChoiceModal();
            musicFolderInput.click();
        });
        bindClick("import-mode-manual-btn", () => {
            closeImportChoiceModal();
            if (musicFileInput) musicFileInput.click();
        });
    }

    function openImportChoiceModal() {
        renderImportChoiceModalContent();
        const box = document.getElementById("import-choice-box");
        const isDark = document.body.classList.contains("dark-mode");
        if (box) {
            box.style.background = isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(241, 246, 255, 0.97)";
            box.style.color = isDark ? "#f8fafc" : "#0f172a";
            box.style.borderColor = isDark ? "rgba(148, 163, 184, 0.28)" : "#ffffff";
        }
        importChoiceModal.style.display = "flex";
    }

    function closeImportChoiceModal() {
        if (importChoiceModal) importChoiceModal.style.display = "none";
    }

    importChoiceModal.addEventListener("click", (e) => {
        if (e.target === importChoiceModal) closeImportChoiceModal();
    });

    function syncTaskMusicOptions() {
        if (!inputTaskMusic) return;
        const currentVal = inputTaskMusic.value;
        inputTaskMusic.innerHTML = "";

        if (songs.length === 0) {
            const emptyOpt = document.createElement("option");
            emptyOpt.value = "";
            emptyOpt.textContent = t("noImportedMusicOpt");
            inputTaskMusic.appendChild(emptyOpt);
            return;
        }

        songs.forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.src;
            opt.textContent = `${s.title} — ${s.artist}`;
            inputTaskMusic.appendChild(opt);
        });
        if (currentVal && Array.from(inputTaskMusic.options).some(o => o.value === currentVal)) {
            inputTaskMusic.value = currentVal;
        }
    }

    function renderPlaylistCards() {
        if (!playlistCardsRow) return;
        playlistCardsRow.innerHTML = "";

        if (songs.length === 0) {
            const emptyNotice = document.createElement("div");
            emptyNotice.style.cssText = "grid-column: span 3; display:flex; align-items:center; justify-content:center; padding:16px; color:#64748b; font-size:0.86rem; text-align:center;";
            emptyNotice.textContent = t("emptyHomeSongs");
            playlistCardsRow.appendChild(emptyNotice);
            if (addMusicCardBtn) playlistCardsRow.appendChild(addMusicCardBtn);
            return;
        }

        songs.slice(0, 3).forEach((s, idx) => {
            const card = document.createElement("div");
            card.className = `pl-card ${idx === currentSongIndex ? "active-song-card" : ""}`;
            const genreText = formatGenresDisplay(s.genres || s.genre);
            card.innerHTML = `
                <img src="${s.cover}" alt="${escapeHtml(s.title)}">
                <h4>${escapeHtml(s.title)}</h4>
                <span>${escapeHtml(s.artist)} • ${escapeHtml(genreText)}</span>
            `;
            card.addEventListener("click", () => loadSong(idx, true));
            playlistCardsRow.appendChild(card);
        });

        if (addMusicCardBtn) playlistCardsRow.appendChild(addMusicCardBtn);
    }

    if (addMusicCardBtn) {
        addMusicCardBtn.addEventListener("click", openImportChoiceModal);
    }
    bindClick("lib-add-music-btn", openImportChoiceModal);

    loadAllSongsFromDB().then(savedItems => {
        if (savedItems.length > 0) {
            const seenNormalized = new Set();
            savedItems.forEach(item => {
                const blobUrl = URL.createObjectURL(item.fileBlob);
                const parsedGenres = parseGenreList(item.genres || item.genre);
                const loadedSong = applyMetaOverride({
                    id: `db-${item.id}`,
                    dbId: item.id,
                    src: blobUrl,
                    title: item.title,
                    artist: item.artist,
                    genres: parsedGenres,
                    genre: formatGenresDisplay(parsedGenres),
                    cover: item.cover
                });
                const norm = normalizeSongTitle(loadedSong.title);
                if (!seenNormalized.has(norm)) {
                    seenNormalized.add(norm);
                    songs.unshift(loadedSong);
                }
            });
            syncTaskMusicOptions();
            loadSong(0, false);
        }
    }).catch(() => {});

    // Extract title/artist/genres/cover BEFORE inserting into All Songs so ID3 title duplicates are also caught
    function extractAudioMetadata(file) {
        const cleanName = file.name.replace(/\.[^/.]+$/, "").trim();
        const extLabel = (file.name.split(".").pop() || "Audio").toUpperCase();
        const meta = {
            title: cleanName,
            artist: `Local ${extLabel}`,
            genres: [],
            genre: t("uncategorized"),
            cover: DEFAULT_COVER
        };

        if (!window.jsmediatags) {
            return Promise.resolve(meta);
        }

        return new Promise((resolve) => {
            let settled = false;
            const finish = () => {
                if (settled) return;
                settled = true;
                resolve(meta);
            };
            const timer = setTimeout(finish, 1500);

            window.jsmediatags.read(file, {
                onSuccess: (tag) => {
                    clearTimeout(timer);
                    if (tag.tags.title && tag.tags.title.trim()) meta.title = tag.tags.title.trim();
                    if (tag.tags.artist && tag.tags.artist.trim()) meta.artist = tag.tags.artist.trim();
                    if (tag.tags.genre && tag.tags.genre.trim()) {
                        meta.genres = parseGenreList(tag.tags.genre);
                        meta.genre = formatGenresDisplay(meta.genres);
                        registerGenresToCatalog(meta.genres);
                    }
                    if (tag.tags.picture) {
                        const { data, format } = tag.tags.picture;
                        let b64 = "";
                        for (let i = 0; i < data.length; i++) b64 += String.fromCharCode(data[i]);
                        meta.cover = `data:${format};base64,${btoa(b64)}`;
                    }
                    finish();
                },
                onError: () => {
                    clearTimeout(timer);
                    finish();
                }
            });
        });
    }

    async function processImportedAudioFiles(rawFileList, mode = "manual") {
        const allFiles = Array.from(rawFileList || []);
        if (allFiles.length === 0) return;

        const audioFiles = allFiles.filter(isPlayableAudioFile);
        if (audioFiles.length === 0) {
            await showAppAlert(
                mode === "folder" ? t("noAudioInFolder") : t("unsupportedAudioFile"),
                t("importModalTitle")
            );
            return;
        }

        const existingNormalizedTitles = new Set(
            songs.map(s => normalizeSongTitle(s.title))
        );

        const resolvedList = await Promise.all(
            audioFiles.map(async (file) => ({
                file,
                meta: await extractAudioMetadata(file)
            }))
        );

        const acceptedSongs = [];
        const duplicateTitles = [];

        resolvedList.forEach(({ file, meta }, idx) => {
            const normTitle = normalizeSongTitle(meta.title);

            if (!normTitle || existingNormalizedTitles.has(normTitle)) {
                duplicateTitles.push(meta.title || file.name);
                return;
            }

            existingNormalizedTitles.add(normTitle);

            const url = URL.createObjectURL(file);
            const newSong = {
                id: `temp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
                src: url,
                title: meta.title,
                artist: meta.artist,
                genres: meta.genres,
                genre: meta.genre,
                cover: meta.cover
            };

            songs.unshift(newSong);
            acceptedSongs.push(newSong);

            saveSongToDB({
                title: newSong.title,
                artist: newSong.artist,
                genres: newSong.genres,
                genre: newSong.genre,
                cover: newSong.cover,
                fileBlob: file
            }).then(insertedId => {
                newSong.dbId = insertedId;
                newSong.id = `db-${insertedId}`;
            }).catch(() => {});
        });

        if (acceptedSongs.length > 0) {
            syncTaskMusicOptions();
            const startIdx = Math.max(0, songs.indexOf(acceptedSongs[0]));
            loadSong(startIdx, true);

            const importedNames = acceptedSongs.slice(0, 25).map(s => s.title).join("|");
            notifyBackend(`/api/import-audio?mode=${encodeURIComponent(mode)}&count=${acceptedSongs.length}&files=${encodeURIComponent(importedNames)}`);
        }

        if (duplicateTitles.length > 0) {
            const previewList = duplicateTitles
                .slice(0, 5)
                .map(title => `• "${title}"`)
                .join("\n");
            const extraCount = duplicateTitles.length > 5
                ? t("duplicateMoreCount", duplicateTitles.length - 5)
                : "";
            const importedHeader = acceptedSongs.length > 0
                ? t("duplicateImportedHeader", acceptedSongs.length)
                : "";

            await showAppAlert(
                `${importedHeader}${t("duplicateRejectedBody", previewList, extraCount)}`,
                t("duplicateWarningTitle")
            );
        } else if (mode === "folder" && acceptedSongs.length > 0) {
            await showAppAlert(
                t("folderScanSuccessBody", acceptedSongs.length),
                t("folderScanSuccessTitle")
            );
        }
    }

    if (musicFileInput) {
        musicFileInput.addEventListener("change", (e) => {
            processImportedAudioFiles(e.target.files, "manual");
            musicFileInput.value = "";
        });
    }

    musicFolderInput.addEventListener("change", (e) => {
        processImportedAudioFiles(e.target.files, "folder");
        musicFolderInput.value = "";
    });

    async function deleteSongFromApp(songObj) {
        const confirmed = await showAppConfirm(
            t("deleteSongConfirm", songObj.title),
            t("deleteSongTitle"),
            t("deleteBtn"),
            true
        );
        if (!confirmed) return;

        const deletedIdx = songs.indexOf(songObj);
        if (deletedIdx === -1) return;

        if (songObj.dbId) {
            await deleteSongFromDB(songObj.dbId).catch(() => {});
        }

        if (songObj.src && songObj.src.startsWith("blob:")) {
            URL.revokeObjectURL(songObj.src);
        }

        songs.splice(deletedIdx, 1);

        if (likedTitles.includes(songObj.title)) {
            likedTitles = likedTitles.filter(title => title !== songObj.title);
            localStorage.setItem("melodia_liked", JSON.stringify(likedTitles));
        }

        if (songMetaOverrides[songObj.id]) {
            delete songMetaOverrides[songObj.id];
            saveMetaOverridesSafely();
        }

        let playlistsChanged = false;
        customPlaylists.forEach(pl => {
            const beforeLen = pl.songIds.length;
            pl.songIds = pl.songIds.filter(id => id !== songObj.id);
            if (pl.songIds.length !== beforeLen) playlistsChanged = true;
        });
        if (playlistsChanged) {
            saveCustomPlaylists();
        }

        shuffleQueue = [];
        shuffleHistory = [];

        if (songs.length === 0) {
            loadSong(0, false);
        } else if (deletedIdx === currentSongIndex) {
            const nextIdx = Math.min(deletedIdx, songs.length - 1);
            loadSong(nextIdx, false);
        } else if (deletedIdx < currentSongIndex) {
            currentSongIndex--;
            updateNowPlayingDisplay();
        }

        syncTaskMusicOptions();
        renderPlaylistCards();
        if (currentPage === "playlist" || currentPage === "liked") {
            renderFullLibrary(currentPage);
        }
    }

    // 3B. CUSTOMIZE / EDIT SONG FEATURE (COVER IMAGE/GIF, TITLE, ARTIST, & MULTI-GENRE SELECTOR):
    const editSongModal = document.getElementById("edit-song-modal");
    const editSongTitleInput = document.getElementById("edit-song-title");
    const editSongArtistInput = document.getElementById("edit-song-artist");
    const editSongGenreInput = document.getElementById("edit-song-genre");

    const IMAGE_EXT_REGEX = /\.(png|jpe?g|gif|webp|bmp|svg|ico|avif|tiff?|jfif|apng)$/i;
    const ALL_IMAGE_ACCEPT = "image/*,.gif,.png,.jpg,.jpeg,.webp,.bmp,.svg,.ico,.avif,.tiff,.tif,.jfif,.apng";

    function isSupportedImageFile(file) {
        if (!file) return false;
        const mime = (file.type || "").toLowerCase();
        if (mime.startsWith("image/")) return true;
        return IMAGE_EXT_REGEX.test(file.name);
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
        });
    }

    function ensureEditSongCoverUI() {
        if (!editSongModal) return null;
        let previewImg = document.getElementById("edit-song-cover-preview");
        if (!previewImg) {
            const anchorInput = editSongTitleInput || editSongModal.querySelector("input");
            const targetParent = anchorInput ? anchorInput.parentElement : editSongModal;

            const coverSection = document.createElement("div");
            coverSection.id = "edit-song-cover-section";
            coverSection.style.cssText = "margin-bottom:14px;";
            coverSection.innerHTML = `
                <label id="edit-song-cover-label" style="display:block; font-size:0.78rem; font-weight:700; margin-bottom:6px; opacity:0.85;"></label>
                <div style="display:flex; align-items:center; gap:12px; padding:10px; border-radius:14px; border:1px solid rgba(148,163,184,0.35); background:rgba(255,255,255,0.08);">
                    <img id="edit-song-cover-preview" src="${DEFAULT_COVER}" alt="Song Cover Preview" style="width:68px; height:68px; border-radius:12px; object-fit:cover; flex-shrink:0; border:1.5px solid rgba(148,163,184,0.45);">
                    <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:6px;">
                        <div style="display:flex; flex-wrap:wrap; gap:8px;">
                            <button type="button" id="edit-song-cover-pick-btn" style="padding:7px 12px; border-radius:10px; border:1.5px solid #84cc16; background:linear-gradient(135deg, rgba(163,230,53,0.28), rgba(132,204,22,0.15)); color:inherit; font-size:0.78rem; font-weight:700; cursor:pointer;"></button>
                            <button type="button" id="edit-song-cover-reset-btn" style="padding:7px 10px; border-radius:10px; border:1px solid rgba(148,163,184,0.45); background:transparent; color:inherit; font-size:0.76rem; font-weight:600; cursor:pointer;"></button>
                        </div>
                        <span id="edit-song-cover-filename" style="font-size:0.72rem; opacity:0.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"></span>
                    </div>
                    <input type="file" id="edit-song-cover-input" accept="${ALL_IMAGE_ACCEPT}" hidden>
                </div>
            `;

            const firstLabel = targetParent.querySelector("label");
            if (firstLabel) {
                targetParent.insertBefore(coverSection, firstLabel);
            } else if (anchorInput) {
                targetParent.insertBefore(coverSection, anchorInput);
            } else {
                targetParent.appendChild(coverSection);
            }

            previewImg = document.getElementById("edit-song-cover-preview");
            const fileInput = document.getElementById("edit-song-cover-input");
            const fileNameLabel = document.getElementById("edit-song-cover-filename");

            bindClick("edit-song-cover-pick-btn", () => {
                if (fileInput) fileInput.click();
            });

            bindClick("edit-song-cover-reset-btn", () => {
                pendingEditSongCover = DEFAULT_COVER;
                if (previewImg) previewImg.src = DEFAULT_COVER;
                if (fileNameLabel) fileNameLabel.textContent = t("editCoverRestored");
                if (fileInput) fileInput.value = "";
            });

            if (fileInput) {
                fileInput.addEventListener("change", async (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;

                    if (!isSupportedImageFile(file)) {
                        await showAppAlert(t("invalidImageBody"), t("invalidImageTitle"));
                        fileInput.value = "";
                        return;
                    }

                    try {
                        const dataUrl = await readFileAsDataURL(file);
                        pendingEditSongCover = dataUrl;
                        if (previewImg) previewImg.src = dataUrl;
                        if (fileNameLabel) fileNameLabel.textContent = file.name;
                    } catch (_) {
                        await showAppAlert(t("imageReadErrorBody"), t("imageReadErrorTitle"));
                    }
                });
            }
        }

        setText("edit-song-cover-label", t("editCoverLabel"));
        setText("edit-song-cover-pick-btn", t("editCoverChooseBtn"));
        setText("edit-song-cover-reset-btn", t("editCoverResetBtn"));

        return {
            previewImg: document.getElementById("edit-song-cover-preview"),
            fileInput: document.getElementById("edit-song-cover-input"),
            fileNameLabel: document.getElementById("edit-song-cover-filename")
        };
    }

    function syncHiddenGenreInput() {
        if (editSongGenreInput) {
            editSongGenreInput.value = formatGenresDisplay(pendingEditSongGenres);
        }
    }

    function toggleGenreInPending(genreName) {
        const clean = String(genreName || "").trim().replace(/\s+/g, " ");
        if (!clean || clean.toLowerCase() === "uncategorized") return;

        const existingIdx = pendingEditSongGenres.findIndex(
            g => g.toLowerCase() === clean.toLowerCase()
        );
        if (existingIdx !== -1) {
            pendingEditSongGenres.splice(existingIdx, 1);
        } else {
            pendingEditSongGenres.push(clean);
            registerGenresToCatalog([clean]);
        }
        syncHiddenGenreInput();
        renderGenrePickerUI();
    }

    function addCustomGenreFromInput() {
        const customInput = document.getElementById("edit-song-genre-custom-input");
        if (!customInput) return;
        const raw = customInput.value.trim().replace(/\s+/g, " ");
        if (!raw) return;

        const enteredItems = parseGenreList(raw);
        if (enteredItems.length === 0) {
            customInput.value = "";
            return;
        }

        enteredItems.forEach(item => {
            registerGenresToCatalog([item]);
            const alreadySelected = pendingEditSongGenres.some(
                g => g.toLowerCase() === item.toLowerCase()
            );
            if (!alreadySelected) {
                pendingEditSongGenres.push(item);
            }
        });

        customInput.value = "";
        syncHiddenGenreInput();
        renderGenrePickerUI();
    }

    function renderGenrePickerUI() {
        const chipsBox = document.getElementById("edit-song-selected-genres");
        const optionsGrid = document.getElementById("edit-song-genre-options");
        const customInput = document.getElementById("edit-song-genre-custom-input");
        const countBadge = document.getElementById("edit-song-genre-count");
        if (!chipsBox || !optionsGrid) return;

        setText("edit-song-genre-clear-btn", t("genreClearAll"));
        setText("edit-song-genre-add-btn", t("genreAddBtn"));
        if (customInput) customInput.placeholder = t("genrePlaceholder");

        if (countBadge) {
            countBadge.textContent = t("genreSelectedCount", pendingEditSongGenres.length);
        }

        chipsBox.innerHTML = "";
        if (pendingEditSongGenres.length === 0) {
            chipsBox.innerHTML = `<span style="font-size:0.76rem; opacity:0.65; padding:3px 4px;">${escapeHtml(t("genreEmptyHint"))}</span>`;
        } else {
            pendingEditSongGenres.forEach(g => {
                const chip = document.createElement("span");
                chip.style.cssText = [
                    "display:inline-flex",
                    "align-items:center",
                    "gap:6px",
                    "padding:4px 10px",
                    "border-radius:999px",
                    "font-size:0.75rem",
                    "font-weight:700",
                    "background:rgba(132,204,22,0.22)",
                    "border:1px solid #84cc16",
                    "color:inherit"
                ].join(";");
                chip.innerHTML = `<span>${escapeHtml(g)}</span><button type="button" style="background:transparent; border:none; color:inherit; font-weight:900; font-size:0.8rem; cursor:pointer; padding:0; line-height:1;">×</button>`;
                chip.querySelector("button").addEventListener("click", (e) => {
                    e.stopPropagation();
                    toggleGenreInPending(g);
                });
                chipsBox.appendChild(chip);
            });
        }

        const filterText = customInput ? customInput.value.trim().toLowerCase() : "";
        const selectedLowerSet = new Set(pendingEditSongGenres.map(g => g.toLowerCase()));
        const allGenres = getAllAvailableGenres().filter(g =>
            !filterText || g.toLowerCase().includes(filterText)
        );

        optionsGrid.innerHTML = "";
        if (allGenres.length === 0) {
            optionsGrid.innerHTML = `<div style="font-size:0.75rem; opacity:0.75; padding:6px;">${t("genreNoMatch", escapeHtml(customInput ? customInput.value.trim() : ""))}</div>`;
            return;
        }

        allGenres.forEach(genreName => {
            const isSelected = selectedLowerSet.has(genreName.toLowerCase());
            const pillBtn = document.createElement("button");
            pillBtn.type = "button";
            pillBtn.style.cssText = [
                "display:inline-flex",
                "align-items:center",
                "gap:5px",
                "padding:5px 10px",
                "border-radius:10px",
                "font-size:0.75rem",
                isSelected ? "font-weight:800" : "font-weight:600",
                isSelected
                    ? "border:1.5px solid #84cc16; background:rgba(132,204,22,0.26);"
                    : "border:1px solid rgba(148,163,184,0.32); background:rgba(255,255,255,0.06);",
                "color:inherit",
                "cursor:pointer",
                "transition:all 0.14s ease"
            ].join(";");
            pillBtn.innerHTML = `${isSelected ? "<span>✓</span>" : ""}<span>${escapeHtml(genreName)}</span>`;
            pillBtn.addEventListener("click", () => toggleGenreInPending(genreName));
            optionsGrid.appendChild(pillBtn);
        });
    }

    function ensureEditSongGenreUI() {
        if (!editSongModal || !editSongGenreInput) return;
        if (document.getElementById("edit-song-genre-picker")) {
            renderGenrePickerUI();
            return;
        }

        editSongGenreInput.type = "hidden";
        editSongGenreInput.removeAttribute("list");

        const wrapper = document.createElement("div");
        wrapper.id = "edit-song-genre-picker";
        wrapper.style.cssText = [
            "display:flex",
            "flex-direction:column",
            "gap:8px",
            "padding:10px",
            "border-radius:14px",
            "border:1px solid rgba(148,163,184,0.35)",
            "background:rgba(255,255,255,0.06)",
            "margin-bottom:10px"
        ].join(";");

        wrapper.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span id="edit-song-genre-count" style="font-size:0.72rem; font-weight:800; opacity:0.8;"></span>
                <button type="button" id="edit-song-genre-clear-btn" style="background:transparent; border:none; font-size:0.72rem; font-weight:700; opacity:0.75; cursor:pointer; color:inherit;"></button>
            </div>
            <div id="edit-song-selected-genres" style="display:flex; flex-wrap:wrap; gap:6px; min-height:28px; align-items:center;"></div>
            <div style="display:flex; gap:6px; align-items:center;">
                <input type="text" id="edit-song-genre-custom-input" autocomplete="off" style="flex:1; min-width:0; padding:7px 11px; border-radius:10px; border:1px solid rgba(148,163,184,0.4); background:rgba(15,23,42,0.14); color:inherit; font-size:0.8rem; outline:none;">
                <button type="button" id="edit-song-genre-add-btn" style="padding:7px 12px; border-radius:10px; border:1.5px solid #84cc16; background:linear-gradient(135deg, rgba(163,230,53,0.3), rgba(132,204,22,0.18)); color:inherit; font-size:0.78rem; font-weight:800; cursor:pointer; white-space:nowrap;"></button>
            </div>
            <div id="edit-song-genre-options" style="display:flex; flex-wrap:wrap; gap:6px; max-height:132px; overflow-y:auto; padding-right:4px;"></div>
        `;

        editSongGenreInput.parentElement.insertBefore(wrapper, editSongGenreInput);

        bindClick("edit-song-genre-add-btn", addCustomGenreFromInput);
        bindClick("edit-song-genre-clear-btn", () => {
            pendingEditSongGenres = [];
            syncHiddenGenreInput();
            renderGenrePickerUI();
        });

        const customInput = document.getElementById("edit-song-genre-custom-input");
        if (customInput) {
            customInput.addEventListener("input", () => renderGenrePickerUI());
            customInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomGenreFromInput();
                }
            });
        }
        renderGenrePickerUI();
    }

    function openEditSongModal(song) {
        if (!editSongModal) return;
        editingSongId = song.id;
        pendingEditSongCover = song.cover || DEFAULT_COVER;
        pendingEditSongGenres = parseGenreList(song.genres || song.genre);
        registerGenresToCatalog(pendingEditSongGenres);

        const modalHeading = editSongModal.querySelector("h3");
        if (modalHeading) modalHeading.textContent = t("editSongModalTitle");
        setText("edit-song-save", t("editSaveBtn"));
        setText("edit-song-cancel", t("cancelBtn"));

        const coverUI = ensureEditSongCoverUI();
        if (coverUI) {
            if (coverUI.previewImg) coverUI.previewImg.src = pendingEditSongCover;
            if (coverUI.fileInput) coverUI.fileInput.value = "";
            if (coverUI.fileNameLabel) coverUI.fileNameLabel.textContent = t("editCoverHint");
        }

        ensureEditSongGenreUI();
        const customGenreSearchInput = document.getElementById("edit-song-genre-custom-input");
        if (customGenreSearchInput) customGenreSearchInput.value = "";
        syncHiddenGenreInput();
        renderGenrePickerUI();

        if (editSongTitleInput) editSongTitleInput.value = song.title || "";
        if (editSongArtistInput) editSongArtistInput.value = song.artist || "";
        editSongModal.classList.add("open");
        if (editSongTitleInput) editSongTitleInput.focus();
    }

    function closeEditSongModal() {
        editingSongId = null;
        pendingEditSongCover = null;
        pendingEditSongGenres = [];
        if (editSongModal) editSongModal.classList.remove("open");
    }

    bindClick("edit-song-close", closeEditSongModal);
    bindClick("edit-song-cancel", closeEditSongModal);
    if (editSongModal) {
        editSongModal.addEventListener("click", (e) => {
            if (e.target === editSongModal) closeEditSongModal();
        });
    }

    bindClick("edit-song-save", async () => {
        const targetSong = songs.find(s => s.id === editingSongId);
        if (!targetSong) return;

        const customInput = document.getElementById("edit-song-genre-custom-input");
        if (customInput && customInput.value.trim()) {
            const typed = customInput.value.trim();
            const isExactExisting = getAllAvailableGenres().some(
                g => g.toLowerCase() === typed.toLowerCase()
            );
            if (!isExactExisting || pendingEditSongGenres.length === 0) {
                addCustomGenreFromInput();
            }
        }

        const newTitle = editSongTitleInput ? editSongTitleInput.value.trim().replace(/\s+/g, " ") : "";
        const newArtist = (editSongArtistInput ? editSongArtistInput.value.trim() : "") || "Unknown Artist";
        const newGenres = parseGenreList(pendingEditSongGenres);
        const newGenreStr = formatGenresDisplay(newGenres);
        const newCover = pendingEditSongCover || targetSong.cover || DEFAULT_COVER;

        if (!newTitle) {
            await showAppAlert(t("emptyTitleAlertBody"), t("emptyTitleAlertTitle"));
            if (editSongTitleInput) editSongTitleInput.focus();
            return;
        }

        const normalizedNewTitle = normalizeSongTitle(newTitle);
        const duplicateSong = songs.find(
            s => s.id !== targetSong.id && normalizeSongTitle(s.title) === normalizedNewTitle
        );

        if (duplicateSong) {
            await showAppAlert(
                t("duplicateRenameBody", newTitle),
                t("duplicateWarningTitle")
            );
            if (editSongTitleInput) {
                editSongTitleInput.focus();
                editSongTitleInput.select();
            }
            return;
        }

        const oldTitle = targetSong.title;
        targetSong.title = newTitle;
        targetSong.artist = newArtist;
        targetSong.genres = newGenres;
        targetSong.genre = newGenreStr;
        targetSong.cover = newCover;
        registerGenresToCatalog(newGenres);

        if (oldTitle !== newTitle && likedTitles.includes(oldTitle)) {
            likedTitles = likedTitles.map(title => (title === oldTitle ? newTitle : title));
            localStorage.setItem("melodia_liked", JSON.stringify(likedTitles));
        }

        songMetaOverrides[targetSong.id] = {
            title: newTitle,
            artist: newArtist,
            genres: newGenres,
            genre: newGenreStr,
            cover: newCover
        };
        saveMetaOverridesSafely();

        if (targetSong.dbId) {
            updateSongInDB(targetSong.dbId, {
                title: newTitle,
                artist: newArtist,
                genres: newGenres,
                genre: newGenreStr,
                cover: newCover
            }).catch(() => {});
        }

        notifyBackend(
            `/api/edit-song?oldTitle=${encodeURIComponent(oldTitle)}&title=${encodeURIComponent(newTitle)}&artist=${encodeURIComponent(newArtist)}&genre=${encodeURIComponent(newGenreStr)}`
        );

        syncTaskMusicOptions();
        updateNowPlayingDisplay();
        renderPlaylistCards();
        if (currentPage === "playlist" || currentPage === "liked") {
            renderFullLibrary(currentPage);
        } else if (currentPage === "playlists") {
            renderCustomPlaylistsPage();
        }
        if (desktopToast && desktopToast.style.display !== "none") {
            renderBellReminderPanel();
        }
        closeEditSongModal();
    });

    // 3C. PLAYLIST+ FEATURE & NEW "PLAYLISTS" PAGE:
    const navCustomPlaylists = document.getElementById("nav-custom-playlists");
    const playlistModal = document.getElementById("playlist-modal");
    const playlistModalHeading = document.getElementById("playlist-modal-heading");
    const playlistNameInput = document.getElementById("playlist-name-input");
    const playlistSongChecklist = document.getElementById("playlist-song-checklist");

    function saveCustomPlaylists() {
        localStorage.setItem("melodia_custom_playlists", JSON.stringify(customPlaylists));
        updatePlaylistsSidebarVisibility();
    }

    function updatePlaylistsSidebarVisibility() {
        if (!navCustomPlaylists) return;
        navCustomPlaylists.style.display = customPlaylists.length > 0 ? "flex" : "none";
    }

    function openPlaylistModal(playlistToEdit = null) {
        if (!playlistModal) return;
        editingCustomPlaylistId = playlistToEdit ? playlistToEdit.id : null;
        if (playlistModalHeading) {
            playlistModalHeading.textContent = playlistToEdit
                ? t("playlistModalEdit", playlistToEdit.name)
                : t("playlistModalCreate");
        }
        if (playlistNameInput) {
            playlistNameInput.placeholder = t("playlistNamePlaceholder");
            playlistNameInput.value = playlistToEdit ? playlistToEdit.name : "";
        }
        setText("playlist-modal-confirm", t("playlistConfirmBtn"));
        setText("playlist-modal-cancel", t("cancelBtn"));

        const preselected = new Set(playlistToEdit ? playlistToEdit.songIds : []);
        if (playlistSongChecklist) {
            playlistSongChecklist.innerHTML = "";

            if (songs.length === 0) {
                playlistSongChecklist.innerHTML = `<div style="padding:12px; color:#64748b; text-align:center;">${escapeHtml(t("playlistNoSongsHint"))}</div>`;
            } else {
                songs.forEach(s => {
                    const label = document.createElement("label");
                    label.className = "checklist-song-item";
                    label.innerHTML = `
                        <input type="checkbox" value="${escapeHtml(s.id)}" ${preselected.has(s.id) ? "checked" : ""}>
                        <img src="${s.cover}" alt="${escapeHtml(s.title)}">
                        <div style="min-width:0; flex:1;">
                            <div style="font-weight:700; font-size:0.88rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(s.title)}</div>
                            <div style="font-size:0.74rem; color:#64748b;">${escapeHtml(s.artist)} ${renderGenreBadgesHtml(s.genres || s.genre)}</div>
                        </div>
                    `;
                    playlistSongChecklist.appendChild(label);
                });
            }
        }

        playlistModal.classList.add("open");
        if (playlistNameInput) playlistNameInput.focus();
    }

    function closePlaylistModal() {
        editingCustomPlaylistId = null;
        if (playlistModal) playlistModal.classList.remove("open");
    }

    bindClick("create-playlist-btn", () => openPlaylistModal(null));
    bindClick("playlists-new-btn", () => openPlaylistModal(null));
    bindClick("playlist-modal-close", closePlaylistModal);
    bindClick("playlist-modal-cancel", closePlaylistModal);
    if (playlistModal) {
        playlistModal.addEventListener("click", (e) => {
            if (e.target === playlistModal) closePlaylistModal();
        });
    }

    bindClick("playlist-modal-confirm", async () => {
        const name = playlistNameInput ? playlistNameInput.value.trim() : "";
        if (!name) {
            await showAppAlert(t("playlistEmptyAlertBody"), t("playlistEmptyAlertTitle"));
            if (playlistNameInput) playlistNameInput.focus();
            return;
        }

        const checkedIds = playlistSongChecklist
            ? Array.from(playlistSongChecklist.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
            : [];

        if (editingCustomPlaylistId) {
            const targetPl = customPlaylists.find(p => p.id === editingCustomPlaylistId);
            if (targetPl) {
                targetPl.name = name;
                targetPl.songIds = checkedIds;
            }
        } else {
            customPlaylists.push({
                id: `pl-${Date.now()}`,
                name: name,
                songIds: checkedIds
            });
        }

        const selectedTitles = checkedIds
            .map(id => songs.find(s => s.id === id))
            .filter(Boolean)
            .map(s => s.title)
            .join("|");
        notifyBackend(
            `/api/create-playlist?name=${encodeURIComponent(name)}&songs=${encodeURIComponent(selectedTitles)}`
        );

        saveCustomPlaylists();
        closePlaylistModal();

        if (currentPage === "playlists") {
            renderCustomPlaylistsPage();
        }
    });

    function buildSongRowElement(songObj, options = {}) {
        const realIdx = songs.indexOf(songObj);
        const row = document.createElement("div");
        row.className = "lib-row";

        const editBtnText = currentLang === "en" ? "Edit" : "✏️";
        const deleteBtnText = currentLang === "en" ? "Delete" : "🗑️";
        const removeBtnText = currentLang === "en" ? "Remove" : "✕";

        let actionButtonsHtml = "";
        if (options.likedEditMode) {
            actionButtonsHtml = `
                <button class="liked-pill-action edit song-edit-btn-inline">${escapeHtml(t("likedInlineEdit"))}</button>
                <button class="liked-pill-action unlike song-unlike-btn-inline">${escapeHtml(t("likedInlineRemove"))}</button>
            `;
        } else {
            actionButtonsHtml = `
                ${options.hideDefaultEdit ? "" : `<button class="song-edit-btn" style="${currentLang === "en" ? "font-size:0.75rem; font-weight:700; padding:0 10px; width:auto;" : ""}">${escapeHtml(editBtnText)}</button>`}
                ${options.onDeleteApp ? `<button class="song-remove-btn song-delete-app-btn" style="${currentLang === "en" ? "font-size:0.75rem; font-weight:700; padding:0 10px; width:auto;" : ""}">${escapeHtml(deleteBtnText)}</button>` : ""}
                ${options.onRemove ? `<button class="song-remove-btn song-playlist-remove-btn" style="${currentLang === "en" ? "font-size:0.75rem; font-weight:700; padding:0 10px; width:auto;" : ""}">${escapeHtml(removeBtnText)}</button>` : ""}
            `;
        }

        row.innerHTML = `
            <div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">
                <img src="${songObj.cover}" style="width:44px; height:44px; border-radius:10px; object-fit:cover; flex-shrink:0;">
                <div style="min-width:0;">
                    <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${escapeHtml(songObj.title)}
                        ${renderGenreBadgesHtml(songObj.genres || songObj.genre)}
                    </div>
                    <div style="font-size:0.78rem; color:#64748b;">${escapeHtml(songObj.artist)}</div>
                </div>
            </div>
            <div class="row-action-btns">
                ${actionButtonsHtml}
                <button class="lime-play-btn play-song-btn" style="width:38px; height:38px;">▶</button>
            </div>
        `;

        const editBtn = row.querySelector(".song-edit-btn") || row.querySelector(".song-edit-btn-inline");
        if (editBtn) {
            editBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                openEditSongModal(songObj);
            });
        }

        const unlikeBtn = row.querySelector(".song-unlike-btn-inline");
        if (unlikeBtn && options.onUnlike) {
            unlikeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                options.onUnlike(songObj);
            });
        }

        const deleteAppBtn = row.querySelector(".song-delete-app-btn");
        if (deleteAppBtn && options.onDeleteApp) {
            deleteAppBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                options.onDeleteApp(songObj);
            });
        }

        const playlistRemoveBtn = row.querySelector(".song-playlist-remove-btn");
        if (playlistRemoveBtn && options.onRemove) {
            playlistRemoveBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                options.onRemove(songObj);
            });
        }

        const playBtn = row.querySelector(".play-song-btn");
        if (playBtn) {
            playBtn.addEventListener("click", () => {
                if (realIdx !== -1) {
                    loadSong(realIdx, true);
                    if (options.onPlay) options.onPlay();
                    else openPage("home");
                }
            });
        }

        return row;
    }

    function renderCustomPlaylistsPage() {
        const overviewEl = document.getElementById("playlists-overview");
        const detailEl = document.getElementById("playlist-detail-view");
        const gridEl = document.getElementById("playlists-grid");
        if (!overviewEl || !detailEl || !gridEl) return;

        setText("playlists-new-btn", t("newPlaylistBtn"));
        setText("pl-detail-back-btn", t("plDetailBack"));
        setText("pl-detail-play-btn", t("plDetailPlay"));
        setText("pl-detail-edit-btn", t("plDetailEdit"));
        setText("pl-detail-delete-btn", t("plDetailDelete"));

        if (customPlaylists.length === 0) {
            activeCustomPlaylistId = null;
            updatePlaylistsSidebarVisibility();
            openPage("playlist");
            return;
        }

        if (activeCustomPlaylistId) {
            const pl = customPlaylists.find(p => p.id === activeCustomPlaylistId);
            if (!pl) {
                activeCustomPlaylistId = null;
                renderCustomPlaylistsPage();
                return;
            }

            overviewEl.style.display = "none";
            detailEl.style.display = "block";

            const plSongs = pl.songIds
                .map(id => songs.find(s => s.id === id))
                .filter(Boolean);

            setText("pl-detail-title", pl.name);
            setText("pl-detail-count", t("tracksCount", plSongs.length));

            const listEl = document.getElementById("pl-detail-song-list");
            if (listEl) {
                listEl.innerHTML = "";
                if (plSongs.length === 0) {
                    listEl.innerHTML = `<div style="padding:20px; color:#64748b; text-align:center;">${escapeHtml(t("playlistDetailEmpty", pl.name))}</div>`;
                } else {
                    plSongs.forEach(s => {
                        const row = buildSongRowElement(s, {
                            onRemove: (songToRemove) => {
                                pl.songIds = pl.songIds.filter(id => id !== songToRemove.id);
                                saveCustomPlaylists();
                                renderCustomPlaylistsPage();
                            }
                        });
                        listEl.appendChild(row);
                    });
                }
            }
            return;
        }

        overviewEl.style.display = "block";
        detailEl.style.display = "none";
        gridEl.innerHTML = "";

        customPlaylists.forEach(pl => {
            const plSongs = pl.songIds
                .map(id => songs.find(s => s.id === id))
                .filter(Boolean);
            const coverSrc = plSongs[0]?.cover || DEFAULT_COVER;

            const card = document.createElement("div");
            card.className = "custom-pl-card";
            card.innerHTML = `
                <img class="custom-pl-cover" src="${coverSrc}" alt="${escapeHtml(pl.name)}">
                <div class="custom-pl-footer">
                    <div style="min-width:0;">
                        <h4 class="custom-pl-title">${escapeHtml(pl.name)}</h4>
                        <div class="custom-pl-meta">${escapeHtml(t("tracksCount", plSongs.length))}</div>
                    </div>
                    <button class="lime-play-btn pl-quick-play" style="width:36px; height:36px; flex-shrink:0;">▶</button>
                </div>
            `;

            card.addEventListener("click", () => {
                activeCustomPlaylistId = pl.id;
                renderCustomPlaylistsPage();
            });

            const quickPlayBtn = card.querySelector(".pl-quick-play");
            if (quickPlayBtn) {
                quickPlayBtn.addEventListener("click", async (e) => {
                    e.stopPropagation();
                    if (plSongs.length > 0) {
                        const firstIdx = songs.indexOf(plSongs[0]);
                        if (firstIdx !== -1) {
                            loadSong(firstIdx, true);
                            openPage("home");
                        }
                    } else {
                        await showAppAlert(t("playlistEmptyPlayAlert", pl.name), t("playlistsAlertTitle"));
                    }
                });
            }

            gridEl.appendChild(card);
        });
    }

    bindClick("pl-detail-back-btn", () => {
        activeCustomPlaylistId = null;
        renderCustomPlaylistsPage();
    });

    bindClick("pl-detail-play-btn", async () => {
        const pl = customPlaylists.find(p => p.id === activeCustomPlaylistId);
        if (!pl) return;
        const firstSong = pl.songIds.map(id => songs.find(s => s.id === id)).find(Boolean);
        if (firstSong) {
            loadSong(songs.indexOf(firstSong), true);
            openPage("home");
        } else {
            await showAppAlert(t("playlistEmptyPlayAlert", pl.name), t("playlistsAlertTitle"));
        }
    });

    bindClick("pl-detail-edit-btn", () => {
        const pl = customPlaylists.find(p => p.id === activeCustomPlaylistId);
        if (pl) openPlaylistModal(pl);
    });

    bindClick("pl-detail-delete-btn", async () => {
        const pl = customPlaylists.find(p => p.id === activeCustomPlaylistId);
        if (!pl) return;
        const confirmed = await showAppConfirm(
            t("deletePlaylistConfirm", pl.name),
            t("deletePlaylistTitle"),
            t("deleteBtn"),
            true
        );
        if (confirmed) {
            customPlaylists = customPlaylists.filter(p => p.id !== pl.id);
            activeCustomPlaylistId = null;
            saveCustomPlaylists();
            renderCustomPlaylistsPage();
        }
    });

    const desktopToast = document.getElementById("desktop-toast");

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeImportChoiceModal();
            closeAppDialog(false);
            closeEditSongModal();
            closePlaylistModal();
            if (desktopToast) desktopToast.style.display = "none";
        }
    });

    updatePlaylistsSidebarVisibility();

    // 4. SCHEDULE, FILTER PILLS (ALL/TODAY/UPCOMING), REPEAT, & NEXT ALARM:
    const inputTaskDesc = document.getElementById("input-task-desc");
    const inputTaskDate = document.getElementById("input-task-date");
    const inputTaskTime = document.getElementById("input-task-time");
    const addTaskPanel = document.querySelector(".add-task-panel");
    const inputTaskRepeat =
        document.getElementById("input-task-repeat") ||
        (addTaskPanel
            ? Array.from(addTaskPanel.querySelectorAll("select")).find(sel => sel.id !== "input-task-music")
            : null);
    const saveTaskBtn = document.getElementById("save-new-task-btn");
    const clearTaskFormBtn = document.getElementById("clear-task-form-btn");
    const addTaskHeading = addTaskPanel ? addTaskPanel.querySelector("h3") : null;

    function normalizeRepeatMode(rawVal) {
        const v = String(rawVal || "").trim().toLowerCase();
        if (!v || v === "none" || v === "once" || v === "no repeat" || v === "does not repeat" || v === "tidak berulang" || v === "never" || v === "off") {
            return "none";
        }
        if (v.includes("weekday") || v.includes("kerja") || v.includes("mon") || v.includes("senin")) return "weekdays";
        if (v.includes("week") || v.includes("minggu")) return "weekly";
        if (v.includes("month") || v.includes("bulan")) return "monthly";
        if (v.includes("day") || v.includes("daily") || v.includes("hari")) return "daily";
        return v;
    }

    function formatRepeatBadge(repeatModeVal) {
        const mode = normalizeRepeatMode(repeatModeVal);
        if (mode === "none") return "";
        const labels = t("repeatLabels") || {};
        const text = labels[mode] || mode.charAt(0).toUpperCase() + mode.slice(1);
        const prefix = currentLang === "en" ? "" : "🔁 ";
        return `<span style="background:rgba(132,204,22,0.18); color:#4d7c0f; font-size:0.64rem; font-weight:800; padding:2px 6px; border-radius:6px; margin-left:6px; flex-shrink:0;">${prefix}${escapeHtml(text)}</span>`;
    }

    function getNextRepeatDate(dateStr, repeatModeVal) {
        const mode = normalizeRepeatMode(repeatModeVal);
        if (mode === "none" || !dateStr) return null;

        const [y, m, d] = dateStr.split("-").map(Number);
        const next = new Date(y, m - 1, d);
        if (isNaN(next.getTime())) return null;

        if (mode === "daily") {
            next.setDate(next.getDate() + 1);
        } else if (mode === "weekdays") {
            do {
                next.setDate(next.getDate() + 1);
            } while (next.getDay() === 0 || next.getDay() === 6);
        } else if (mode === "weekly") {
            next.setDate(next.getDate() + 7);
        } else if (mode === "monthly") {
            next.setMonth(next.getMonth() + 1);
        } else {
            next.setDate(next.getDate() + 1);
        }
        return formatLocalDate(next);
    }

    function setRepeatSelectValue(repeatModeVal) {
        if (!inputTaskRepeat) return;
        const target = normalizeRepeatMode(repeatModeVal);
        const options = Array.from(inputTaskRepeat.options);
        const matched = options.find(opt => {
            return normalizeRepeatMode(opt.value) === target || normalizeRepeatMode(opt.text) === target;
        });
        if (matched) {
            inputTaskRepeat.value = matched.value;
        } else if (options.length > 0) {
            inputTaskRepeat.selectedIndex = 0;
        }
    }

    function translateRepeatSelectOptions() {
        if (!inputTaskRepeat) return;
        const savedMode = normalizeRepeatMode(inputTaskRepeat.value);
        Array.from(inputTaskRepeat.options).forEach(opt => {
            const mode = normalizeRepeatMode(opt.value || opt.text);
            if (mode === "none") opt.textContent = t("repeatOptNone");
            else if (mode === "daily") opt.textContent = t("repeatOptDaily");
            else if (mode === "weekdays") opt.textContent = t("repeatOptWeekdays");
            else if (mode === "weekly") opt.textContent = t("repeatOptWeekly");
            else if (mode === "monthly") opt.textContent = t("repeatOptMonthly");
        });
        setRepeatSelectValue(savedMode);
    }

    function resetTaskForm() {
        editingTaskId = null;
        if (inputTaskDesc) inputTaskDesc.value = "";
        if (inputTaskDate) inputTaskDate.value = getLocalTodayStr();
        const plusOneMin = new Date(Date.now() + 60000);
        if (inputTaskTime) {
            inputTaskTime.value = `${String(plusOneMin.getHours()).padStart(2, "0")}:${String(plusOneMin.getMinutes()).padStart(2, "0")}`;
        }
        setRepeatSelectValue("none");
        if (addTaskHeading) addTaskHeading.innerHTML = t("addTaskHeading");
        if (saveTaskBtn) saveTaskBtn.textContent = t("saveTaskBtn");
    }

    function startEditTask(task) {
        editingTaskId = task.id;
        if (inputTaskDesc) inputTaskDesc.value = task.title;
        if (inputTaskDate) inputTaskDate.value = task.date;
        if (inputTaskTime) inputTaskTime.value = task.time;
        if (task.songSrc && inputTaskMusic) {
            const exists = Array.from(inputTaskMusic.options).some(opt => opt.value === task.songSrc);
            if (exists) inputTaskMusic.value = task.songSrc;
        }
        setRepeatSelectValue(task.repeat || "none");
        if (addTaskHeading) addTaskHeading.innerHTML = t("editTaskHeading");
        if (saveTaskBtn) saveTaskBtn.textContent = t("saveTaskChangesBtn");
        if (inputTaskDesc) inputTaskDesc.focus();
    }

    if (clearTaskFormBtn) {
        clearTaskFormBtn.addEventListener("click", resetTaskForm);
    }

    const filterPills = document.querySelectorAll(".filter-pills .pill");
    filterPills.forEach((pill, idx) => {
        if (!pill.dataset.filterType) {
            const label = pill.textContent.trim().toLowerCase();
            if (label.includes("today") || label.includes("hari")) pill.dataset.filterType = "today";
            else if (label.includes("upcoming") || label.includes("mendatang")) pill.dataset.filterType = "upcoming";
            else if (idx === 1) pill.dataset.filterType = "today";
            else if (idx === 2) pill.dataset.filterType = "upcoming";
            else pill.dataset.filterType = "all";
        }

        pill.addEventListener("click", () => {
            filterPills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            scheduleFilter = pill.dataset.filterType || "all";
            saveAndRenderTasks();
        });
    });

    function getStatusBadgeHtml(task, todayStr) {
        const overdue = !task.done && isTaskOverdue(task);
        if (overdue) {
            return `<span style="background:#fee2e2; color:#dc2626; font-size:0.64rem; font-weight:800; padding:2px 6px; border-radius:6px; margin-left:6px; flex-shrink:0;">${escapeHtml(t("badgeOverdue"))}</span>`;
        }
        if (!task.done && task.date === todayStr) {
            return `<span style="background:#fef08a; color:#854d0e; font-size:0.64rem; font-weight:800; padding:2px 6px; border-radius:6px; margin-left:6px; flex-shrink:0;">${escapeHtml(t("badgeDueToday"))}</span>`;
        }
        return "";
    }

    function saveAndRenderTasks() {
        localStorage.setItem("melodia_tasks_v2", JSON.stringify(tasks));
        const todayStr = getLocalTodayStr();

        const containers = [
            document.getElementById("today-task-list"),
            document.getElementById("schedule-side-tasks")
        ];
        containers.forEach(box => {
            if (!box) return;
            box.innerHTML = "";
            if (tasks.length === 0) {
                box.innerHTML = `<div style="padding:12px; color:#64748b; font-size:0.84rem; text-align:center;">${escapeHtml(t("emptyTasksToday"))}</div>`;
                return;
            }
            tasks.forEach((taskItem, idx) => {
                const overdue = !taskItem.done && isTaskOverdue(taskItem);
                const isStruck = taskItem.done || overdue;
                const badgeHtml = getStatusBadgeHtml(taskItem, todayStr);

                const row = document.createElement("div");
                row.className = "today-task-row";
                row.style.justifyContent = "space-between";
                if (overdue) row.style.cursor = "not-allowed";

                row.innerHTML = `
                    <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                        <div class="task-check-circle ${taskItem.done ? "done" : ""}" style="${overdue ? "border-color:#fca5a5; color:#dc2626;" : ""}">${taskItem.done ? "✓" : overdue ? "!" : ""}</div>
                        <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; ${isStruck ? "text-decoration:line-through; opacity:0.6;" : ""}">${escapeHtml(taskItem.title)}</span>
                    </div>
                    ${badgeHtml}
                `;
                row.addEventListener("click", () => {
                    if (overdue) return;
                    const nextDate = !tasks[idx].done ? getNextRepeatDate(tasks[idx].date, tasks[idx].repeat) : null;
                    if (nextDate) {
                        tasks[idx].date = nextDate;
                        tasks[idx].done = false;
                        tasks[idx].triggered = false;
                        tasks[idx].midnightNotified = false;
                    } else {
                        tasks[idx].done = !tasks[idx].done;
                    }
                    saveAndRenderTasks();
                });
                box.appendChild(row);
            });
        });

        const schedList = document.getElementById("schedule-items-list");
        if (schedList) {
            schedList.innerHTML = "";

            const visibleTasks = tasks.filter(taskItem => {
                if (scheduleFilter === "today") {
                    return taskItem.date === todayStr;
                }
                if (scheduleFilter === "upcoming") {
                    return !taskItem.done && !isTaskOverdue(taskItem) && taskItem.date > todayStr;
                }
                return true;
            });

            if (tasks.length === 0) {
                schedList.innerHTML = `<div style="padding:18px; color:#64748b; text-align:center;">${escapeHtml(t("emptyScheduleAll"))}</div>`;
            } else if (visibleTasks.length === 0) {
                const emptyFilterMsg = scheduleFilter === "today"
                    ? t("emptyScheduleToday")
                    : t("emptyScheduleUpcoming");
                schedList.innerHTML = `<div style="padding:18px; color:#64748b; text-align:center;">${escapeHtml(emptyFilterMsg)}</div>`;
            } else {
                const editIcon = currentLang === "en" ? "Edit" : "✏️";
                const delIcon = currentLang === "en" ? "Delete" : "🗑️";
                const songPrefix = currentLang === "en" ? "Audio: " : "🎵 ";

                visibleTasks.forEach((taskItem) => {
                    const realIdx = tasks.indexOf(taskItem);
                    const overdue = !taskItem.done && isTaskOverdue(taskItem);
                    const isStruck = taskItem.done || overdue;
                    const badgeHtml = getStatusBadgeHtml(taskItem, todayStr);
                    const repeatBadgeHtml = formatRepeatBadge(taskItem.repeat);

                    const card = document.createElement("div");
                    card.className = "sched-row-card";
                    if (overdue) card.style.borderLeftColor = "#ef4444";

                    card.innerHTML = `
                        <div class="sched-time-col">
                            <small>${taskItem.date}</small>
                            <strong style="${overdue ? "color:#dc2626;" : ""}">${taskItem.time}</strong>
                        </div>
                        <div class="sched-desc-col">
                            <h4 style="${isStruck ? "text-decoration:line-through; opacity:0.65;" : ""}">${escapeHtml(taskItem.title)}${badgeHtml}${repeatBadgeHtml}</h4>
                            <span>${songPrefix}${escapeHtml(taskItem.songLabel)}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                            <button class="ctrl-icon edit-task" style="font-size:${currentLang === "en" ? "0.75rem; font-weight:700;" : "0.95rem;"}">${editIcon}</button>
                            <button class="ctrl-icon del-task" style="font-size:${currentLang === "en" ? "0.75rem; font-weight:700;" : "0.95rem;"}">${delIcon}</button>
                        </div>
                    `;
                    card.querySelector(".edit-task").addEventListener("click", () => {
                        startEditTask(taskItem);
                    });
                    card.querySelector(".del-task").addEventListener("click", () => {
                        if (editingTaskId === taskItem.id) resetTaskForm();
                        if (realIdx !== -1) tasks.splice(realIdx, 1);
                        saveAndRenderTasks();
                    });
                    schedList.appendChild(card);
                });
            }
        }

        const upcoming = tasks.find(taskItem => !taskItem.done && !isTaskOverdue(taskItem)) || tasks.find(taskItem => !taskItem.done) || tasks[0];
        const nextAlarmTimeEl = document.getElementById("next-alarm-time");
        const schedNextTimeEl = document.getElementById("sched-next-time");
        const songPrefix = currentLang === "en" ? "Audio: " : "🎵 ";

        if (upcoming) {
            if (nextAlarmTimeEl) nextAlarmTimeEl.innerHTML = `${upcoming.time} <small>WITA</small>`;
            setText("next-alarm-title", upcoming.title);
            if (schedNextTimeEl) schedNextTimeEl.innerHTML = `${upcoming.time} <small>WITA</small>`;
            setText("sched-next-title", upcoming.title);
            setText("sched-next-song", `${songPrefix}${upcoming.songLabel}`);
        } else {
            if (nextAlarmTimeEl) nextAlarmTimeEl.textContent = "--:--";
            setText("next-alarm-title", t("noScheduledAlarm"));
            if (schedNextTimeEl) schedNextTimeEl.textContent = "--:--";
            setText("sched-next-title", t("noScheduledAlarm"));
            setText("sched-next-song", currentLang === "en" ? "Audio: None" : "🎵 -");
        }

        if (desktopToast && desktopToast.style.display !== "none") {
            renderBellReminderPanel();
        }
    }
    saveAndRenderTasks();
    resetTaskForm();

    if (saveTaskBtn) {
        saveTaskBtn.addEventListener("click", async () => {
            const desc = inputTaskDesc ? inputTaskDesc.value.trim() : "";
            const dateVal = inputTaskDate ? inputTaskDate.value : "";
            const timeVal = inputTaskTime ? inputTaskTime.value : "";
            if (!desc || !dateVal || !timeVal) {
                await showAppAlert(t("incompleteTaskBody"), t("incompleteTaskTitle"));
                return;
            }
            const songSrc = inputTaskMusic ? inputTaskMusic.value : "";
            const selectedOpt = inputTaskMusic ? inputTaskMusic.options[inputTaskMusic.selectedIndex] : null;
            const songLabel = songSrc && selectedOpt ? selectedOpt.text : t("defaultAlarmLabel");
            const repeatModeVal = inputTaskRepeat
                ? normalizeRepeatMode(inputTaskRepeat.value || inputTaskRepeat.options[inputTaskRepeat.selectedIndex]?.text)
                : "none";

            if (editingTaskId !== null) {
                const targetIdx = tasks.findIndex(taskItem => taskItem.id === editingTaskId);
                if (targetIdx !== -1) {
                    tasks[targetIdx].title = desc;
                    tasks[targetIdx].date = dateVal;
                    tasks[targetIdx].time = timeVal;
                    tasks[targetIdx].songSrc = songSrc;
                    tasks[targetIdx].songLabel = songLabel;
                    tasks[targetIdx].repeat = repeatModeVal;
                    tasks[targetIdx].midnightNotified = false;
                    tasks[targetIdx].triggered = false;
                }
                notifyBackend(`/api/add-task?title=${encodeURIComponent("[EDIT] " + desc)}&time=${encodeURIComponent(timeVal)}&song=${encodeURIComponent(songSrc)}&repeat=${encodeURIComponent(repeatModeVal)}`);
                resetTaskForm();
                saveAndRenderTasks();
                await showAppAlert(t("taskUpdatedBody", desc, timeVal), t("taskUpdatedTitle"));
            } else {
                tasks.push({
                    id: Date.now(),
                    title: desc,
                    date: dateVal,
                    time: timeVal,
                    songSrc: songSrc,
                    songLabel: songLabel,
                    repeat: repeatModeVal,
                    done: false,
                    midnightNotified: false,
                    triggered: false
                });
                notifyBackend(`/api/add-task?title=${encodeURIComponent(desc)}&time=${encodeURIComponent(timeVal)}&song=${encodeURIComponent(songSrc)}&repeat=${encodeURIComponent(repeatModeVal)}`);
                resetTaskForm();
                saveAndRenderTasks();
                await showAppAlert(t("taskSavedBody", desc, timeVal), t("taskSavedTitle"));
            }
        });
    }

    // 5. BELL REMINDER PANEL:
    const toastItemsContainer = document.getElementById("toast-items-container");
    const toastSyncClock = document.getElementById("toast-sync-clock");
    const toastRingingBar = document.getElementById("toast-ringing-bar");

    function getDeviceSyncedTimeLeft(task) {
        const isEn = currentLang === "en";
        if (task.done) return isEn ? "Completed" : "✅ Selesai";
        if (!task.date || !task.time) return isEn ? "Scheduled" : "⏳ Terjadwal";

        const now = new Date();
        const deadline = new Date(`${task.date}T${task.time}:00`);
        const diffMs = deadline.getTime() - now.getTime();

        if (diffMs <= 0) {
            const passedMins = Math.floor(Math.abs(diffMs) / 60000);
            if (passedMins < 1) return isEn ? "Active alarm now" : "🔔 Berbunyi sekarang!";
            if (passedMins < 60) {
                return isEn
                    ? `Elapsed ${passedMins} min${passedMins === 1 ? "" : "s"} ago`
                    : `⌛ Terlewat ${passedMins} menit lalu`;
            }
            const passedHours = Math.floor(passedMins / 60);
            if (passedHours < 24) {
                return isEn
                    ? `Elapsed ${passedHours} hour${passedHours === 1 ? "" : "s"} ago`
                    : `⌛ Terlewat ${passedHours} jam lalu`;
            }
            const passedDays = Math.floor(passedHours / 24);
            return isEn
                ? `Elapsed ${passedDays} day${passedDays === 1 ? "" : "s"} ago`
                : `⌛ Terlewat ${passedDays} hari lalu`;
        }

        const totalMinutes = Math.ceil(diffMs / 60000);
        if (totalMinutes <= 1) return isEn ? "Less than 1 minute remaining" : "⏳ Kurang dari 1 menit lagi";

        const days = Math.floor(totalMinutes / (60 * 24));
        const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
        const mins = totalMinutes % 60;

        if (days > 0) {
            if (isEn) {
                return hours > 0
                    ? `${days} day${days === 1 ? "" : "s"}, ${hours} hour${hours === 1 ? "" : "s"} remaining`
                    : `${days} day${days === 1 ? "" : "s"} remaining`;
            }
            return hours > 0 ? `⏳ ${days} hari ${hours} jam lagi` : `⏳ ${days} hari lagi`;
        }
        if (hours > 0) {
            if (isEn) {
                return mins > 0
                    ? `${hours} hour${hours === 1 ? "" : "s"} ${mins} min${mins === 1 ? "" : "s"} remaining`
                    : `${hours} hour${hours === 1 ? "" : "s"} remaining`;
            }
            return mins > 0 ? `⏳ ${hours} jam ${mins} menit lagi` : `⏳ ${hours} jam lagi`;
        }
        return isEn
            ? `${mins} min${mins === 1 ? "" : "s"} remaining`
            : `⏳ ${mins} menit lagi`;
    }

    function buildCreativeAlarmDesc(task) {
        const isEn = currentLang === "en";
        const title = task.title || (isEn ? "Scheduled Task" : "Tugas Anda");
        const lower = title.toLowerCase();
        const hour = task.time ? parseInt(task.time.split(":")[0], 10) : 12;
        const deadline = task.date && task.time ? new Date(`${task.date}T${task.time}:00`) : null;
        const diffMs = deadline ? deadline.getTime() - Date.now() : 0;
        const diffDays = diffMs > 0 ? Math.floor(diffMs / (1000 * 60 * 60 * 24)) : 0;

        if (isEn) {
            if (task.done) return `Completed as scheduled at ${task.time}.`;
            if (diffMs <= 0) return `Scheduled alert time (${task.time}) has arrived.`;
            if (/(tugas|coding|study|belajar|skripsi|kuliah|exam|ujian|ppt|laporan)/.test(lower)) {
                return diffDays >= 1
                    ? `Study session scheduled for ${task.date} at ${task.time}.`
                    : `Focused work session scheduled for ${task.time}.`;
            }
            if (/(meeting|rapat|call|presentasi|demo|interview)/.test(lower)) {
                return `Prepare meeting materials prior to ${task.time}.`;
            }
            if (/(gym|workout|lari|jog|olahraga|sleep|tidur|bangun|wake)/.test(lower)) {
                return `Routine reminder configured for ${task.time}.`;
            }
            if (diffDays >= 2) return `Scheduled for ${task.date} at ${task.time}.`;
            if (diffDays === 1) return `Scheduled for tomorrow at ${task.time}.`;
            if (hour >= 0 && hour < 5) return `Early-hour reminder set for ${task.time}.`;
            if (hour >= 5 && hour < 12) return `Morning schedule alert set for ${task.time}.`;
            if (hour >= 12 && hour < 18) return `Afternoon schedule checkpoint set for ${task.time}.`;
            return `Evening schedule reminder set for ${task.time}.`;
        }

        if (task.done) return `Selesai tepat waktu pada pukul ${task.time}!`;
        if (diffMs <= 0) return `Waktu alarm (${task.time}) telah tiba.`;

        if (/(tugas|coding|study|belajar|skripsi|kuliah|exam|ujian|ppt|laporan)/.test(lower)) {
            return diffDays >= 1
                ? `Sesi belajar terjadwal pada ${task.date} pukul ${task.time}.`
                : `Mode fokus siap pada pukul ${task.time} — semangat!`;
        }
        if (/(meeting|rapat|call|presentasi|demo|interview)/.test(lower)) {
            return `Siapkan catatan Anda sebelum pukul ${task.time}.`;
        }
        if (/(gym|workout|lari|jog|olahraga|sleep|tidur|bangun|wake)/.test(lower)) {
            return `Pengingat rutinitas diatur untuk pukul ${task.time}.`;
        }

        if (diffDays >= 2) return `Terjadwal pada ${task.date} pukul ${task.time}.`;
        if (diffDays === 1) return `Dijadwalkan untuk besok pukul ${task.time}.`;
        if (hour >= 0 && hour < 5) return `Pengingat dini hari diatur pukul ${task.time}.`;
        if (hour >= 5 && hour < 12) return `Pengingat pagi dimulai pukul ${task.time}.`;
        if (hour >= 12 && hour < 18) return `Pengingat siang pada pukul ${task.time}.`;
        return `Pengingat malam pada pukul ${task.time}.`;
    }

    function renderBellReminderPanel() {
        if (!toastItemsContainer) return;
        const now = new Date();
        if (toastSyncClock) {
            toastSyncClock.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        }

        setText("toast-stop-ring-btn", t("reminderStopBtn"));

        if (toastRingingBar) {
            toastRingingBar.style.display = !alarmAudio.paused ? "flex" : "none";
        }

        toastItemsContainer.innerHTML = "";

        if (tasks.length === 0) {
            toastItemsContainer.innerHTML = `
                <div class="toast-body">
                    <img src="${DEFAULT_COVER}" alt="Cover">
                    <div class="toast-info">
                        <div class="toast-alert-title">${escapeHtml(t("reminderNoActiveTitle"))}</div>
                        <div class="toast-task">${escapeHtml(t("reminderNoActiveTask"))}</div>
                        <div class="toast-creative-desc">${escapeHtml(t("reminderNoActiveDesc"))}</div>
                    </div>
                </div>
            `;
            return;
        }

        const songPrefix = currentLang === "en" ? "Audio: " : "🎵 ";
        const repeatLabels = t("repeatLabels") || {};

        tasks.forEach((task) => {
            const matchedSong = songs.find(s => s.src === task.songSrc);
            const coverSrc = matchedSong?.cover || songs[currentSongIndex]?.cover || DEFAULT_COVER;
            const timeLeftText = getDeviceSyncedTimeLeft(task);
            const creativeDesc = buildCreativeAlarmDesc(task);
            const normRep = normalizeRepeatMode(task.repeat);
            const repText = repeatLabels[normRep] || normRep;
            const repeatTag = normRep !== "none"
                ? (currentLang === "en" ? ` • Repeat: ${repText}` : ` • 🔁 ${repText}`)
                : "";

            const itemEl = document.createElement("div");
            itemEl.className = "toast-reminder-item";
            itemEl.innerHTML = `
                <div class="toast-body">
                    <img src="${coverSrc}" alt="Cover">
                    <div class="toast-info">
                        <div class="toast-alert-title">${escapeHtml(timeLeftText)}</div>
                        <div class="toast-task">${escapeHtml(task.title)}</div>
                        <div class="toast-creative-desc">${escapeHtml(creativeDesc)}</div>
                        <div class="toast-song">${songPrefix}${escapeHtml(task.songLabel || t("defaultAlarmLabel"))} • ${escapeHtml(task.date)} (${escapeHtml(task.time)})${escapeHtml(repeatTag)}</div>
                    </div>
                </div>
                <div class="toast-actions">
                    <button class="toast-btn toast-edit-btn">${escapeHtml(t("reminderEditBtn"))}</button>
                    <button class="toast-btn remove-btn toast-remove-btn">${escapeHtml(t("reminderRemoveBtn"))}</button>
                </div>
            `;

            itemEl.querySelector(".toast-edit-btn").addEventListener("click", () => {
                if (desktopToast) desktopToast.style.display = "none";
                openPage("schedule");
                startEditTask(task);
            });

            itemEl.querySelector(".toast-remove-btn").addEventListener("click", () => {
                const idx = tasks.findIndex(taskItem => taskItem.id === task.id);
                if (idx !== -1) {
                    if (editingTaskId === task.id) resetTaskForm();
                    tasks.splice(idx, 1);
                    saveAndRenderTasks();
                }
            });

            toastItemsContainer.appendChild(itemEl);
        });
    }

   function sendNativeWindowsNotification(title, body) {
    const cleanTitle = String(title || "Melodia").replace(/\|/g, "-").replace(/\r?\n/g, " ");
    const cleanBody = String(body || "").replace(/\|/g, "-").replace(/\r?\n/g, " — ");
    if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === "function") {
        window.chrome.webview.postMessage(`notify:${cleanTitle}|${cleanBody}`);
        return true;
    }
    return false;
}

function triggerScheduledAlarm(task, mode = "deadline") {
    wasPlayingBeforeAlarm = isPlaying;
    if (isPlaying) togglePlayPause();

    const fallbackSrc = songs[0]?.src || "";
    const audioToPlay = task.songSrc || fallbackSrc;
    if (audioToPlay) {
        alarmAudio.src = audioToPlay;
        alarmAudio.play().catch(() => {});
    }

    if (desktopToast) desktopToast.style.display = "block";
    renderBellReminderPanel();

    const headingText = mode === "midnight"
        ? t("notifMidnightTitle")
        : t("notifDeadlineTitle");
    const songLine = currentLang === "en"
        ? `Audio: ${task.songLabel}`
        : `🎵 ${task.songLabel}`;
    const notifTitle = `Melodia — ${headingText}`;
    const notifBody = `${task.title} (${task.time})\n${songLine}`;

    const sentNative = sendNativeWindowsNotification(notifTitle, notifBody);

    if (!sentNative && "Notification" in window && Notification.permission === "granted") {
        const winNotif = new Notification(notifTitle, {
            body: notifBody,
            icon: songs[currentSongIndex]?.cover || DEFAULT_COVER
        });
        winNotif.onclick = () => {
            window.focus();
            stopAlarmRinging();
        };
    }
}

    function stopAlarmRinging() {
        alarmAudio.pause();
        alarmAudio.currentTime = 0;
        if (toastRingingBar) toastRingingBar.style.display = "none";
        if (wasPlayingBeforeAlarm) togglePlayPause();
    }

    bindClick("toast-close-btn", () => {
        if (!alarmAudio.paused) stopAlarmRinging();
        if (desktopToast) desktopToast.style.display = "none";
    });

    bindClick("toast-stop-ring-btn", () => {
        stopAlarmRinging();
        renderBellReminderPanel();
    });

    bindClick("test-alarm-bell", () => {
        if (!desktopToast) return;
        if (desktopToast.style.display === "block") {
            desktopToast.style.display = "none";
        } else {
            desktopToast.style.display = "block";
            renderBellReminderPanel();
        }
    });

    let lastRenderedMinute = "";
    function updateLiveClockAndAlarms() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        const curTime = `${hh}:${mm}`;
        const curDate = getLocalTodayStr();

        setText("live-os-clock", `${t("syncedPrefix")} ${curTime}`);

        if (curTime !== lastRenderedMinute) {
            lastRenderedMinute = curTime;
            saveAndRenderTasks();
        } else if (desktopToast && desktopToast.style.display !== "none") {
            renderBellReminderPanel();
        }

        tasks.forEach(taskItem => {
            if (taskItem.done) return;

            if (!taskItem.midnightNotified && taskItem.date === curDate && curTime === "00:00" && taskItem.time !== "00:00") {
                taskItem.midnightNotified = true;
                saveAndRenderTasks();
                triggerScheduledAlarm(taskItem, "midnight");
            }

            if (!taskItem.triggered && taskItem.date === curDate && taskItem.time === curTime) {
                const nextRepeatDate = getNextRepeatDate(taskItem.date, taskItem.repeat);
                if (nextRepeatDate) {
                    taskItem.date = nextRepeatDate;
                    taskItem.triggered = false;
                    taskItem.midnightNotified = false;
                } else {
                    taskItem.triggered = true;
                    taskItem.midnightNotified = true;
                }
                saveAndRenderTasks();
                triggerScheduledAlarm(taskItem, "deadline");
            }
        });
    }

    updateLiveClockAndAlarms();
    setInterval(updateLiveClockAndAlarms, 1000);

    // 6. PAGE NAVIGATION:
    const navItems = document.querySelectorAll(".nav-item");
    const pageHome = document.getElementById("page-home");
    const subpagesWorkspace = document.getElementById("subpages-workspace");
    const pageSchedule = document.getElementById("page-schedule");
    const pageLibrary = document.getElementById("page-library");
    const pagePlaylists = document.getElementById("page-playlists");
    const pageSettings = document.getElementById("page-settings");
    const createPlaylistBtn = document.getElementById("create-playlist-btn");
    const libAddMusicBtn = document.getElementById("lib-add-music-btn");
    const likedEditModeBtn = document.getElementById("liked-edit-mode-btn");

    if (likedEditModeBtn) {
        likedEditModeBtn.addEventListener("click", () => {
            isLikedEditMode = !isLikedEditMode;
            renderFullLibrary("liked");
        });
    }

    function renderFullLibrary(page) {
        const listBox = document.getElementById("full-song-list");
        const heading = document.getElementById("library-heading");
        if (!listBox) return;
        listBox.innerHTML = "";

        const isLiked = page === "liked";
        const filtered = isLiked
            ? songs.filter(s => likedTitles.includes(s.title))
            : songs;

        if (heading) {
            heading.textContent = isLiked ? t("likedSongsHeading") : t("allSongsHeading");
        }

        if (isLiked) {
            if (createPlaylistBtn) createPlaylistBtn.style.display = "none";
            if (libAddMusicBtn) libAddMusicBtn.style.display = "none";

            if (filtered.length === 0) {
                isLikedEditMode = false;
                if (likedEditModeBtn) likedEditModeBtn.style.display = "none";
                listBox.innerHTML = `<div style="padding:24px; color:#64748b; text-align:center;">${escapeHtml(t("emptyLikedSongs"))}</div>`;
                return;
            }

            if (likedEditModeBtn) {
                likedEditModeBtn.style.display = "inline-block";
                likedEditModeBtn.textContent = isLikedEditMode ? t("likedEditDone") : t("likedEditStart");
            }

            filtered.forEach(s => {
                listBox.appendChild(buildSongRowElement(s, {
                    likedEditMode: isLikedEditMode,
                    hideDefaultEdit: !isLikedEditMode,
                    onUnlike: (songToUnlike) => {
                        likedTitles = likedTitles.filter(title => title !== songToUnlike.title);
                        localStorage.setItem("melodia_liked", JSON.stringify(likedTitles));
                        notifyBackend(`/api/toggle-like?title=${encodeURIComponent(songToUnlike.title)}`);
                        updateNowPlayingDisplay();
                        renderFullLibrary("liked");
                    }
                }));
            });
            return;
        }

        isLikedEditMode = false;
        if (likedEditModeBtn) likedEditModeBtn.style.display = "none";
        if (createPlaylistBtn) {
            createPlaylistBtn.style.display = "inline-block";
            createPlaylistBtn.textContent = t("createPlaylistBtn");
        }
        if (libAddMusicBtn) {
            libAddMusicBtn.style.display = "inline-block";
            libAddMusicBtn.textContent = t("importMusicBtn");
        }

        if (filtered.length === 0) {
            listBox.innerHTML = `<div style="padding:24px; color:#64748b; text-align:center;">${escapeHtml(t("emptyAllSongs"))}</div>`;
            return;
        }

        filtered.forEach(s => {
            listBox.appendChild(buildSongRowElement(s, {
                onDeleteApp: (songToDelete) => deleteSongFromApp(songToDelete)
            }));
        });
    }

    function openPage(page) {
        currentPage = page;
        if (page !== "liked") {
            isLikedEditMode = false;
        }
        navItems.forEach(n => n.classList.toggle("active", n.getAttribute("data-page") === page));
        if (pageHome) pageHome.style.display = "none";
        if (subpagesWorkspace) subpagesWorkspace.style.display = "none";
        if (pageSchedule) pageSchedule.style.display = "none";
        if (pageLibrary) pageLibrary.style.display = "none";
        if (pagePlaylists) pagePlaylists.style.display = "none";
        if (pageSettings) pageSettings.style.display = "none";

        if (page === "home") {
            if (pageHome) pageHome.style.display = "flex";
            return;
        }

        if (subpagesWorkspace) {
            subpagesWorkspace.style.display = "grid";
        }

        if (page === "schedule") {
            if (pageSchedule) pageSchedule.style.display = "flex";
        } else if (page === "playlists") {
            activeCustomPlaylistId = null;
            if (pagePlaylists) pagePlaylists.style.display = "flex";
            renderCustomPlaylistsPage();
        } else if (page === "settings") {
            if (pageSettings) pageSettings.style.display = "flex";
        } else {
            if (pageLibrary) pageLibrary.style.display = "flex";
            renderFullLibrary(page);
        }
    }

    const settingsAlarmVol = document.getElementById("settings-alarm-vol");
    if (settingsAlarmVol) {
        settingsAlarmVol.addEventListener("input", () => {
            alarmAudio.volume = settingsAlarmVol.value / 100;
        });
    }

    bindClick("settings-notif-btn", () => {
    const sentNative = sendNativeWindowsNotification(
        currentLang === "en" ? "Melodia — Notifications Active" : "Melodia — Notifikasi Aktif",
        currentLang === "en"
            ? "Scheduled alarms will pop up automatically in Windows Notifications."
            : "Alarm terjadwal akan muncul otomatis di Notifikasi Windows."
    );
    if (sentNative) {
        showAppAlert(
            currentLang === "en"
                ? "Native Windows Desktop Notifications are active. A test banner was sent to Windows."
                : "Notifikasi Desktop Windows aktif. Notifikasi percobaan telah dikirim ke Windows.",
            t("notifAlertTitle")
        );
    } else if ("Notification" in window) {
        Notification.requestPermission().then(perm => {
            showAppAlert(t("notifAlertStatus") + perm, t("notifAlertTitle"));
        });
    }
});

    bindClick("settings-reset-btn", async () => {
        const confirmed = await showAppConfirm(
            t("resetConfirmBody"),
            t("resetConfirmTitle"),
            t("resetConfirmOk"),
            true
        );
        if (confirmed) {
            localStorage.removeItem("melodia_tasks_v2");
            localStorage.removeItem("melodia_liked");
            localStorage.removeItem("melodia_theme");
            localStorage.removeItem("melodia_language");
            localStorage.removeItem("melodia_song_meta");
            localStorage.removeItem("melodia_custom_genres");
            localStorage.removeItem("melodia_custom_playlists");
            localStorage.removeItem("melodia_fullscreen");
            indexedDB.deleteDatabase("MelodiaAudioDB");
            location.reload();
        }
    });

    // 6B. MAIN SETTINGS: FULLSCREEN (NATIVE WEBVIEW2 + FALLBACK BROWSER FULLSCREEN):
    const fullscreenCheckbox = document.getElementById("settings-fullscreen-checkbox");
    const fullscreenStatusLabel = document.getElementById("fullscreen-status-label");
    let isNativeFullscreenActive = localStorage.getItem("melodia_fullscreen") === "true";

    function postNativeFullscreenMessage(enable) {
        if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === "function") {
            window.chrome.webview.postMessage(enable ? "fullscreen:1" : "fullscreen:0");
            return true;
        }
        return false;
    }

    function updateFullscreenUI() {
        const isFs = isNativeFullscreenActive || Boolean(document.fullscreenElement);
        if (fullscreenCheckbox) fullscreenCheckbox.checked = isFs;
        if (fullscreenStatusLabel) {
            fullscreenStatusLabel.textContent = isFs ? t("fullscreenOn") : t("fullscreenOff");
        }
    }

    async function setFullscreenState(enable) {
        isNativeFullscreenActive = Boolean(enable);
        localStorage.setItem("melodia_fullscreen", enable ? "true" : "false");
        updateFullscreenUI();

        // 1. Signal native Melodia.exe Win32 host directly (works immediately even on launch)
        const sentToHost = postNativeFullscreenMessage(enable);

        // 2. Also request HTML5 fullscreen when not handled natively or as secondary fallback
        if (!sentToHost) {
            try {
                if (enable && !document.fullscreenElement) {
                    await document.documentElement.requestFullscreen();
                } else if (!enable && document.fullscreenElement) {
                    await document.exitFullscreen();
                }
            } catch (_) {}
        }
    }

    if (fullscreenCheckbox) {
        fullscreenCheckbox.addEventListener("change", () => {
            setFullscreenState(fullscreenCheckbox.checked);
        });
    }

    document.addEventListener("fullscreenchange", () => {
        const isFs = Boolean(document.fullscreenElement);
        isNativeFullscreenActive = isFs;
        localStorage.setItem("melodia_fullscreen", isFs ? "true" : "false");
        updateFullscreenUI();
    });

    // Apply saved Fullscreen state immediately upon launching Melodia.exe
    if (localStorage.getItem("melodia_fullscreen") === "true") {
        setFullscreenState(true);
    } else {
        updateFullscreenUI();
    }

    // 6C. MAIN SETTINGS: "SELECT YOUR LANGUAGE" (2-GRID: INDONESIAN & ENGLISH) BELOW FULLSCREEN:
    function ensureLanguageSettingsUI() {
        if (!pageSettings) return;
        let langSection = document.getElementById("settings-language-section");

        if (!langSection) {
            langSection = document.createElement("div");
            langSection.id = "settings-language-section";
            langSection.style.cssText = [
                "display:flex",
                "flex-direction:column",
                "gap:12px",
                "width:100%",
                "box-sizing:border-box",
                "padding:16px 20px",
                "border-radius:16px",
                "border:1px solid rgba(148,163,184,0.25)",
                "background:rgba(255,255,255,0.05)"
            ].join(";");

            langSection.innerHTML = `
                <div style="display:flex; flex-direction:column; gap:3px;">
                    <div id="settings-language-title" style="font-weight:800; font-size:0.98rem;"></div>
                    <div id="settings-language-subtitle" style="font-size:0.8rem; opacity:0.75;"></div>
                </div>
                <div id="settings-language-grid" style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; width:100%;">
                    <button type="button" id="lang-option-id" data-lang="id" style="display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:14px 16px; border-radius:14px; text-align:left; cursor:pointer; transition:all 0.16s ease; color:inherit; width:100%; box-sizing:border-box;">
                        <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:8px;">
                            <span id="lang-id-title" style="font-weight:800; font-size:0.95rem;">Indonesian</span>
                            <span id="lang-id-badge" style="font-size:0.7rem; font-weight:800; padding:2px 8px; border-radius:999px; flex-shrink:0;"></span>
                        </div>
                        <span id="lang-id-desc" style="font-size:0.76rem; opacity:0.78; line-height:1.35;"></span>
                    </button>
                    <button type="button" id="lang-option-en" data-lang="en" style="display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:14px 16px; border-radius:14px; text-align:left; cursor:pointer; transition:all 0.16s ease; color:inherit; width:100%; box-sizing:border-box;">
                        <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:8px;">
                            <span id="lang-en-title" style="font-weight:800; font-size:0.95rem;">English</span>
                            <span id="lang-en-badge" style="font-size:0.7rem; font-weight:800; padding:2px 8px; border-radius:999px; flex-shrink:0;"></span>
                        </div>
                        <span id="lang-en-desc" style="font-size:0.76rem; opacity:0.78; line-height:1.35;"></span>
                    </button>
                </div>
            `;

            const alarmVolEl = document.getElementById("settings-alarm-vol");
            let fullWidthCardRow = null;

            if (fullscreenCheckbox && alarmVolEl) {
                let lca = fullscreenCheckbox.parentElement;
                while (lca && !lca.contains(alarmVolEl)) {
                    lca = lca.parentElement;
                }
                if (lca) {
                    fullWidthCardRow = Array.from(lca.children).find(child => child.contains(fullscreenCheckbox));
                }
            }

            if (!fullWidthCardRow && fullscreenCheckbox) {
                let node = fullscreenCheckbox.parentElement;
                while (node && node !== pageSettings) {
                    if (node.parentElement && node.parentElement.children.length >= 4) {
                        fullWidthCardRow = node;
                        break;
                    }
                    node = node.parentElement;
                }
            }

            if (fullWidthCardRow && fullWidthCardRow.parentElement) {
                if (fullWidthCardRow.className) {
                    langSection.className = fullWidthCardRow.className;
                    langSection.style.flexDirection = "column";
                    langSection.style.alignItems = "stretch";
                }
                fullWidthCardRow.insertAdjacentElement("afterend", langSection);
            } else {
                pageSettings.appendChild(langSection);
            }

            bindClick("lang-option-id", () => applyLanguage("id"));
            bindClick("lang-option-en", () => applyLanguage("en"));
        }

        setText("settings-language-title", t("languageHeading"));
        setText("settings-language-subtitle", t("languageSubheading"));
        setText("lang-id-title", t("langIndonesianTitle"));
        setText("lang-id-desc", t("langIndonesianDesc"));
        setText("lang-en-title", t("langEnglishTitle"));
        setText("lang-en-desc", t("langEnglishDesc"));

        const idCard = document.getElementById("lang-option-id");
        const enCard = document.getElementById("lang-option-en");
        const idBadge = document.getElementById("lang-id-badge");
        const enBadge = document.getElementById("lang-en-badge");

        const isId = currentLang === "id";
        if (idCard) {
            idCard.style.border = isId ? "2px solid #84cc16" : "1.5px solid rgba(148,163,184,0.35)";
            idCard.style.background = isId
                ? "linear-gradient(135deg, rgba(163,230,53,0.22), rgba(132,204,22,0.12))"
                : "rgba(255,255,255,0.06)";
        }
        if (enCard) {
            enCard.style.border = !isId ? "2px solid #84cc16" : "1.5px solid rgba(148,163,184,0.35)";
            enCard.style.background = !isId
                ? "linear-gradient(135deg, rgba(163,230,53,0.22), rgba(132,204,22,0.12))"
                : "rgba(255,255,255,0.06)";
        }
        if (idBadge) {
            idBadge.textContent = isId ? t("langActiveBadge") : "ID";
            idBadge.style.background = isId ? "#84cc16" : "rgba(148,163,184,0.22)";
            idBadge.style.color = isId ? "#0f172a" : "inherit";
        }
        if (enBadge) {
            enBadge.textContent = !isId ? t("langActiveBadge") : "EN";
            enBadge.style.background = !isId ? "#84cc16" : "rgba(148,163,184,0.22)";
            enBadge.style.color = !isId ? "#0f172a" : "inherit";
        }
    }

    // Translate all static HTML elements across Layout.html while keeping Bell & Shutdown icon buttons intact
    function translateStaticLayoutElements() {
        document.documentElement.lang = currentLang === "en" ? "en" : "id";

        // 1. Sidebar Navigation
        navItems.forEach(item => {
            const page = item.getAttribute("data-page");
            if (page === "home") item.textContent = t("navHome");
            else if (page === "schedule") item.textContent = t("navSchedule");
            else if (page === "playlist") item.textContent = t("navAllSongs");
            else if (page === "liked") item.textContent = t("navLikedSongs");
            else if (page === "playlists") item.textContent = t("navPlaylists");
            else if (page === "settings") item.textContent = t("navSettings");
        });

        // 2. Keep circular Bell & Shutdown icon buttons intact
        const shutdownBtn = document.getElementById("shutdown-app-btn");
        if (shutdownBtn) {
            if (!shutdownBtn.dataset.origHtml) {
                shutdownBtn.dataset.origHtml = shutdownBtn.innerHTML;
            }
            shutdownBtn.innerHTML = shutdownBtn.dataset.origHtml;
            shutdownBtn.removeAttribute("title");
        }

        const bellBtn = document.getElementById("test-alarm-bell");
        if (bellBtn) {
            if (!bellBtn.dataset.origHtml) {
                bellBtn.dataset.origHtml = bellBtn.innerHTML;
            }
            bellBtn.innerHTML = bellBtn.dataset.origHtml;
            bellBtn.removeAttribute("title");
        }

        // 3. Global Search
        if (searchInput) {
            searchInput.placeholder = t("searchPlaceholder");
        }

        // 4. Home Section Headings & Buttons
        setText("see-all-tasks", t("seeAll"));
        setText("see-all-playlist", t("seeAll"));
        setText("home-quick-add-btn", t("quickAddTask"));
        setText("lib-add-music-btn", t("importMusicBtn"));
        setText("create-playlist-btn", t("createPlaylistBtn"));
        setText("playlists-new-btn", t("newPlaylistBtn"));

        if (addMusicCardBtn) {
            addMusicCardBtn.innerHTML = `<span class="plus-sign">+</span><span style="font-size:0.8rem; font-weight:700;">${escapeHtml(t("importMusicCardLabel"))}</span>`;
        }

        // 5. Schedule Page Static Labels & Filter Pills
        if (pageSchedule) {
            const schedH2 = pageSchedule.querySelector("h2");
            if (schedH2) schedH2.textContent = t("scheduleHeading");
            const schedSub = pageSchedule.querySelector("p");
            if (schedSub) schedSub.textContent = t("scheduleSubtitle");
        }

        filterPills.forEach(pill => {
            const type = pill.dataset.filterType;
            if (type === "today") pill.textContent = t("filterToday");
            else if (type === "upcoming") pill.textContent = t("filterUpcoming");
            else pill.textContent = t("filterAll");
        });

        if (addTaskPanel) {
            const labels = addTaskPanel.querySelectorAll("label");
            labels.forEach(lbl => {
                const raw = lbl.textContent.trim().toLowerCase();
                if (raw.includes("desc") || raw.includes("deskripsi")) lbl.textContent = t("taskDescLabel");
                else if (raw.includes("date") || raw.includes("tanggal")) lbl.textContent = t("taskDateLabel");
                else if (raw.includes("time") || raw.includes("waktu")) lbl.textContent = t("taskTimeLabel");
                else if (raw.includes("music") || raw.includes("musik") || raw.includes("audio") || raw.includes("alarm")) lbl.textContent = t("taskMusicLabel");
                else if (raw.includes("repeat") || raw.includes("ulangi") || raw.includes("recur")) lbl.textContent = t("taskRepeatLabel");
            });
        }
        if (inputTaskDesc) inputTaskDesc.placeholder = t("taskDescPlaceholder");
        if (clearTaskFormBtn) clearTaskFormBtn.textContent = t("clearTaskBtn");
        translateRepeatSelectOptions();

        if (editingTaskId !== null) {
            if (addTaskHeading) addTaskHeading.innerHTML = t("editTaskHeading");
            if (saveTaskBtn) saveTaskBtn.textContent = t("saveTaskChangesBtn");
        } else {
            if (addTaskHeading) addTaskHeading.innerHTML = t("addTaskHeading");
            if (saveTaskBtn) saveTaskBtn.textContent = t("saveTaskBtn");
        }

        // 6. Settings Page Static Labels, Badges, & Indonesian Descriptions
        if (pageSettings) {
            const setH2 = pageSettings.querySelector("h2");
            if (setH2) setH2.textContent = t("settingsHeading");
            const setSub = pageSettings.querySelector("p");
            if (setSub) setSub.textContent = t("settingsSubtitle");

            pageSettings.querySelectorAll("*").forEach(el => {
                if (el.closest("#settings-language-section")) return;
                if (el.id === "fullscreen-status-label" || el.id === "theme-status-label") return;
                if (el.tagName === "BUTTON" || el.tagName === "INPUT") return;

                // Translate mixed heading elements that contain the "Utama" badge span
                if (el.querySelector("span") && stripEmojis(el.textContent).toLowerCase().includes("fullscreen")) {
                    const badgeSpan = el.querySelector("span");
                    if (badgeSpan) badgeSpan.textContent = t("fullscreenBadge");
                    Array.from(el.childNodes).forEach(node => {
                        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                            node.textContent = `${t("fullscreenLabel")} `;
                        }
                    });
                    return;
                }

                if (el.children.length > 0) return;

                const cleanTxt = stripEmojis(el.textContent).trim().toLowerCase();

                // Badges & Titles
                if (cleanTxt === "utama" || cleanTxt === "primary") {
                    el.textContent = t("fullscreenBadge");
                } else if (cleanTxt === "fullscreen") {
                    el.textContent = t("fullscreenLabel");
                } else if (cleanTxt === "alarm volume" || cleanTxt === "volume alarm") {
                    el.textContent = t("alarmVolLabel");
                } else if (cleanTxt.includes("windows desktop notification") || cleanTxt.includes("notifikasi desktop")) {
                    el.textContent = t("notifSettingLabel");
                } else if (cleanTxt.includes("reset demo data") || cleanTxt.includes("reset application data") || cleanTxt.includes("reset data")) {
                    el.textContent = t("resetSettingLabel");
                } else if (cleanTxt.startsWith("appearance") || cleanTxt === "tema tampilan") {
                    el.textContent = t("themeLabel");
                }
                // Descriptions
                else if (cleanTxt.includes("sembunyikan taskbar") || cleanTxt.includes("hide the windows taskbar")) {
                    el.textContent = t("fullscreenDesc");
                } else if (cleanTxt.includes("volume nada dering") || cleanTxt.includes("adjust alert playback volume")) {
                    el.textContent = t("alarmVolDesc");
                } else if (cleanTxt.includes("izinkan pop-up notifikasi") || cleanTxt.includes("allow native windows system notification")) {
                    el.textContent = t("notifSettingDesc");
                } else if (cleanTxt.includes("kembalikan daftar tugas") || cleanTxt.includes("restore all scheduled tasks")) {
                    el.textContent = t("resetSettingDesc");
                } else if (cleanTxt.includes("geser untuk beralih") || cleanTxt.includes("toggle between light mode")) {
                    el.textContent = t("themeDesc");
                }
            });
        }
        setText("settings-notif-btn", t("notifSettingBtn"));
        setText("settings-reset-btn", t("resetSettingBtn"));

        // 7. Edit Song Modal Static Labels
        if (editSongModal) {
            const editH3 = editSongModal.querySelector("h3");
            if (editH3) editH3.textContent = t("editSongModalTitle");
            editSongModal.querySelectorAll("label").forEach(lbl => {
                if (lbl.id === "edit-song-cover-label") return;
                const lower = lbl.textContent.trim().toLowerCase();
                if (lower.includes("title") || lower.includes("judul")) lbl.textContent = t("editTitleLabel");
                else if (lower.includes("artist") || lower.includes("artis")) lbl.textContent = t("editArtistLabel");
                else if (lower.includes("genre")) lbl.textContent = t("editGenreLabel");
            });
            setText("edit-song-save", t("editSaveBtn"));
            setText("edit-song-cancel", t("cancelBtn"));
        }

        // 8. Home & Schedule Card Headings ("Today's Tasks" replaced with "To-do Lists" without emoji in English)
        document.querySelectorAll("#page-home h3, #page-schedule h3, #page-playlists h2, #desktop-toast h4, #desktop-toast h3").forEach(el => {
            if (!el.dataset.origHtml) {
                el.dataset.origHtml = el.innerHTML;
            }
            const rawLower = stripEmojis(el.dataset.origHtml).toLowerCase();
            if ((rawLower.includes("today") && rawLower.includes("task")) || rawLower.includes("to-do") || rawLower.includes("todo")) {
                el.textContent = t("todaysTasksHeading");
            } else if (rawLower.includes("next alarm") || rawLower.includes("upcoming alarm")) {
                el.textContent = t("nextAlarmHeading");
            } else if (rawLower.includes("all songs") || rawLower.includes("all tracks")) {
                el.textContent = t("allSongsHeading");
            } else if (rawLower.includes("playlists")) {
                el.textContent = t("playlistsHeading");
            } else if (currentLang === "en") {
                el.textContent = stripEmojis(el.textContent);
            } else {
                el.innerHTML = el.dataset.origHtml;
            }
        });
    }

    function applyLanguage(lang) {
        currentLang = lang === "en" ? "en" : "id";
        localStorage.setItem("melodia_language", currentLang);

        ensureLanguageSettingsUI();
        translateStaticLayoutElements();

        applyTheme(localStorage.getItem("melodia_theme") || "light");
        updateFullscreenUI();
        updateVolumeIconUI();
        updateShuffleRepeatUI();

        syncTaskMusicOptions();
        updateNowPlayingDisplay();
        renderPlaylistCards();
        saveAndRenderTasks();

        if (currentPage === "playlist" || currentPage === "liked") {
            renderFullLibrary(currentPage);
        } else if (currentPage === "playlists") {
            renderCustomPlaylistsPage();
        }
        if (desktopToast && desktopToast.style.display !== "none") {
            renderBellReminderPanel();
        }
    }

    // 6D. SHUTDOWN BUTTON TO EXIT APPLICATION:
    bindClick("shutdown-app-btn", async () => {
        const confirmed = await showAppConfirm(
            t("shutdownConfirm"),
            t("shutdownTitle"),
            t("shutdownOk"),
            true
        );
        if (confirmed) {
            mainAudio.pause();
            alarmAudio.pause();
            window.close();
            setTimeout(() => {
                window.open("", "_self");
                window.close();
            }, 100);
        }
    });

    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            openPage(item.getAttribute("data-page"));
        });
    });

    bindClick("see-all-tasks", (e) => {
        e.preventDefault();
        openPage("schedule");
    });

    bindClick("home-quick-add-btn", () => {
        openPage("schedule");
        resetTaskForm();
        if (inputTaskDesc) inputTaskDesc.focus();
    });

    bindClick("see-all-playlist", (e) => {
        e.preventDefault();
        openPage("playlist");
    });

    // 7. REAL-TIME SEARCH FEATURE (TITLE, ARTIST, & ALL GENRES):
    const searchInput = document.querySelector('input[placeholder*="Search" i]');

    function renderSearchResults(keyword) {
        const q = keyword.trim().toLowerCase();
        if (!q) {
            if (currentPage === "playlist" || currentPage === "liked") {
                renderFullLibrary(currentPage);
            }
            return;
        }

        if (currentPage !== "playlist" && currentPage !== "liked") {
            openPage("playlist");
        }

        const listBox = document.getElementById("full-song-list");
        const heading = document.getElementById("library-heading");
        if (!listBox) return;

        const matches = songs.filter(s =>
            (s.title && s.title.toLowerCase().includes(q)) ||
            (s.artist && s.artist.toLowerCase().includes(q)) ||
            (s.genre && s.genre.toLowerCase().includes(q)) ||
            (Array.isArray(s.genres) && s.genres.some(g => g.toLowerCase().includes(q)))
        );

        if (heading) heading.textContent = t("searchResultsHeading", keyword, matches.length);
        listBox.innerHTML = "";

        if (matches.length === 0) {
            listBox.innerHTML = `<div style="padding:18px; color:#64748b; text-align:center;">${escapeHtml(t("searchNoResults", keyword))}</div>`;
            return;
        }

        matches.forEach(s => {
            listBox.appendChild(buildSongRowElement(s, {
                onPlay: () => {
                    if (searchInput) searchInput.value = "";
                    openPage("home");
                }
            }));
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderSearchResults(e.target.value);
        });

        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                searchInput.focus();
                searchInput.select();
            }
        });
    }

    // Initialize UI with saved language ("id" or "en") and load songs
    applyLanguage(currentLang);
    loadSong(0, false);
});