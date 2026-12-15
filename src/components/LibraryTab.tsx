import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  ListPlus,
  MoreHorizontal,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Edit3,
  ListEnd,
  X,
} from 'lucide-react';
import { LibraryFilter, Playlist, Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { formatTimeMMSS } from '../utils/waveform';

interface LibraryTabProps {
  tracks: Track[];
  playlists: Playlist[];
  activeFilter: LibraryFilter;
  selectedArtist: string | null;
  selectedPlaylistId: string | null;
  selectedFolder: string | null;
  showFavoritesView: boolean;
  currentTrackId: string | null;
  isPlaying: boolean;
  onChangeFilter: (filter: LibraryFilter) => void;
  onSelectArtist: (artist: string | null) => void;
  onSelectPlaylist: (playlistId: string | null) => void;
  onSelectFolder: (folder: string | null) => void;
  onExitFavoritesView: () => void;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onPlayList: (list: Track[], shuffle: boolean) => void;
  onPlayNext: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onDeleteTrack: (trackId: string) => void;
  onEditTrack: (track: Track) => void;
  onOpenCreatePlaylist: () => void;
  onAddTrackToPlaylist: (playlistId: string, trackId: string) => void;
  onRemoveTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onOpenUpload: () => void;
  t: TranslationSchema;
}

export function LibraryTab({
  tracks,
  playlists,
  activeFilter,
  selectedArtist,
  selectedPlaylistId,
  selectedFolder,
  showFavoritesView,
  currentTrackId,
  isPlaying,
  onChangeFilter,
  onSelectArtist,
  onSelectPlaylist,
  onSelectFolder,
  onExitFavoritesView,
  onPlayTrack,
  onPlayList,
  onPlayNext,
  onToggleFavorite,
  onDeleteTrack,
  onEditTrack,
  onOpenCreatePlaylist,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  onDeletePlaylist,
  onOpenUpload,
  t,
}: LibraryTabProps) {
  const [menuTrack, setMenuTrack] = useState<Track | null>(null);
  const [pickerPlaylistTrack, setPickerPlaylistTrack] = useState<Track | null>(null);
  const [addSongsModalPlaylist, setAddSongsModalPlaylist] = useState<Playlist | null>(null);

  const groupedArtists = useMemo(() => {
    const map = new Map<string, Track[]>();
    for (const track of tracks) {
      const list = map.get(track.artist) ?? [];
      list.push(track);
      map.set(track.artist, list);
    }
    return Array.from(map.entries())
      .map(([name, list]) => ({ name, tracks: list }))
      .sort((a, b) => b.tracks.length - a.tracks.length || a.name.localeCompare(b.name));
  }, [tracks]);

  const videoTracks = useMemo(
    () => tracks.filter((tr) => tr.mediaType === 'video' || tr.category === 'video'),
    [tracks]
  );

  const recordingTracks = useMemo(
    () => tracks.filter((tr) => tr.category === 'voice'),
    [tracks]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) ?? null,
    [playlists, selectedPlaylistId]
  );

  const renderTrackRow = (
    track: Track,
    index: number,
    listContext: Track[],
    playlistRemoveId?: string
  ) => {
    const isCurrent = currentTrackId === track.id;
    const idxStr = `${String(index + 1).padStart(2, '0')}.`;

    return (
      <div
        key={track.id}
        className={`group flex items-center justify-between gap-3 py-3.5 px-2 rounded-xl transition-colors ${
          isCurrent ? 'bg-[#F4F4F6]' : 'hover:bg-[#F4F4F6]/60'
        }`}
      >
        <button
          type="button"
          onClick={() => onPlayTrack(track, listContext)}
          className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
        >
          <span
            className={`font-mono text-xs tabular-nums w-6 shrink-0 ${
              isCurrent ? 'font-bold text-[#141414]' : 'text-[#8e8e93]'
            }`}
          >
            {isCurrent && isPlaying ? '▶' : idxStr}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#141414] truncate">{track.title}</p>
            <p className="text-xs text-[#6e6e73] truncate tabular-nums mt-0.5">
              {track.artist} · {formatTimeMMSS(track.duration)}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <span
            title={t.common.offlineSaved}
            className="w-8 h-8 flex items-center justify-center text-[#8e8e93]"
          >
            <CheckCircle2 size={16} strokeWidth={1.8} />
          </span>

          {playlistRemoveId ? (
            <button
              type="button"
              onClick={() => onRemoveTrackFromPlaylist(playlistRemoveId, track.id)}
              aria-label={t.library.removeFromPlaylist}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6e6e73] hover:text-[#141414] hover:bg-black/5"
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMenuTrack(track)}
              aria-label={t.library.editTrack}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6e6e73] hover:text-[#141414] hover:bg-black/5"
            >
              <MoreHorizontal size={18} />
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderActionButtons = (list: Track[]) => (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => onPlayList(list, true)}
        disabled={list.length === 0}
        className={`h-11 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
          list.length > 0
            ? 'bg-[#141414] text-white hover:bg-black active:scale-[0.98]'
            : 'bg-[#F4F4F6] text-[#8e8e93] cursor-not-allowed'
        }`}
      >
        <Shuffle size={15} strokeWidth={2.1} />
        <span>{t.common.shuffle}</span>
      </button>

      <button
        type="button"
        onClick={() => onPlayList(list, false)}
        disabled={list.length === 0}
        className={`h-11 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
          list.length > 0
            ? 'bg-[#F4F4F6] text-[#141414] hover:bg-black/10 active:scale-[0.98]'
            : 'bg-[#F4F4F6] text-[#8e8e93] cursor-not-allowed opacity-60'
        }`}
      >
        <Play size={15} fill="currentColor" />
        <span>{t.common.play}</span>
      </button>
    </div>
  );

  // Drilldown 1: Artist Detail Page
  if (selectedArtist) {
    const artistTracks = tracks.filter((tr) => tr.artist === selectedArtist);
    return (
      <div className="space-y-5 pb-6">
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => onSelectArtist(null)}
            aria-label={t.common.back}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ChevronLeft size={22} />
          </button>
        </div>

        <div>
          <h1 className="font-display text-[30px] font-extrabold tracking-tight text-[#141414]">
            {selectedArtist}
          </h1>
          <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
            {t.library.artistTracksLabel(artistTracks.length)}
          </p>
        </div>

        {renderActionButtons(artistTracks)}

        <div className="divide-y divide-black/[0.06]">
          {artistTracks.map((tr, i) => renderTrackRow(tr, i, artistTracks))}
        </div>
      </div>
    );
  }

  // Drilldown 2: Playlist Detail Page
  if (activePlaylist) {
    const playlistTracks = activePlaylist.trackIds
      .map((id) => tracks.find((tr) => tr.id === id))
      .filter((tr): tr is Track => Boolean(tr));

    return (
      <div className="space-y-5 pb-6">
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => onSelectPlaylist(null)}
            aria-label={t.common.back}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={() => {
              onDeletePlaylist(activePlaylist.id);
              onSelectPlaylist(null);
            }}
            aria-label={t.common.delete}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6e6e73] hover:text-red-600 hover:bg-[#F4F4F6]"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[30px] font-extrabold tracking-tight text-[#141414]">
              {activePlaylist.name}
            </h1>
            <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
              {t.common.songsCount(playlistTracks.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddSongsModalPlaylist(activePlaylist)}
            className="h-9 px-3.5 rounded-xl bg-[#F4F4F6] text-xs font-semibold text-[#141414] hover:bg-black/10 flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{t.library.addSongsToPlaylist}</span>
          </button>
        </div>

        {renderActionButtons(playlistTracks)}

        {playlistTracks.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center">
            <p className="text-xs text-[#6e6e73]">{t.library.emptySongsTitle}</p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {playlistTracks.map((tr, i) =>
              renderTrackRow(tr, i, playlistTracks, activePlaylist.id)
            )}
          </div>
        )}

        {/* Add Songs to Playlist Modal */}
        {addSongsModalPlaylist && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 max-h-[82vh] flex flex-col shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-[#141414]">
                  {t.library.addSongsToPlaylist}
                </h3>
                <button
                  type="button"
                  onClick={() => setAddSongsModalPlaylist(null)}
                  className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-2 overflow-y-auto">
                {tracks.length === 0 ? (
                  <p className="text-xs text-[#6e6e73] text-center py-6">
                    {t.library.noSongsAvailable}
                  </p>
                ) : (
                  tracks.map((tr) => {
                    const currentPl = playlists.find((p) => p.id === addSongsModalPlaylist.id);
                    const inList = currentPl?.trackIds.includes(tr.id) ?? false;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() =>
                          inList
                            ? onRemoveTrackFromPlaylist(addSongsModalPlaylist.id, tr.id)
                            : onAddTrackToPlaylist(addSongsModalPlaylist.id, tr.id)
                        }
                        className={`w-full p-3 rounded-xl flex items-center justify-between text-left ${
                          inList ? 'bg-[#141414] text-white' : 'bg-[#F4F4F6] text-[#141414]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{tr.title}</p>
                          <p className={`text-[11px] truncate ${inList ? 'text-white/65' : 'text-[#6e6e73]'}`}>
                            {tr.artist}
                          </p>
                        </div>
                        {inList ? <Check size={16} /> : <Plus size={16} />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Drilldown 3: Favorites Smart Playlist View
  if (showFavoritesView) {
    const favTracks = tracks.filter((tr) => tr.isFavorite);
    return (
      <div className="space-y-5 pb-6">
        <div className="pt-1">
          <button
            type="button"
            onClick={onExitFavoritesView}
            aria-label={t.common.back}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ChevronLeft size={22} />
          </button>
        </div>
        <div>
          <h1 className="font-display text-[30px] font-extrabold tracking-tight text-[#141414]">
            {t.home.favoritesPlaylist}
          </h1>
          <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
            {t.common.songsCount(favTracks.length)}
          </p>
        </div>
        {renderActionButtons(favTracks)}
        {favTracks.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center">
            <p className="text-xs text-[#6e6e73]">{t.library.emptySongsTitle}</p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {favTracks.map((tr, i) => renderTrackRow(tr, i, favTracks))}
          </div>
        )}
      </div>
    );
  }

  // Drilldown 4: Local Folder View
  if (selectedFolder) {
    const folderTracks = tracks.filter((tr) => (tr.folder || 'Downloads') === selectedFolder);
    return (
      <div className="space-y-5 pb-6">
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            aria-label={t.common.back}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ChevronLeft size={22} />
          </button>
        </div>
        <div>
          <p className="text-xs font-medium text-[#6e6e73]">{t.library.folderLabel}</p>
          <h1 className="font-display text-[30px] font-extrabold tracking-tight text-[#141414]">
            {selectedFolder}
          </h1>
          <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
            {t.common.songsCount(folderTracks.length)}
          </p>
        </div>
        {renderActionButtons(folderTracks)}
        <div className="divide-y divide-black/[0.06]">
          {folderTracks.map((tr, i) => renderTrackRow(tr, i, folderTracks))}
        </div>
      </div>
    );
  }

  const tabs: { id: LibraryFilter; label: string }[] = [
    { id: 'songs', label: t.library.tabAllSongs },
    { id: 'artists', label: t.library.tabArtists },
    { id: 'playlists', label: t.library.tabPlaylists },
    { id: 'videos', label: t.library.tabVideos },
    ...(recordingTracks.length > 0 || activeFilter === 'recordings'
      ? [{ id: 'recordings' as LibraryFilter, label: t.library.tabRecordings }]
      : []),
  ];

  const activeTracksList =
    activeFilter === 'videos'
      ? videoTracks
      : activeFilter === 'recordings'
      ? recordingTracks
      : tracks;

  return (
    <div className="space-y-5 pb-6">
      {/* Large Bold Library Title */}
      <header className="pt-1">
        <h1 className="font-display text-[32px] font-extrabold tracking-tight text-[#141414]">
          {t.library.title}
        </h1>
      </header>

      {/* Horizontal Filter Tabs */}
      <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-black/[0.07]">
        {tabs.map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeFilter(tab.id)}
              className={`pb-2.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-[#141414] font-bold text-[#141414]'
                  : 'border-transparent font-medium text-[#8e8e93] hover:text-[#141414]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeFilter === 'playlists' ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={onOpenCreatePlaylist}
            className="w-full h-12 rounded-2xl border border-dashed border-black/25 text-sm font-semibold text-[#141414] hover:bg-[#F4F4F6] transition-colors flex items-center justify-center"
          >
            {t.library.createPlaylist}
          </button>

          {playlists.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center">
              <p className="text-xs text-[#6e6e73]">{t.library.emptyPlaylistsDesc}</p>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {playlists.map((pl, index) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onSelectPlaylist(pl.id)}
                  className="w-full py-3.5 px-2 flex items-center justify-between gap-3 text-left hover:bg-[#F4F4F6]/60 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-xs text-[#8e8e93] tabular-nums w-6 shrink-0">
                      {`${String(index + 1).padStart(2, '0')}.`}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#141414] truncate">{pl.name}</p>
                      <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
                        {t.common.songsCount(pl.trackIds.length)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={17} className="text-[#8e8e93] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : activeFilter === 'artists' ? (
        <div className="space-y-4">
          {renderActionButtons(tracks)}

          {groupedArtists.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center">
              <p className="text-xs text-[#6e6e73]">{t.library.emptyArtistsDesc}</p>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {groupedArtists.map((artist, index) => (
                <button
                  key={artist.name}
                  type="button"
                  onClick={() => onSelectArtist(artist.name)}
                  className="w-full py-3.5 px-2 flex items-center justify-between gap-3 text-left hover:bg-[#F4F4F6]/60 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-xs text-[#8e8e93] tabular-nums w-6 shrink-0">
                      {`${String(index + 1).padStart(2, '0')}.`}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#141414] truncate">{artist.name}</p>
                      <p className="text-xs text-[#6e6e73] tabular-nums mt-0.5">
                        {t.library.artistTracksLabel(artist.tracks.length)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={17} className="text-[#8e8e93] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {renderActionButtons(activeTracksList)}

          {activeTracksList.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[#141414]">{t.library.emptySongsTitle}</p>
              <p className="text-xs text-[#6e6e73] max-w-xs mx-auto">
                {activeFilter === 'videos'
                  ? t.library.emptyVideosDesc
                  : activeFilter === 'recordings'
                  ? t.library.emptyRecordingsDesc
                  : t.library.emptySongsDesc}
              </p>
              <button
                type="button"
                onClick={onOpenUpload}
                className="h-10 px-4 rounded-xl bg-[#141414] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>{t.common.addFile}</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {activeTracksList.map((tr, i) => renderTrackRow(tr, i, activeTracksList))}
            </div>
          )}
        </div>
      )}

      {/* Track Options Bottom Sheet */}
      {menuTrack && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setMenuTrack(null)}
        >
          <div
            className="bg-white w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] p-5 space-y-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pb-3 border-b border-black/[0.06] flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <p className="text-sm font-bold text-[#141414] truncate">{menuTrack.title}</p>
                <p className="text-xs text-[#6e6e73] truncate">{menuTrack.artist}</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuTrack(null)}
                className="w-8 h-8 rounded-full bg-[#F4F4F6] flex items-center justify-center shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onPlayNext(menuTrack);
                setMenuTrack(null);
              }}
              className="w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#141414] hover:bg-[#F4F4F6]"
            >
              <ListEnd size={17} />
              <span>{t.library.playNext}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPickerPlaylistTrack(menuTrack);
                setMenuTrack(null);
              }}
              className="w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#141414] hover:bg-[#F4F4F6]"
            >
              <ListPlus size={17} />
              <span>{t.library.addToPlaylist}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleFavorite(menuTrack.id);
                setMenuTrack(null);
              }}
              className="w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#141414] hover:bg-[#F4F4F6]"
            >
              <Heart size={17} className={menuTrack.isFavorite ? 'fill-[#141414]' : ''} />
              <span>
                {menuTrack.isFavorite ? t.library.removeFavorite : t.library.toggleFavorite}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onEditTrack(menuTrack);
                setMenuTrack(null);
              }}
              className="w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#141414] hover:bg-[#F4F4F6]"
            >
              <Edit3 size={17} />
              <span>{t.library.editTrack}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onDeleteTrack(menuTrack.id);
                setMenuTrack(null);
              }}
              className="w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 size={17} />
              <span>{t.library.deleteTrack}</span>
            </button>
          </div>
        </div>
      )}

      {/* Choose Playlist Picker Modal */}
      {pickerPlaylistTrack && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#141414]">
                {t.library.addToPlaylist}
              </h3>
              <button
                type="button"
                onClick={() => setPickerPlaylistTrack(null)}
                className="w-8 h-8 rounded-full bg-[#F4F4F6] flex items-center justify-center"
              >
                <X size={15} />
              </button>
            </div>

            {playlists.length === 0 ? (
              <div className="py-4 text-center space-y-3">
                <p className="text-xs text-[#6e6e73]">{t.library.emptyPlaylistsDesc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setPickerPlaylistTrack(null);
                    onOpenCreatePlaylist();
                  }}
                  className="h-10 px-4 rounded-xl bg-[#141414] text-white text-xs font-semibold"
                >
                  {t.library.createPlaylist}
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {playlists.map((pl) => {
                  const alreadyIn = pl.trackIds.includes(pickerPlaylistTrack.id);
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        if (!alreadyIn) {
                          onAddTrackToPlaylist(pl.id, pickerPlaylistTrack.id);
                        }
                        setPickerPlaylistTrack(null);
                      }}
                      className="w-full p-3 rounded-xl bg-[#F4F4F6] flex items-center justify-between text-left hover:bg-black/10"
                    >
                      <span className="text-sm font-semibold text-[#141414]">{pl.name}</span>
                      {alreadyIn ? <Check size={16} /> : <Plus size={16} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
