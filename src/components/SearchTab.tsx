import { useMemo, useState } from 'react';
import { Film, Folder, Mic, Music, Search, Users, X } from 'lucide-react';
import { LibraryFilter, Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { formatTimeMMSS } from '../utils/waveform';
import { TrackArtwork } from './TrackArtwork';

interface SearchTabProps {
  tracks: Track[];
  recentSearches: string[];
  onAddRecentSearch: (term: string) => void;
  onRemoveRecentSearch: (term: string) => void;
  onClearRecentSearches: () => void;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onNavigateLibraryFilter: (filter: LibraryFilter) => void;
  onOpenArtist: (artistName: string) => void;
  onOpenFolder: (folderName: string) => void;
  t: TranslationSchema;
}

export function SearchTab({
  tracks,
  recentSearches,
  onAddRecentSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onPlayTrack,
  onNavigateLibraryFilter,
  onOpenArtist,
  onOpenFolder,
  t,
}: SearchTabProps) {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const artists = useMemo(() => {
    const map = new Map<string, number>();
    for (const tr of tracks) {
      map.set(tr.artist, (map.get(tr.artist) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [tracks]);

  const folders = useMemo(() => {
    const map = new Map<string, number>();
    for (const tr of tracks) {
      const f = tr.folder || 'Downloads';
      map.set(f, (map.get(f) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [tracks]);

  const videoCount = tracks.filter((tr) => tr.mediaType === 'video' || tr.category === 'video').length;
  const voiceCount = tracks.filter((tr) => tr.category === 'voice').length;

  const matchingTracks = useMemo(() => {
    if (!trimmed) return [];
    return tracks.filter(
      (tr) =>
        tr.title.toLowerCase().includes(trimmed) ||
        tr.artist.toLowerCase().includes(trimmed) ||
        tr.folder.toLowerCase().includes(trimmed)
    );
  }, [tracks, trimmed]);

  const matchingArtists = useMemo(() => {
    if (!trimmed) return [];
    return artists.filter((a) => a.name.toLowerCase().includes(trimmed));
  }, [artists, trimmed]);

  const matchingFolders = useMemo(() => {
    if (!trimmed) return [];
    return folders.filter((f) => f.name.toLowerCase().includes(trimmed));
  }, [folders, trimmed]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onAddRecentSearch(query.trim());
    }
  };

  const categoryCards: {
    id: LibraryFilter;
    label: string;
    countLabel: string;
    icon: typeof Music;
  }[] = [
    {
      id: 'songs',
      label: t.search.allSongs,
      countLabel: t.common.songsCount(tracks.length),
      icon: Music,
    },
    {
      id: 'artists',
      label: t.search.artists,
      countLabel: `${artists.length}`,
      icon: Users,
    },
    {
      id: 'videos',
      label: t.search.musicVideos,
      countLabel: `${videoCount}`,
      icon: Film,
    },
    {
      id: 'recordings',
      label: t.search.voiceRecordings,
      countLabel: `${voiceCount}`,
      icon: Mic,
    },
  ];

  const hasResults =
    matchingTracks.length > 0 || matchingArtists.length > 0 || matchingFolders.length > 0;

  return (
    <div className="space-y-6 pb-6">
      <header className="pt-1">
        <h1 className="font-display text-[30px] font-extrabold tracking-tight text-[#141414]">
          {t.search.title}
        </h1>
      </header>

      {/* Rounded Light-Gray Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6e6e73] pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          aria-label={t.search.title}
          className="w-full h-12 pl-11 pr-11 rounded-2xl bg-[#F4F4F6] text-sm text-[#141414] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#141414] focus:bg-white transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t.common.close}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#6e6e73] hover:text-[#141414]"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* Live Search Results OR Default Discovery View */}
      {trimmed ? (
        <div className="space-y-6">
          {!hasResults ? (
            <div className="rounded-2xl bg-[#F4F4F6] p-8 text-center">
              <p className="text-sm text-[#6e6e73]">{t.search.noResults}</p>
            </div>
          ) : (
            <>
              {matchingTracks.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#141414]">
                    {t.search.resultsSongs}
                  </h2>
                  <div className="divide-y divide-black/[0.06]">
                    {matchingTracks.map((track) => (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          onAddRecentSearch(query.trim());
                          onPlayTrack(track, matchingTracks);
                        }}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left hover:opacity-75 transition-opacity"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <TrackArtwork track={track} size="xs" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#141414] truncate">
                              {track.title}
                            </p>
                            <p className="text-xs text-[#6e6e73] truncate">
                              {track.artist} · {formatTimeMMSS(track.duration)}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {matchingArtists.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#141414]">
                    {t.search.resultsArtists}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingArtists.map((artist) => (
                      <button
                        key={artist.name}
                        type="button"
                        onClick={() => {
                          onAddRecentSearch(query.trim());
                          onOpenArtist(artist.name);
                        }}
                        className="rounded-2xl bg-[#F4F4F6] p-3.5 flex items-center justify-between text-left hover:bg-black/[0.06]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#141414]">{artist.name}</p>
                          <p className="text-xs text-[#6e6e73] tabular-nums">
                            {t.common.songsCount(artist.count)}
                          </p>
                        </div>
                        <Users size={16} className="text-[#6e6e73]" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {matchingFolders.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#141414]">
                    {t.search.resultsFolders}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingFolders.map((folder) => (
                      <button
                        key={folder.name}
                        type="button"
                        onClick={() => {
                          onAddRecentSearch(query.trim());
                          onOpenFolder(folder.name);
                        }}
                        className="rounded-2xl bg-[#F4F4F6] p-3.5 flex items-center justify-between text-left hover:bg-black/[0.06]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#141414]">{folder.name}</p>
                          <p className="text-xs text-[#6e6e73] tabular-nums">
                            {t.common.songsCount(folder.count)}
                          </p>
                        </div>
                        <Folder size={16} className="text-[#6e6e73]" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {/* Recent Searches Dynamic Chips */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#141414]">
                {t.search.recentSearches}
              </h2>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={onClearRecentSearches}
                  className="text-xs font-medium text-[#6e6e73] hover:text-[#141414]"
                >
                  {t.search.clearRecent}
                </button>
              )}
            </div>

            {recentSearches.length === 0 ? (
              <p className="text-xs text-[#8e8e93]">{t.search.noRecentSearches}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <div
                    key={term}
                    className="inline-flex items-center rounded-full bg-[#F4F4F6] text-[#141414] text-xs font-medium overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setQuery(term)}
                      className="pl-3.5 pr-2 py-2 hover:bg-black/5 transition-colors"
                    >
                      {term}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveRecentSearch(term)}
                      aria-label={`${t.common.delete} ${term}`}
                      className="pr-2.5 pl-1 py-2 text-[#6e6e73] hover:text-[#141414]"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Folders & Categories 2x2 Grid */}
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-[#141414]">
              {t.search.foldersCategories}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {categoryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onNavigateLibraryFilter(card.id)}
                    className="rounded-2xl bg-[#F4F4F6] p-4 text-left hover:bg-black/[0.06] active:scale-[0.98] transition-all flex flex-col justify-between min-h-[108px]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#141414] shadow-2xs">
                      <Icon size={18} strokeWidth={1.9} />
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-bold text-[#141414] leading-snug">
                        {card.label}
                      </p>
                      <p className="text-[11px] text-[#6e6e73] tabular-nums mt-0.5">
                        {card.countLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
