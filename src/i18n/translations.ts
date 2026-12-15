import { Language } from '../types/music';

export interface TranslationSchema {
  appName: string;
  nav: {
    home: string;
    search: string;
    library: string;
    summary: string;
    profile: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
    subtitle: string;
  };
  common: {
    addFile: string;
    shuffle: string;
    play: string;
    pause: string;
    save: string;
    cancel: string;
    close: string;
    delete: string;
    edit: string;
    done: string;
    back: string;
    share: string;
    copied: string;
    noDataYet: string;
    offlineSaved: string;
    songsCount: (n: number) => string;
    playsCount: (n: number) => string;
    hoursShort: string;
    minutesShort: string;
    secondsShort: string;
    daysCount: (n: number) => string;
    hoursAndMinutes: (totalSeconds: number) => string;
  };
  home: {
    recentlyPlayed: string;
    recentlyPlayedEmpty: string;
    yourPlaylists: string;
    noPlaylistsYet: string;
    createFirstPlaylist: string;
    favoritesPlaylist: string;
    localFolders: string;
    noFoldersYet: string;
    uploadHintTitle: string;
    uploadHintDesc: string;
    notificationsTitle: string;
    notificationsEmpty: string;
    markAllRead: string;
  };
  search: {
    title: string;
    placeholder: string;
    recentSearches: string;
    clearRecent: string;
    noRecentSearches: string;
    foldersCategories: string;
    allSongs: string;
    artists: string;
    musicVideos: string;
    voiceRecordings: string;
    resultsSongs: string;
    resultsArtists: string;
    resultsFolders: string;
    noResults: string;
  };
  library: {
    title: string;
    tabAllSongs: string;
    tabArtists: string;
    tabPlaylists: string;
    tabVideos: string;
    tabRecordings: string;
    createPlaylist: string;
    emptySongsTitle: string;
    emptySongsDesc: string;
    emptyArtistsDesc: string;
    emptyVideosDesc: string;
    emptyRecordingsDesc: string;
    emptyPlaylistsDesc: string;
    addToPlaylist: string;
    playNext: string;
    toggleFavorite: string;
    removeFavorite: string;
    editTrack: string;
    deleteTrack: string;
    removeFromPlaylist: string;
    addSongsToPlaylist: string;
    noSongsAvailable: string;
    artistTracksLabel: (n: number) => string;
    folderLabel: string;
  };
  upload: {
    title: string;
    subtitle: string;
    selectFileLabel: string;
    selectFileButton: string;
    changeFileButton: string;
    supportedFormats: string;
    songNameLabel: string;
    songNamePlaceholder: string;
    artistNameLabel: string;
    artistNamePlaceholder: string;
    folderLabel: string;
    folderPlaceholder: string;
    categoryLabel: string;
    categoryMusic: string;
    categoryVoice: string;
    categoryVideo: string;
    coverLabel: string;
    coverOptional: string;
    chooseCover: string;
    removeCover: string;
    requiredNotice: string;
    invalidFileError: string;
  };
  playlistModal: {
    title: string;
    nameLabel: string;
    namePlaceholder: string;
    selectTracksLabel: string;
    createButton: string;
  };
  nowPlaying: {
    title: string;
    upNext: string;
    queueTitle: string;
    queueEmpty: string;
    shuffleOn: string;
    repeatOff: string;
    repeatAll: string;
    repeatOne: string;
    videoMode: string;
    artworkMode: string;
  };
  summary: {
    title: string;
    subtitle: string;
    annualCardTitle: string;
    listenedIn2026: string;
    topArtistLabel: string;
    mostActiveMonthLabel: string;
    topTracksTitle: string;
    topTracksSubtitle: string;
    topTracksEmpty: string;
    listeningActivityTitle: string;
    listeningActivitySubtitle: string;
    monthsShort: string[];
    monthsFull: string[];
    shareText: (timeStr: string, topArtist: string, trackCount: number) => string;
  };
  profile: {
    title: string;
    defaultName: string;
    defaultHandle: string;
    joinedLabel: (monthYear: string) => string;
    totalListeningSuffix: string;
    statSongs: string;
    statPlaylists: string;
    statTime: string;
    listeningHabits: string;
    habitsSubtitle: string;
    listeningStreak: string;
    streakSubtitle: string;
    personalRecord: (days: number) => string;
    timeDistribution: string;
    night: string;
    day: string;
    peakWindow: (windowLabel: string) => string;
    noTimeData: string;
    quickStats: string;
    topArtist: string;
    mostActiveDay: string;
    longestSession: string;
    editProfileTitle: string;
    displayNameLabel: string;
    handleLabel: string;
    avatarLabel: string;
    changeAvatar: string;
    settingsTitle: string;
    storageTitle: string;
    storageUsed: (mb: string, files: number) => string;
    resetAnalytics: string;
    resetAnalyticsConfirm: string;
    clearAllData: string;
    clearAllConfirm: string;
    languageLabel: string;
    weekdays: string[];
  };
}

