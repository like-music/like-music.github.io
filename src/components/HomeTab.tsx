import { useState } from 'react';
import { Bell, CheckCircle2, ChevronRight, Folder, Heart, ListMusic, Plus, Shuffle, X } from 'lucide-react';
import { AppNotification, Playlist, Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { TrackArtwork } from './TrackArtwork';

interface HomeTabProps {
  tracks: Track[];
  playlists: Playlist[];
  notifications: AppNotification[];
  onOpenUpload: () => void;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onShuffleAll: () => void;
  onOpenPlaylist: (playlistId: string) => void;
  onOpenFavorites: () => void;
  onOpenCreatePlaylist: () => void;
  onOpenFolder: (folderName: string) => void;
  onMarkNotificationsRead: () => void;
  t: TranslationSchema;
}

export function HomeTab({
  tracks,
  playlists,
  notifications,
  onOpenUpload,
  onPlayTrack,
  onShuffleAll,
  onOpenPlaylist,
  onOpenFavorites,
  onOpenCreatePlaylist,
  onOpenFolder,
  onMarkNotificationsRead,
  t,
}: HomeTabProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  const hour = new Date().getHours();
  const greetingText =
    hour < 12 ? t.greetings.morning : hour < 18 ? t.greetings.afternoon : t.greetings.evening;

  const recentlyPlayed = [...tracks]
    .filter((tr) => Boolean(tr.lastPlayedAt))
    .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
    .slice(0, 10);

  const favoriteCount = tracks.filter((tr) => tr.isFavorite).length;

  // Group local folders dynamically from uploaded tracks
  const folderMap = new Map<string, Track[]>();
  for (const track of tracks) {
    const folderName = track.folder || 'Downloads';
    const existing = folderMap.get(folderName) ?? [];
    existing.push(track);
    folderMap.set(folderName, existing);
  }
  const folders = Array.from(folderMap.entries()).map(([name, list]) => ({
    name,
    count: list.length,
  }));

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-7 pb-6">
      {/* Top Header: Logo + Title on left, Notification Bell on right */}
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#141414] shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/image_f5db220a_8a5e5301.jpg`}
              alt="LIKE Music"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#141414]">
            LIKE Music
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowNotifications(true);
            if (unreadCount > 0) onMarkNotificationsRead();
          }}
          aria-label={t.home.notificationsTitle}
          className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6] transition-colors"
        >
          <Bell size={21} strokeWidth={1.9} />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#141414] ring-2 ring-white" />
          )}
        </button>
      </header>

      {/* Greeting + Black "+ Add File" Button */}
      <section className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#141414] leading-tight">
            {greetingText}
          </h1>
          <p className="text-sm text-[#6e6e73] mt-0.5">{t.greetings.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="shrink-0 h-10 px-4 rounded-xl bg-[#141414] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-black active:scale-[0.98] transition-all whitespace-nowrap shadow-xs"
        >
          <span>{t.common.addFile}</span>
        </button>
      </section>

      {/* Empty Library Callout when 0 tracks */}
      {tracks.length === 0 && (
        <section className="rounded-2xl bg-[#F4F4F6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#141414]">
              {t.home.uploadHintTitle}
            </h2>
            <p className="text-xs text-[#6e6e73] leading-relaxed max-w-md">
              {t.home.uploadHintDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="shrink-0 h-10 px-4 rounded-xl bg-[#141414] text-white text-xs font-semibold flex items-center justify-center gap-1.5 self-start sm:self-center"
          >
            <Plus size={15} />
            <span>{t.upload.title}</span>
          </button>
        </section>
      )}

      {/* Recently Played */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#141414]">
          {t.home.recentlyPlayed}
        </h2>

        {recentlyPlayed.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F4F6] px-4 py-6 text-center">
            <p className="text-xs text-[#6e6e73]">{t.home.recentlyPlayedEmpty}</p>
          </div>
        ) : (
          <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {recentlyPlayed.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onPlayTrack(track, recentlyPlayed)}
                className="w-28 sm:w-32 shrink-0 text-left group focus-visible:outline-none"
              >
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden transition-transform duration-150 group-hover:scale-[1.02]">
                  <TrackArtwork track={track} size="lg" className="!w-full !h-full" />
                </div>
                <p className="text-xs font-bold text-[#141414] truncate mt-2">
                  {track.title}
                </p>
                <p className="text-[11px] text-[#6e6e73] truncate">{track.artist}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Your Playlists with black Shuffle button */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#141414]">
            {t.home.yourPlaylists}
          </h2>
          <button
            type="button"
            onClick={onShuffleAll}
            disabled={tracks.length === 0}
            className={`h-8 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              tracks.length > 0
                ? 'bg-[#141414] text-white hover:bg-black active:scale-95'
                : 'bg-[#F4F4F6] text-[#8e8e93] cursor-not-allowed'
            }`}
          >
            <Shuffle size={12} strokeWidth={2.2} />
            <span>{t.common.shuffle}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Smart Favorites Card (reflects real favorite count) */}
          <button
            type="button"
            onClick={onOpenFavorites}
            className="rounded-2xl bg-[#F4F4F6] p-3.5 text-left hover:bg-black/[0.06] transition-colors flex flex-col justify-between min-h-[82px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#141414] truncate">
                {t.home.favoritesPlaylist}
              </span>
              <Heart size={15} className="text-[#141414] shrink-0" />
            </div>
            <p className="text-xs text-[#6e6e73] tabular-nums mt-2">
              {t.common.songsCount(favoriteCount)}
            </p>
          </button>

          {/* User-created playlists */}
          {playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => onOpenPlaylist(pl.id)}
              className="rounded-2xl bg-[#F4F4F6] p-3.5 text-left hover:bg-black/[0.06] transition-colors flex flex-col justify-between min-h-[82px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#141414] truncate">{pl.name}</span>
                <ListMusic size={15} className="text-[#6e6e73] shrink-0" />
              </div>
              <p className="text-xs text-[#6e6e73] tabular-nums mt-2">
                {t.common.songsCount(pl.trackIds.length)}
              </p>
            </button>
          ))}

          {/* Quick "+ Create Playlist" card */}
          <button
            type="button"
            onClick={onOpenCreatePlaylist}
            className="rounded-2xl border border-dashed border-black/15 p-3.5 text-left hover:bg-[#F4F4F6] transition-colors flex flex-col justify-between min-h-[82px]"
          >
            <span className="text-xs font-semibold text-[#141414]">
              {t.home.createFirstPlaylist}
            </span>
            <Plus size={16} className="text-[#6e6e73] mt-2" />
          </button>
        </div>
      </section>

      {/* Local Folders */}
      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-[#141414]">
          {t.home.localFolders}
        </h2>

        {folders.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F4F6] px-4 py-5 text-center">
            <p className="text-xs text-[#6e6e73]">{t.home.noFoldersYet}</p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] rounded-2xl bg-[#F4F4F6]/60 px-3">
            {folders.map((folder) => (
              <button
                key={folder.name}
                type="button"
                onClick={() => onOpenFolder(folder.name)}
                className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:opacity-75 transition-opacity"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#141414] shrink-0 border border-black/[0.05]">
                    <Folder size={18} strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#141414] truncate">{folder.name}</p>
                    <p className="text-xs text-[#6e6e73] tabular-nums">
                      {t.common.songsCount(folder.count)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[#6e6e73]">
                  <CheckCircle2 size={16} strokeWidth={1.8} />
                  <ChevronRight size={16} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Real Notifications / Activity Sheet */}
      {showNotifications && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#141414]">
                {t.home.notificationsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                aria-label={t.common.close}
                className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-[#6e6e73] py-8 text-center">
                {t.home.notificationsEmpty}
              </p>
            ) : (
              <div className="space-y-2.5 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="rounded-2xl bg-[#F4F4F6] p-3.5">
                    <p className="text-xs font-bold text-[#141414]">{n.title}</p>
                    <p className="text-[11px] text-[#6e6e73] mt-0.5">{n.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
