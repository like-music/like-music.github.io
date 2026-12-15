import { CheckCircle2, Heart, Pause, Play } from 'lucide-react';
import { Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { TrackArtwork } from './TrackArtwork';

interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  progressPercent: number;
  onTogglePlay: () => void;
  onToggleFavorite: (trackId: string) => void;
  onOpenNowPlaying: () => void;
  t: TranslationSchema;
}

export function MiniPlayer({
  track,
  isPlaying,
  progressPercent,
  onTogglePlay,
  onToggleFavorite,
  onOpenNowPlaying,
  t,
}: MiniPlayerProps) {
  return (
    <div className="fixed bottom-[70px] left-0 right-0 z-30 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-5xl mx-auto">
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenNowPlaying}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenNowPlaying();
            }
          }}
          aria-label={`${t.nowPlaying.title}: ${track.title}`}
          className="pointer-events-auto relative overflow-hidden bg-[#141414] text-white rounded-2xl px-3 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.22)] flex items-center justify-between gap-3 cursor-pointer transition-transform active:scale-[0.99]"
        >
          {/* Left: Thumbnail + Track Meta */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <TrackArtwork track={track} size="xs" darkSurface />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight text-white truncate">
                {track.title}
              </p>
              <p className="text-[11px] leading-tight text-white/60 truncate mt-0.5">
                {track.artist}
              </p>
            </div>
          </div>

          {/* Right: Offline check, Heart, White circular Play/Pause */}
          <div className="flex items-center gap-1 shrink-0">
            <span
              title={t.common.offlineSaved}
              aria-label={t.common.offlineSaved}
              className="w-8 h-8 flex items-center justify-center text-white/65"
            >
              <CheckCircle2 size={17} strokeWidth={1.8} />
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(track.id);
              }}
              aria-label={track.isFavorite ? t.library.removeFavorite : t.library.toggleFavorite}
              className="w-10 h-10 flex items-center justify-center rounded-full text-white/80 hover:text-white transition-colors"
            >
              <Heart
                size={18}
                strokeWidth={1.9}
                className={track.isFavorite ? 'fill-white text-white' : ''}
              />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              aria-label={isPlaying ? t.common.pause : t.common.play}
              className="w-10 h-10 rounded-full bg-white text-[#141414] flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform"
            >
              {isPlaying ? (
                <Pause size={17} fill="#141414" strokeWidth={2} />
              ) : (
                <Play size={17} fill="#141414" strokeWidth={2} className="ml-0.5" />
              )}
            </button>
          </div>

          {/* Thin progress indicator along bottom edge */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/15">
            <div
              className="h-full bg-white transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