function formatDurationTurkish(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours > 0) {
    return `${hours}s ${remMins}dk`;
  }
  return `${mins}dk`;
}

function formatDurationEnglish(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours > 0) {
    return `${hours}h ${remMins}m`;
  }
  return `${mins}m`;
}

function formatDurationGerman(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours > 0) {
    return `${hours} Std. ${remMins} Min.`;
  }
  return `${mins} Min.`;
}

export const translations: Record<Language, TranslationSchema> = {
  tr: {
    appName: 'LIKE Music',
    nav: {
      home: 'Ana Sayfa',
      search: 'Ara',
      library: 'Kitaplık',
      summary: 'Özet',
      profile: 'Profil',
    },
    greetings: {
      morning: 'Günaydın',
      afternoon: 'İyi Günler',
      evening: 'İyi Akşamlar',
      subtitle: 'Müziği Keşfet',
    },
    common: {
      addFile: '+ Dosya Ekle',
      shuffle: 'Karıştır',
      play: 'Çal',
      pause: 'Duraklat',
      save: 'Kaydet',
      cancel: 'İptal',
      close: 'Kapat',
      delete: 'Sil',
      edit: 'Düzenle',
      done: 'Tamam',
      back: 'Geri',
      share: 'Paylaş',
      copied: 'Özet panoya kopyalandı',
      noDataYet: 'Henüz veri yok',
      offlineSaved: 'Çevrimdışı kaydedildi',
      songsCount: (n) => `${n} şarkı`,
      playsCount: (n) => `${n} kez dinlendi`,
      hoursShort: 'Saat',
      minutesShort: 'dk',
      secondsShort: 'sn',
      daysCount: (n) => `${n} Gün`,
      hoursAndMinutes: formatDurationTurkish,
    },
    home: {
      recentlyPlayed: 'Son Çalınanlar',
      recentlyPlayedEmpty: 'Dinlediğiniz parçalar burada görünecek.',
      yourPlaylists: 'Çalma Listelerin',
      noPlaylistsYet: 'Henüz çalma listesi yok',
      createFirstPlaylist: 'Liste Oluştur',
      favoritesPlaylist: 'Favoriler',
      localFolders: 'Yerel Klasörler',
      noFoldersYet: 'Klasör görmek için müzik veya video yükleyin.',
      uploadHintTitle: 'Kütüphanen boş görünüyor',
      uploadHintDesc: 'Çevrimdışı dinlemek için cihazından MP3, WAV, M4A veya MP4 dosyası ekle.',
      notificationsTitle: 'Bildirimler & Etkinlik',
      notificationsEmpty: 'Henüz bir etkinlik yok.',
      markAllRead: 'Tümünü okundu işaretle',
    },
    search: {
      title: 'Ara',
      placeholder: 'Şarkı, sanatçı veya klasör ara...',
      recentSearches: 'Son Aramalar',
      clearRecent: 'Temizle',
      noRecentSearches: 'Henüz arama yapılmadı.',
      foldersCategories: 'Klasörler & Kategoriler',
      allSongs: 'Tüm Şarkılar',
      artists: 'Sanatçılar',
      musicVideos: 'Klipler',
      voiceRecordings: 'Ses Kayıtları',
      resultsSongs: 'Parçalar',
      resultsArtists: 'Sanatçılar',
      resultsFolders: 'Klasörler',
      noResults: 'Eşleşen sonuç bulunamadı.',
    },
    library: {
      title: 'Kitaplık',
      tabAllSongs: 'Tüm Şarkılar',
      tabArtists: 'Sanatçılar',
      tabPlaylists: 'Çalma Listeleri',
      tabVideos: 'Klipler',
      tabRecordings: 'Ses Kayıtları',
      createPlaylist: '+ Yeni Liste Oluştur',
      emptySongsTitle: 'Henüz parça eklenmedi',
      emptySongsDesc: 'Başlamak için sağ üstteki "+ Dosya Ekle" butonunu kullanın.',
      emptyArtistsDesc: 'Yüklediğiniz parçaların sanatçıları burada gruplanır.',
      emptyVideosDesc: 'Henüz video (MP4) yüklenmedi.',
      emptyRecordingsDesc: 'Henüz ses kaydı yüklenmedi.',
      emptyPlaylistsDesc: 'Özel çalma listeleri oluşturup şarkılarınızı düzenleyin.',
      addToPlaylist: 'Çalma Listesine Ekle',
      playNext: 'Sıradaki Olarak Çal',
      toggleFavorite: 'Favorilere Ekle',
      removeFavorite: 'Favorilerden Çıkar',
      editTrack: 'Bilgileri Düzenle',
      deleteTrack: 'Parçayı Sil',
      removeFromPlaylist: 'Listeden Çıkar',
      addSongsToPlaylist: 'Listeye Şarkı Ekle',
      noSongsAvailable: 'Eklenecek parça bulunamadı.',
      artistTracksLabel: (n) => `${n} şarkı`,
      folderLabel: 'Klasör',
    },
    upload: {
      title: 'Dosya Ekle',
      subtitle: 'Cihazınızdan çevrimdışı ses veya video yükleyin',
      selectFileLabel: 'Medya Dosyası *',
      selectFileButton: 'Ses veya Video Seç',
      changeFileButton: 'Dosyayı Değiştir',
      supportedFormats: 'MP3, WAV, M4A, OGG, FLAC veya MP4 desteklenir',
      songNameLabel: 'Şarkı Adı *',
      songNamePlaceholder: 'Örn. Gece Sessizliği',
      artistNameLabel: 'Sanatçı Adı *',
      artistNamePlaceholder: 'Örn. Brambles',
      folderLabel: 'Yerel Klasör',
      folderPlaceholder: 'Örn. İndirilenler',
      categoryLabel: 'Kategori',
      categoryMusic: 'Müzik',
      categoryVoice: 'Ses Kaydı',
      categoryVideo: 'Video Klip',
      coverLabel: 'Kapak Görseli',
      coverOptional: 'İsteğe bağlı',
      chooseCover: 'Kapak Seç',
      removeCover: 'Kaldır',
      requiredNotice: 'Kaydetmek için dosya, şarkı adı ve sanatçı adı zorunludur.',
      invalidFileError: 'Lütfen geçerli bir ses veya video dosyası seçin.',
    },
    playlistModal: {
      title: 'Yeni Çalma Listesi',
      nameLabel: 'Liste Adı',
      namePlaceholder: 'Örn. Gece Modu',
      selectTracksLabel: 'Şarkı Seç',
      createButton: 'Oluştur',
    },
    nowPlaying: {
      title: 'Şu An Çalıyor',
      upNext: 'Sıradaki',
      queueTitle: 'Çalma Sırası',
      queueEmpty: 'Sırada başka parça yok.',
      shuffleOn: 'Karıştırma açık',
      repeatOff: 'Tekrar kapalı',
      repeatAll: 'Tümünü tekrarla',
      repeatOne: 'Tek parçayı tekrarla',
      videoMode: 'Video',
      artworkMode: 'Kapak',
    },
    summary: {
      title: '2026 Özeti',
      subtitle: 'Müzik Yolculuğun · LIKE Music',
      annualCardTitle: 'Yıllık Müzik Özeti',
      listenedIn2026: "2026'da Dinlenen Süre",
      topArtistLabel: 'En Çok Dinlenen Sanatçı',
      mostActiveMonthLabel: 'En Çok Dinlenen Ay',
      topTracksTitle: 'En Çok Dinlediğin Parçalar',
      topTracksSubtitle: 'Bu yıl en çok çaldığın şarkılar',
      topTracksEmpty: 'Parçalarınızı dinledikçe en çok çalınanlar burada listelenir.',
      listeningActivityTitle: 'Dinleme Aktivitesi',
      listeningActivitySubtitle: 'Aylara göre dinleme süresi (dakika)',
      monthsShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
      monthsFull: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
      shareText: (timeStr, topArtist, trackCount) =>
        `LIKE Music 2026 Özeti: Toplam ${timeStr} dinleme süresi · ${trackCount} parça · Favori Sanatçı: ${topArtist}`,
    },
    profile: {
      title: 'Profilim',
      defaultName: 'Müziksever',
      defaultHandle: '@muziksever',
      joinedLabel: (monthYear) => `${monthYear}'da Katıldı`,
      totalListeningSuffix: 'Toplam Dinleme',
      statSongs: 'Şarkı',
      statPlaylists: 'Çalma Listesi',
      statTime: 'Dinleme',
      listeningHabits: 'Dinleme Alışkanlıkları',
      habitsSubtitle: 'Kişisel kullanım verileri',
      listeningStreak: 'Dinleme Serisi',
      streakSubtitle: 'Kesintisiz dinleme serisi',
      personalRecord: (days) => `Kişisel Rekor: ${days} Gün`,
      timeDistribution: 'Zaman Dağılımı',
      night: 'Gece',
      day: 'Gündüz',
      peakWindow: (w) => `En yoğun: ${w}`,
      noTimeData: 'Dinleme verisi bekleniyor',
      quickStats: 'Hızlı İstatistikler',
      topArtist: 'En Çok Dinlenen Sanatçı',
      mostActiveDay: 'En Çok Dinlenen Gün',
      longestSession: 'Tek Seferde En Çok',
      editProfileTitle: 'Profili Düzenle',
      displayNameLabel: 'Görünen Ad',
      handleLabel: 'Kullanıcı Adı',
      avatarLabel: 'Profil Fotoğrafı',
      changeAvatar: 'Fotoğraf Seç',
      settingsTitle: 'Ayarlar & Depolama',
      storageTitle: 'Çevrimdışı Depolama',
      storageUsed: (mb, files) => `${files} dosya · ${mb} MB yerel depolama`,
      resetAnalytics: 'Dinleme İstatistiklerini Sıfırla',
      resetAnalyticsConfirm: 'Dinleme istatistikleri sıfırlandı.',
      clearAllData: 'Tüm Kütüphaneyi Temizle',
      clearAllConfirm: 'Tüm şarkılar ve istatistikler silindi.',
      languageLabel: 'Dil Seçimi',
      weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    },
  },
  en: {
    appName: 'LIKE Music',
    nav: {
      home: 'Home',
      search: 'Search',
      library: 'Library',
      summary: 'Summary',
      profile: 'Profile',
    },
    greetings: {
      morning: 'Good Morning',
      afternoon: 'Good Afternoon',
      evening: 'Good Evening',
      subtitle: 'Discover Music',
    },
    common: {
      addFile: '+ Add File',
      shuffle: 'Shuffle',
      play: 'Play',
      pause: 'Pause',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      delete: 'Delete',
      edit: 'Edit',
      done: 'Done',
      back: 'Back',
      share: 'Share',
      copied: 'Summary copied to clipboard',
      noDataYet: 'No data yet',
      offlineSaved: 'Saved offline',
      songsCount: (n) => `${n} ${n === 1 ? 'song' : 'songs'}`,
      playsCount: (n) => `${n} ${n === 1 ? 'play' : 'plays'}`,
      hoursShort: 'Hours',
      minutesShort: 'm',
      secondsShort: 's',
      daysCount: (n) => `${n} ${n === 1 ? 'Day' : 'Days'}`,
      hoursAndMinutes: formatDurationEnglish,
    },
    home: {
      recentlyPlayed: 'Recently Played',
      recentlyPlayedEmpty: 'Tracks you listen to will appear here.',
      yourPlaylists: 'Your Playlists',
      noPlaylistsYet: 'No playlists created yet',
      createFirstPlaylist: 'Create Playlist',
      favoritesPlaylist: 'Favorites',
      localFolders: 'Local Folders',
      noFoldersYet: 'Upload audio or video files to see local folders.',
      uploadHintTitle: 'Your library is empty',
      uploadHintDesc: 'Add MP3, WAV, M4A, or MP4 files from your device to listen offline.',
      notificationsTitle: 'Activity & Notifications',
      notificationsEmpty: 'No recent activity yet.',
      markAllRead: 'Mark all read',
    },
    search: {
      title: 'Search',
      placeholder: 'Search songs, artists, or folders...',
      recentSearches: 'Recent Searches',
      clearRecent: 'Clear',
      noRecentSearches: 'No recent searches yet.',
      foldersCategories: 'Folders & Categories',
      allSongs: 'All Songs',
      artists: 'Artists',
      musicVideos: 'Music Videos',
      voiceRecordings: 'Voice Recordings',
      resultsSongs: 'Songs',
      resultsArtists: 'Artists',
      resultsFolders: 'Folders',
      noResults: 'No matching results found.',
    },
    library: {
      title: 'Library',
      tabAllSongs: 'All Songs',
      tabArtists: 'Artists',
      tabPlaylists: 'Playlists',
      tabVideos: 'Videos',
      tabRecordings: 'Recordings',
      createPlaylist: '+ Create New Playlist',
      emptySongsTitle: 'No tracks added yet',
      emptySongsDesc: 'Tap "+ Add File" on the Home tab to import your first file.',
      emptyArtistsDesc: 'Artists from your uploaded tracks are grouped here.',
      emptyVideosDesc: 'No video files (MP4) uploaded yet.',
      emptyRecordingsDesc: 'No voice recordings uploaded yet.',
      emptyPlaylistsDesc: 'Create custom playlists to organize your tracks.',
      addToPlaylist: 'Add to Playlist',
      playNext: 'Play Next',
      toggleFavorite: 'Add to Favorites',
      removeFavorite: 'Remove from Favorites',
      editTrack: 'Edit Details',
      deleteTrack: 'Delete Track',
      removeFromPlaylist: 'Remove from Playlist',
      addSongsToPlaylist: 'Add Songs to Playlist',
      noSongsAvailable: 'No tracks available to add.',
      artistTracksLabel: (n) => `${n} ${n === 1 ? 'track' : 'tracks'}`,
      folderLabel: 'Folder',
    },
    upload: {
      title: 'Add File',
      subtitle: 'Import offline audio or video from your device',
      selectFileLabel: 'Media File *',
      selectFileButton: 'Select Audio or Video',
      changeFileButton: 'Change File',
      supportedFormats: 'Supports MP3, WAV, M4A, OGG, FLAC, or MP4',
      songNameLabel: 'Song Name *',
      songNamePlaceholder: 'e.g. Midnight Echoes',
      artistNameLabel: 'Artist Name *',
      artistNamePlaceholder: 'e.g. Brambles',
      folderLabel: 'Local Folder',
      folderPlaceholder: 'e.g. Downloads',
      categoryLabel: 'Category',
      categoryMusic: 'Music',
      categoryVoice: 'Voice Recording',
      categoryVideo: 'Music Video',
      coverLabel: 'Cover Image',
      coverOptional: 'Optional',
      chooseCover: 'Choose Cover',
      removeCover: 'Remove',
      requiredNotice: 'File, Song Name, and Artist Name are required to save.',
      invalidFileError: 'Please choose a valid audio or video file.',
    },
    playlistModal: {
      title: 'New Playlist',
      nameLabel: 'Playlist Name',
      namePlaceholder: 'e.g. Night Mode',
      selectTracksLabel: 'Select Tracks',
      createButton: 'Create',
    },
    nowPlaying: {
      title: 'Now Playing',
      upNext: 'Up Next',
      queueTitle: 'Playback Queue',
      queueEmpty: 'No upcoming tracks in queue.',
      shuffleOn: 'Shuffle on',
      repeatOff: 'Repeat off',
      repeatAll: 'Repeat all',
      repeatOne: 'Repeat one',
      videoMode: 'Video',
      artworkMode: 'Artwork',
    },
    summary: {
      title: '2026 Summary',
      subtitle: 'Your Music Journey · LIKE Music',
      annualCardTitle: 'Annual Music Summary',
      listenedIn2026: 'Time Listened in 2026',
      topArtistLabel: 'Most-Played Artist',
      mostActiveMonthLabel: 'Most-Active Month',
      topTracksTitle: 'Top Tracks',
      topTracksSubtitle: 'Your most-played tracks this year',
      topTracksEmpty: 'Play your uploaded tracks to see your top rankings.',
      listeningActivityTitle: 'Listening Activity',
      listeningActivitySubtitle: 'Monthly listening duration (minutes)',
      monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      monthsFull: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      shareText: (timeStr, topArtist, trackCount) =>
        `LIKE Music 2026 Summary: ${timeStr} total listening · ${trackCount} tracks · Top Artist: ${topArtist}`,
    },
    profile: {
      title: 'Profile',
      defaultName: 'Music Lover',
      defaultHandle: '@musiclover',
      joinedLabel: (monthYear) => `Joined ${monthYear}`,
      totalListeningSuffix: 'Total Listening',
      statSongs: 'Songs',
      statPlaylists: 'Playlists',
      statTime: 'Listening',
      listeningHabits: 'Listening Habits',
      habitsSubtitle: 'Personal playback insights',
      listeningStreak: 'Listening Streak',
      streakSubtitle: 'Consecutive active days',
      personalRecord: (days) => `Personal Record: ${days} ${days === 1 ? 'Day' : 'Days'}`,
      timeDistribution: 'Time Distribution',
      night: 'Night',
      day: 'Day',
      peakWindow: (w) => `Peak: ${w}`,
      noTimeData: 'Waiting for playback data',
      quickStats: 'Quick Stats',
      topArtist: 'Top Artist',
      mostActiveDay: 'Most Active Day',
      longestSession: 'Longest Single Session',
      editProfileTitle: 'Edit Profile',
      displayNameLabel: 'Display Name',
      handleLabel: 'Handle',
      avatarLabel: 'Profile Picture',
      changeAvatar: 'Choose Photo',
      settingsTitle: 'Settings & Storage',
      storageTitle: 'Offline Storage',
      storageUsed: (mb, files) => `${files} files · ${mb} MB local storage`,
      resetAnalytics: 'Reset Listening Stats',
      resetAnalyticsConfirm: 'Listening statistics have been reset.',
      clearAllData: 'Clear All Library Data',
      clearAllConfirm: 'All tracks and stats have been cleared.',
      languageLabel: 'Language',
      weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
  },
  de: {
    appName: 'LIKE Music',
    nav: {
      home: 'Start',
      search: 'Suche',
      library: 'Mediathek',
      summary: 'Rückblick',
      profile: 'Profil',
    },
    greetings: {
      morning: 'Guten Morgen',
      afternoon: 'Guten Tag',
      evening: 'Guten Abend',
      subtitle: 'Musik entdecken',
    },
    common: {
      addFile: '+ Datei hinzufügen',
      shuffle: 'Zufall',
      play: 'Abspielen',
      pause: 'Pause',
      save: 'Speichern',
      cancel: 'Abbrechen',
      close: 'Schließen',
      delete: 'Löschen',
      edit: 'Bearbeiten',
      done: 'Fertig',
      back: 'Zurück',
      share: 'Teilen',
      copied: 'Zusammenfassung kopiert',
      noDataYet: 'Noch keine Daten',
      offlineSaved: 'Offline gespeichert',
      songsCount: (n) => `${n} ${n === 1 ? 'Titel' : 'Titel'}`,
      playsCount: (n) => `${n}× abgespielt`,
      hoursShort: 'Std.',
      minutesShort: 'Min.',
      secondsShort: 'Sek.',
      daysCount: (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`,
      hoursAndMinutes: formatDurationGerman,
    },
    home: {
      recentlyPlayed: 'Zuletzt gehört',
      recentlyPlayedEmpty: 'Zuletzt gespielte Titel erscheinen hier.',
      yourPlaylists: 'Deine Playlists',
      noPlaylistsYet: 'Noch keine Playlists vorhanden',
      createFirstPlaylist: 'Playlist erstellen',
      favoritesPlaylist: 'Favoriten',
      localFolders: 'Lokale Ordner',
      noFoldersYet: 'Lade Audio- oder Videodateien hoch, um Ordner zu sehen.',
      uploadHintTitle: 'Deine Mediathek ist leer',
      uploadHintDesc: 'Füge MP3-, WAV-, M4A- oder MP4-Dateien von deinem Gerät hinzu.',
      notificationsTitle: 'Aktivität & Mitteilungen',
      notificationsEmpty: 'Noch keine Aktivitäten.',
      markAllRead: 'Alle als gelesen markieren',
    },
    search: {
      title: 'Suche',
      placeholder: 'Titel, Künstler oder Ordner suchen...',
      recentSearches: 'Letzte Suchen',
      clearRecent: 'Leeren',
      noRecentSearches: 'Noch keine Suchanfragen.',
      foldersCategories: 'Ordner & Kategorien',
      allSongs: 'Alle Titel',
      artists: 'Künstler',
      musicVideos: 'Musikvideos',
      voiceRecordings: 'Sprachaufnahmen',
      resultsSongs: 'Titel',
      resultsArtists: 'Künstler',
      resultsFolders: 'Ordner',
      noResults: 'Keine passenden Ergebnisse gefunden.',
    },
    library: {
      title: 'Mediathek',
      tabAllSongs: 'Alle Titel',
      tabArtists: 'Künstler',
      tabPlaylists: 'Playlists',
      tabVideos: 'Videos',
      tabRecordings: 'Aufnahmen',
      createPlaylist: '+ Neue Playlist erstellen',
      emptySongsTitle: 'Noch keine Titel',
      emptySongsDesc: 'Tippe auf "+ Datei hinzufügen", um Medien zu importieren.',
      emptyArtistsDesc: 'Künstler deiner hochgeladenen Titel werden hier gruppiert.',
      emptyVideosDesc: 'Noch keine Videos (MP4) hochgeladen.',
      emptyRecordingsDesc: 'Noch keine Sprachaufnahmen hochgeladen.',
      emptyPlaylistsDesc: 'Erstelle eigene Playlists für deine Sammlung.',
      addToPlaylist: 'Zur Playlist hinzufügen',
      playNext: 'Als Nächstes abspielen',
      toggleFavorite: 'Zu Favoriten',
      removeFavorite: 'Aus Favoriten entfernen',
      editTrack: 'Details bearbeiten',
      deleteTrack: 'Titel löschen',
      removeFromPlaylist: 'Aus Playlist entfernen',
      addSongsToPlaylist: 'Titel hinzufügen',
      noSongsAvailable: 'Keine weiteren Titel verfügbar.',
      artistTracksLabel: (n) => `${n} Titel`,
      folderLabel: 'Ordner',
    },
    upload: {
      title: 'Datei hinzufügen',
      subtitle: 'Offline-Audio oder -Video vom Gerät importieren',
      selectFileLabel: 'Mediendatei *',
      selectFileButton: 'Audio oder Video wählen',
      changeFileButton: 'Datei ändern',
      supportedFormats: 'MP3, WAV, M4A, OGG, FLAC oder MP4 unterstützt',
      songNameLabel: 'Titelname *',
      songNamePlaceholder: 'z. B. Mitternachtsruhe',
      artistNameLabel: 'Künstlername *',
      artistNamePlaceholder: 'z. B. Brambles',
      folderLabel: 'Lokaler Ordner',
      folderPlaceholder: 'z. B. Downloads',
      categoryLabel: 'Kategorie',
      categoryMusic: 'Musik',
      categoryVoice: 'Sprachaufnahme',
      categoryVideo: 'Musikvideo',
      coverLabel: 'Cover-Bild',
      coverOptional: 'Optional',
      chooseCover: 'Cover wählen',
      removeCover: 'Entfernen',
      requiredNotice: 'Datei, Titelname und Künstlername sind zum Speichern erforderlich.',
      invalidFileError: 'Bitte wähle eine gültige Audio- oder Videodatei.',
    },
    playlistModal: {
      title: 'Neue Playlist',
      nameLabel: 'Playlist-Name',
      namePlaceholder: 'z. B. Nachtmodus',
      selectTracksLabel: 'Titel auswählen',
      createButton: 'Erstellen',
    },
    nowPlaying: {
      title: 'Aktuelle Wiedergabe',
      upNext: 'Als Nächstes',
      queueTitle: 'Warteschlange',
      queueEmpty: 'Keine weiteren Titel in der Warteschlange.',
      shuffleOn: 'Zufallswiedergabe ein',
      repeatOff: 'Wiederholung aus',
      repeatAll: 'Alle wiederholen',
      repeatOne: 'Titel wiederholen',
      videoMode: 'Video',
      artworkMode: 'Cover',
    },
    summary: {
      title: '2026 Rückblick',
      subtitle: 'Deine Musikreise · LIKE Music',
      annualCardTitle: 'Jahresrückblick Musik',
      listenedIn2026: 'Hörzeit in 2026',
      topArtistLabel: 'Meistgehörter Künstler',
      mostActiveMonthLabel: 'Aktivster Monat',
      topTracksTitle: 'Top-Titel',
      topTracksSubtitle: 'Deine meistgespielten Titel dieses Jahr',
      topTracksEmpty: 'Spiele Titel ab, um deine persönlichen Top-Charts zu sehen.',
      listeningActivityTitle: 'Höraktivität',
      listeningActivitySubtitle: 'Monatliche Hörzeit (Minuten)',
      monthsShort: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
      monthsFull: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      shareText: (timeStr, topArtist, trackCount) =>
        `LIKE Music 2026 Rückblick: ${timeStr} Hörzeit · ${trackCount} Titel · Top-Künstler: ${topArtist}`,
    },
    profile: {
      title: 'Profil',
      defaultName: 'Musikfan',
      defaultHandle: '@musikfan',
      joinedLabel: (monthYear) => `Beigetreten ${monthYear}`,
      totalListeningSuffix: 'Gesamte Hörzeit',
      statSongs: 'Titel',
      statPlaylists: 'Playlists',
      statTime: 'Hörzeit',
      listeningHabits: 'Hörgewohnheiten',
      habitsSubtitle: 'Persönliche Nutzungsdaten',
      listeningStreak: 'Hörserie',
      streakSubtitle: 'Aufeinanderfolgende Tage',
      personalRecord: (days) => `Rekord: ${days} ${days === 1 ? 'Tag' : 'Tage'}`,
      timeDistribution: 'Zeitverteilung',
      night: 'Nacht',
      day: 'Tag',
      peakWindow: (w) => `Spitze: ${w}`,
      noTimeData: 'Warte auf Wiedergabedaten',
      quickStats: 'Schnellstatistik',
      topArtist: 'Top-Künstler',
      mostActiveDay: 'Aktivster Tag',
      longestSession: 'Längste Sitzung',
      editProfileTitle: 'Profil bearbeiten',
      displayNameLabel: 'Anzeigename',
      handleLabel: 'Benutzername',
      avatarLabel: 'Profilbild',
      changeAvatar: 'Foto wählen',
      settingsTitle: 'Einstellungen & Speicher',
      storageTitle: 'Offline-Speicher',
      storageUsed: (mb, files) => `${files} Dateien · ${mb} MB lokaler Speicher`,
      resetAnalytics: 'Hörstatistiken zurücksetzen',
      resetAnalyticsConfirm: 'Die Hörstatistiken wurden zurückgesetzt.',
      clearAllData: 'Alle Mediathek-Daten löschen',
      clearAllConfirm: 'Alle Titel und Statistiken wurden gelöscht.',
      languageLabel: 'Sprache',
      weekdays: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    },
  },
};
