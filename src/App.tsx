import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppNotification,
  Language,
  LibraryFilter,
  ListeningLog,
  MediaType,
  Playlist,
  RepeatMode,
  TabId,
  Track,
  TrackCategory,
  UserProfile,
} from './types/music';
import { translations } from './i18n/translations';
import {
  clearAllAppData,
  clearListeningLogsStore,
  deletePlaylistRecord,
  deleteTrackRecord,
  getInitialAppState,
  getMediaBlob,
  getSavedLanguage,
  saveLanguage,
  saveListeningLog,
  saveMediaBlob,
  savePlaylist,
  saveTrack,
  setMetaValue,
} from './utils/db';
import { calculateAnalytics } from './utils/analytics';
import { SplashScreen } from './components/SplashScreen';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { HomeTab } from './components/HomeTab';
import { SearchTab } from './components/SearchTab';
import { LibraryTab } from './components/LibraryTab';
import { SummaryTab } from './components/SummaryTab';
import { ProfileTab } from './components/ProfileTab';
import { UploadModal, EditTrackModal } from './components/UploadModal';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { NowPlayingModal } from './components/NowPlayingModal';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const [language, setLanguage] = useState<Language>(() => getSavedLanguage());
  const t = translations[language];

  // Core persisted app data (100% real, starts empty)
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [logs, setLogs] = useState<ListeningLog[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    displayName: translations[language].profile.defaultName,
    handle: translations[language].profile.defaultHandle,
    joinedAt: Date.now(),
  });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Navigation & drilldown state
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>('songs');
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [showFavoritesView, setShowFavoritesView] = useState(false);

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreatePlaylistModal, setShowCreatePlaylistModal] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const [showNowPlaying, setShowNowPlaying] = useState(false);

  // Playback state
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [liveLevel, setLiveLevel] = useState(0);

  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string>(makeId('sess'));
  const pendingSecondsRef = useRef<number>(0);
  const currentTrackRef = useRef<Track | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Load initial state from IndexedDB with timeout fallback so UI always renders
  useEffect(() => {
    let active = true;
    const fallbackTimer = setTimeout(() => {
      if (active) setIsLoaded(true);
    }, 1500);

    getInitialAppState()
      .then((state) => {
        if (!active) return;
        clearTimeout(fallbackTimer);
        setTracks(state.tracks);
        setPlaylists(state.playlists);
        setLogs(state.logs);
        setProfile(state.profile);
        setRecentSearches(state.recentSearches);
        setNotifications(state.notifications);
        setIsLoaded(true);
      })
      .catch(() => {
        clearTimeout(fallbackTimer);
        if (active) setIsLoaded(true);
      });

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  const currentTrack = useMemo(
    () => tracks.find((tr) => tr.id === currentTrackId) ?? null,
    [tracks, currentTrackId]
  );

  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  // Real-time analytics derived strictly from tracks and logs
  const analytics = useMemo(() => calculateAnalytics(tracks, logs), [tracks, logs]);

  const handleChangeLanguage = (lang: Language) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  // Flush accumulated listening seconds to IndexedDB + state
  const flushListeningSeconds = useCallback(async () => {
    const secs = pendingSecondsRef.current;
    const activeTrack = currentTrackRef.current;
    if (secs <= 0 || !activeTrack) return;

    pendingSecondsRef.current = 0;
    const newLog: ListeningLog = {
      id: makeId('log'),
      trackId: activeTrack.id,
      artist: activeTrack.artist,
      timestamp: Date.now(),
      seconds: secs,
      sessionId: sessionIdRef.current,
    };

    setLogs((prev) => [...prev, newLog]);
    await saveListeningLog(newLog);
  }, []);

  // Track real playback seconds every 1s while playing
  useEffect(() => {
    if (!isPlaying || !currentTrackId) return;

    const timer = setInterval(() => {
      const el = mediaRef.current;
      if (!el || el.paused || el.ended) return;

      pendingSecondsRef.current += 1;
      if (pendingSecondsRef.current >= 5) {
        void flushListeningSeconds();
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      void flushListeningSeconds();
    };
  }, [isPlaying, currentTrackId, flushListeningSeconds]);

  // Live audio frequency level sampler for waveform pulsing when playing
  useEffect(() => {
    if (!isPlaying) {
      setLiveLevel(0);
      return;
    }

    let rafId = 0;
    const dataArray = new Uint8Array(32);

    const tick = () => {
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / (dataArray.length * 255);
        setLiveLevel(avg);
      } else {
        setLiveLevel(0.25 + 0.15 * Math.sin(Date.now() / 180));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const ensureAudioAnalyser = useCallback(() => {
    const el = mediaRef.current;
    if (!el) return;

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
      return;
    }
    if (analyserRef.current) return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(el);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
    } catch {
      // If browser rejects MediaElementSource, playback continues normally
    }
  }, []);

  // Load and play a specific track from IndexedDB Blob
  const playTrack = useCallback(
    async (track: Track, customQueue?: Track[]) => {
      await flushListeningSeconds();

      if (customQueue && customQueue.length > 0) {
        setQueue(customQueue);
      } else if (queue.length === 0 || !queue.some((q) => q.id === track.id)) {
        setQueue(tracks.length > 0 ? tracks : [track]);
      }

      const blob = await getMediaBlob(track.id);
      if (!blob || !mediaRef.current) return;

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      const el = mediaRef.current;
      el.src = url;
      el.currentTime = 0;
      setCurrentTime(0);
      setDuration(track.duration);
      setCurrentTrackId(track.id);

      // Update track playCount and lastPlayedAt
      const updatedTrack: Track = {
        ...track,
        playCount: track.playCount + 1,
        lastPlayedAt: Date.now(),
      };
      setTracks((prev) => prev.map((item) => (item.id === track.id ? updatedTrack : item)));
      void saveTrack(updatedTrack);

      ensureAudioAnalyser();
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    },
    [ensureAudioAnalyser, flushListeningSeconds, queue, tracks]
  );

  const handleTogglePlay = useCallback(async () => {
    const el = mediaRef.current;
    if (!el || !currentTrack) return;

    if (el.paused) {
      ensureAudioAnalyser();
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
      void flushListeningSeconds();
    }
  }, [currentTrack, ensureAudioAnalyser, flushListeningSeconds]);

  const handleNext = useCallback(() => {
    if (queue.length === 0 || !currentTrackId) return;

    if (repeatMode === 'one') {
      const current = queue.find((q) => q.id === currentTrackId);
      if (current && mediaRef.current) {
        mediaRef.current.currentTime = 0;
        void mediaRef.current.play().catch(() => {});
        const updated = { ...current, playCount: current.playCount + 1, lastPlayedAt: Date.now() };
        setTracks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        void saveTrack(updated);
      }
      return;
    }

    const idx = queue.findIndex((q) => q.id === currentTrackId);
    let nextTrack: Track | undefined;

    if (shuffleEnabled && queue.length > 1) {
      const candidates = queue.filter((q) => q.id !== currentTrackId);
      nextTrack = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (idx >= 0 && idx + 1 < queue.length) {
      nextTrack = queue[idx + 1];
    } else if (repeatMode === 'all' && queue.length > 0) {
      nextTrack = queue[0];
    }

    if (nextTrack) {
      void playTrack(nextTrack, queue);
    } else {
      setIsPlaying(false);
      void flushListeningSeconds();
    }
  }, [currentTrackId, flushListeningSeconds, playTrack, queue, repeatMode, shuffleEnabled]);

  const handlePrev = useCallback(() => {
    if (!mediaRef.current || !currentTrackId || queue.length === 0) return;

    if (mediaRef.current.currentTime > 3) {
      mediaRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const idx = queue.findIndex((q) => q.id === currentTrackId);
    const prevIdx = idx > 0 ? idx - 1 : queue.length - 1;
    const prevTrack = queue[prevIdx];
    if (prevTrack) {
      void playTrack(prevTrack, queue);
    }
  }, [currentTrackId, playTrack, queue]);

  const handleSeek = (seconds: number) => {
    const el = mediaRef.current;
    if (!el) return;
    el.currentTime = seconds;
    setCurrentTime(seconds);
  };

  // Wire HTMLMediaElement events
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const onTimeUpdate = () => setCurrentTime(el.currentTime || 0);
    const onLoadedMetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    };
    const onEnded = () => {
      handleNext();
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('loadedmetadata', onLoadedMetadata);
    el.addEventListener('ended', onEnded);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);

    return () => {
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('loadedmetadata', onLoadedMetadata);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
    };
  }, [handleNext]);

  // Save newly uploaded audio/video file
  const handleSaveNewTrack = async (payload: {
    file: File;
    title: string;
    artist: string;
    folder: string;
    category: TrackCategory;
    mediaType: MediaType;
    duration: number;
    waveformPeaks: number[];
    coverDataUrl?: string;
  }) => {
    const id = makeId('trk');
    const newTrack: Track = {
      id,
      title: payload.title,
      artist: payload.artist,
      duration: payload.duration,
      mediaType: payload.mediaType,
      category: payload.category,
      folder: payload.folder,
      fileName: payload.file.name,
      fileSize: payload.file.size,
      mimeType: payload.file.type || 'audio/mpeg',
      coverDataUrl: payload.coverDataUrl,
      waveformPeaks: payload.waveformPeaks,
      isFavorite: false,
      playCount: 0,
      addedAt: Date.now(),
    };

    await saveMediaBlob(id, payload.file);
    await saveTrack(newTrack);

    const updatedTracks = [newTrack, ...tracks];
    setTracks(updatedTracks);

    const notif: AppNotification = {
      id: makeId('ntf'),
      title: `${newTrack.title} — ${newTrack.artist}`,
      detail: t.common.offlineSaved,
      timestamp: Date.now(),
      read: false,
    };
    const nextNotifs = [notif, ...notifications].slice(0, 20);
    setNotifications(nextNotifs);
    await setMetaValue('notifications', nextNotifs);

    // Load immediately into player if nothing is currently loaded
    if (!currentTrackId) {
      await playTrack(newTrack, updatedTracks);
    }
  };

  const handleToggleFavorite = (trackId: string) => {
    setTracks((prev) =>
      prev.map((tr) => {
        if (tr.id !== trackId) return tr;
        const updated = { ...tr, isFavorite: !tr.isFavorite };
        void saveTrack(updated);
        return updated;
      })
    );
  };

  const handleDeleteTrack = async (trackId: string) => {
    if (currentTrackId === trackId && mediaRef.current) {
      mediaRef.current.pause();
      mediaRef.current.removeAttribute('src');
      mediaRef.current.load();
      setCurrentTrackId(null);
      setIsPlaying(false);
    }

    await deleteTrackRecord(trackId);
    setTracks((prev) => prev.filter((tr) => tr.id !== trackId));
    setQueue((prev) => prev.filter((tr) => tr.id !== trackId));

    // Clean trackId from any playlists
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (!pl.trackIds.includes(trackId)) return pl;
        const updated = { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) };
        void savePlaylist(updated);
        return updated;
      })
    );
  };

  const handleSaveTrackEdit = (
    trackId: string,
    updates: { title: string; artist: string; folder: string }
  ) => {
    setTracks((prev) =>
      prev.map((tr) => {
        if (tr.id !== trackId) return tr;
        const updated = { ...tr, ...updates };
        void saveTrack(updated);
        return updated;
      })
    );
  };

  const handlePlayList = (list: Track[], shuffle: boolean) => {
    if (list.length === 0) return;
    if (shuffle) {
      const shuffled = [...list].sort(() => Math.random() - 0.5);
      setShuffleEnabled(true);
      void playTrack(shuffled[0], shuffled);
    } else {
      setShuffleEnabled(false);
      void playTrack(list[0], list);
    }
  };

  const handlePlayNext = (track: Track) => {
    setQueue((prev) => {
      const filtered = prev.filter((q) => q.id !== track.id);
      if (!currentTrackId) return [track, ...filtered];
      const idx = filtered.findIndex((q) => q.id === currentTrackId);
      if (idx === -1) return [track, ...filtered];
      const next = [...filtered];
      next.splice(idx + 1, 0, track);
      return next;
    });
  };

  const handleCreatePlaylist = (name: string, trackIds: string[]) => {
    const pl: Playlist = {
      id: makeId('pl'),
      name,
      trackIds,
      createdAt: Date.now(),
    };
    setPlaylists((prev) => [pl, ...prev]);
    void savePlaylist(pl);
  };

  const handleAddTrackToPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId || pl.trackIds.includes(trackId)) return pl;
        const updated = { ...pl, trackIds: [...pl.trackIds, trackId] };
        void savePlaylist(updated);
        return updated;
      })
    );
  };

  const handleRemoveTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const updated = { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) };
        void savePlaylist(updated);
        return updated;
      })
    );
  };

  const handleDeletePlaylist = (playlistId: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
    void deletePlaylistRecord(playlistId);
  };

  const handleAddRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        8
      );
      void setMetaValue('recentSearches', next);
      return next;
    });
  };

  const handleRemoveRecentSearch = (term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      void setMetaValue('recentSearches', next);
      return next;
    });
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
    void setMetaValue('recentSearches', []);
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    void setMetaValue('userProfile', nextProfile);
  };

  const handleResetAnalytics = async () => {
    pendingSecondsRef.current = 0;
    await clearListeningLogsStore();
    setLogs([]);
    const resetTracks = tracks.map((tr) => {
      const updated = { ...tr, playCount: 0, lastPlayedAt: undefined };
      void saveTrack(updated);
      return updated;
    });
    setTracks(resetTracks);
  };

  const handleClearAllData = async () => {
    if (mediaRef.current) {
      mediaRef.current.pause();
      mediaRef.current.removeAttribute('src');
      mediaRef.current.load();
    }
    pendingSecondsRef.current = 0;
    await clearAllAppData();
    setTracks([]);
    setPlaylists([]);
    setLogs([]);
    setQueue([]);
    setCurrentTrackId(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setNotifications([]);
    await setMetaValue('notifications', []);
  };

  const resetDrilldowns = () => {
    setSelectedArtist(null);
    setSelectedPlaylistId(null);
    setSelectedFolder(null);
    setShowFavoritesView(false);
  };

  const handleSelectTab = (tab: TabId) => {
    resetDrilldowns();
    setActiveTab(tab);
  };

  const existingFolders = useMemo(
    () => Array.from(new Set(tracks.map((tr) => tr.folder).filter(Boolean))),
    [tracks]
  );

  const effectiveDuration = duration > 0 ? duration : currentTrack?.duration ?? 0;
  const progressPercent =
    effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0;

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      {/* Always-mounted media element for uninterrupted audio & video playback */}
      <video
        ref={mediaRef}
        playsInline
        className="fixed -left-[9999px] top-0 w-px h-px opacity-0 pointer-events-none"
      />

      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      <main
        className={`max-w-5xl mx-auto px-4 sm:px-8 pt-3 sm:pt-6 ${
          currentTrack ? 'pb-40' : 'pb-24'
        }`}
      >
        {!isLoaded ? null : activeTab === 'home' ? (
          <HomeTab
            tracks={tracks}
            playlists={playlists}
            notifications={notifications}
            onOpenUpload={() => setShowUploadModal(true)}
            onPlayTrack={(track, list) => void playTrack(track, list)}
            onShuffleAll={() => handlePlayList(tracks, true)}
            onOpenPlaylist={(playlistId) => {
              resetDrilldowns();
              setLibraryFilter('playlists');
              setSelectedPlaylistId(playlistId);
              setActiveTab('library');
            }}
            onOpenFavorites={() => {
              resetDrilldowns();
              setShowFavoritesView(true);
              setActiveTab('library');
            }}
            onOpenCreatePlaylist={() => setShowCreatePlaylistModal(true)}
            onOpenFolder={(folderName) => {
              resetDrilldowns();
              setSelectedFolder(folderName);
              setActiveTab('library');
            }}
            onMarkNotificationsRead={() => {
              const readNotifs = notifications.map((n) => ({ ...n, read: true }));
              setNotifications(readNotifs);
              void setMetaValue('notifications', readNotifs);
            }}
            t={t}
          />
        ) : activeTab === 'search' ? (
          <SearchTab
            tracks={tracks}
            recentSearches={recentSearches}
            onAddRecentSearch={handleAddRecentSearch}
            onRemoveRecentSearch={handleRemoveRecentSearch}
            onClearRecentSearches={handleClearRecentSearches}
            onPlayTrack={(track, list) => void playTrack(track, list)}
            onNavigateLibraryFilter={(filter) => {
              resetDrilldowns();
              setLibraryFilter(filter);
              setActiveTab('library');
            }}
            onOpenArtist={(artistName) => {
              resetDrilldowns();
              setLibraryFilter('artists');
              setSelectedArtist(artistName);
              setActiveTab('library');
            }}
            onOpenFolder={(folderName) => {
              resetDrilldowns();
              setSelectedFolder(folderName);
              setActiveTab('library');
            }}
            t={t}
          />
        ) : activeTab === 'library' ? (
          <LibraryTab
            tracks={tracks}
            playlists={playlists}
            activeFilter={libraryFilter}
            selectedArtist={selectedArtist}
            selectedPlaylistId={selectedPlaylistId}
            selectedFolder={selectedFolder}
            showFavoritesView={showFavoritesView}
            currentTrackId={currentTrackId}
            isPlaying={isPlaying}
            onChangeFilter={(filter) => {
              resetDrilldowns();
              setLibraryFilter(filter);
            }}
            onSelectArtist={setSelectedArtist}
            onSelectPlaylist={setSelectedPlaylistId}
            onSelectFolder={setSelectedFolder}
            onExitFavoritesView={() => setShowFavoritesView(false)}
            onPlayTrack={(track, list) => void playTrack(track, list)}
            onPlayList={handlePlayList}
            onPlayNext={handlePlayNext}
            onToggleFavorite={handleToggleFavorite}
            onDeleteTrack={(id) => void handleDeleteTrack(id)}
            onEditTrack={(track) => setEditingTrack(track)}
            onOpenCreatePlaylist={() => setShowCreatePlaylistModal(true)}
            onAddTrackToPlaylist={handleAddTrackToPlaylist}
            onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onOpenUpload={() => setShowUploadModal(true)}
            t={t}
          />
        ) : activeTab === 'summary' ? (
          <SummaryTab
            tracks={tracks}
            analytics={analytics}
            onPlayTrack={(track, list) => void playTrack(track, list)}
            t={t}
          />
        ) : (
          <ProfileTab
            language={language}
            onChangeLanguage={handleChangeLanguage}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            tracks={tracks}
            playlists={playlists}
            analytics={analytics}
            onResetAnalytics={handleResetAnalytics}
            onClearAllData={handleClearAllData}
            t={t}
          />
        )}
      </main>

      {/* Floating Matte Black Mini-Player directly above BottomNav */}
      {currentTrack && (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          progressPercent={progressPercent}
          onTogglePlay={() => void handleTogglePlay()}
          onToggleFavorite={handleToggleFavorite}
          onOpenNowPlaying={() => setShowNowPlaying(true)}
          t={t}
        />
      )}

      {/* 5-Tab Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} t={t} />

      {/* Mandatory "+ Add File" Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSaveTrack={handleSaveNewTrack}
        t={t}
        existingFolders={existingFolders}
      />

      {/* Edit Track Details Modal */}
      <EditTrackModal
        key={editingTrack?.id ?? 'none'}
        track={editingTrack}
        onClose={() => setEditingTrack(null)}
        onSaveEdit={handleSaveTrackEdit}
        t={t}
      />

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={showCreatePlaylistModal}
        tracks={tracks}
        onClose={() => setShowCreatePlaylistModal(false)}
        onCreate={handleCreatePlaylist}
        t={t}
      />

      {/* Full-Screen Now Playing Modal */}
      <NowPlayingModal
        isOpen={showNowPlaying}
        track={currentTrack}
        queue={queue}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={effectiveDuration}
        shuffleEnabled={shuffleEnabled}
        repeatMode={repeatMode}
        liveLevel={liveLevel}
        videoElement={mediaRef.current}
        onClose={() => setShowNowPlaying(false)}
        onTogglePlay={() => void handleTogglePlay()}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={handleSeek}
        onToggleShuffle={() => setShuffleEnabled((s) => !s)}
        onCycleRepeat={() =>
          setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'))
        }
        onToggleFavorite={handleToggleFavorite}
        onSelectFromQueue={(track) => void playTrack(track, queue)}
        t={t}
      />
    </div>
  );
}
