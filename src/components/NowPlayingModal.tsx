import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { RepeatMode, Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { buildFallbackWaveform, formatTimeMMSS } from '../utils/waveform';
import { TrackArtwork } from './TrackArtwork';

interface NowPlayingModalProps {
  isOpen: boolean;
  track: Track | null;
  queue: Track[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  shuffleEnabled: boolean;
  repeatMode: RepeatMode;
  liveLevel: number; // 0..1 from Web Audio or playback pulse
  videoElement: HTMLVideoElement | null;
  onClose: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onSelectFromQueue: (track: Track) => void;
  t: TranslationSchema;
}

export function NowPlayingModal({
  isOpen,
  track,
  queue,
  isPlaying,
  currentTime,
  duration,
  shuffleEnabled,
  repeatMode,
  liveLevel,
  videoElement,
  onClose,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onSelectFromQueue,
  t,
}: NowPlayingModalProps) {
  const [showQueue, setShowQueue] = useState(false);
  const [showArtworkOverVideo, setShowArtworkOverVideo] = useState(false);
  const videoCanvasRef = useRef<HTMLCanvasElement>(null);
  const waveformRef = useRef<HTMLDivElement>(null);

  const isVideo = track?.mediaType === 'video';

  // Mirror active <video> frame smoothly onto canvas inside NowPlaying stage
  useEffect(() => {
    if (!isOpen || !isVideo || showArtworkOverVideo || !videoElement) return;

    let rafId = 0;
    const renderFrame = () => {
      const canvas = videoCanvasRef.current;
      if (canvas && videoElement.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const vw = videoElement.videoWidth || 640;
          const vh = videoElement.videoHeight || 360;
          if (canvas.width !== vw || canvas.height !== vh) {
            canvas.width = vw;
            canvas.height = vh;
          }
          ctx.drawImage(videoElement, 0, 0, vw, vh);
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, isVideo, showArtworkOverVideo, videoElement]);

  if (!isOpen || !track) return null;

  const effectiveDuration = duration > 0 ? duration : track.duration;
  const progressRatio =
    effectiveDuration > 0 ? Math.min(1, Math.max(0, currentTime / effectiveDuration)) : 0;

  const peaks =
    track.waveformPeaks && track.waveformPeaks.length > 0
      ? track.waveformPeaks
      : buildFallbackWaveform(track.id + track.title, 52);

  const currentIdx = queue.findIndex((item) => item.id === track.id);
  const upNextTrack =
    queue.length > 1
      ? queue[(currentIdx + 1) % queue.length]
      : null;

  const handleWaveformSeek = (clientX: number) => {
    const el = waveformRef.current;
    if (!el || effectiveDuration <= 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * effectiveDuration);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-white flex flex-col overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.nowPlaying.title}
    >
      <div className="max-w-lg w-full mx-auto flex-1 flex flex-col justify-between px-6 pt-4 pb-6">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ChevronDown size={24} />
          </button>

          <span className="text-sm font-bold text-[#141414]">{t.nowPlaying.title}</span>

          <button
            type="button"
            onClick={() => setShowQueue(true)}
            aria-label={t.nowPlaying.queueTitle}
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
          >
            <ListMusic size={20} />
          </button>
        </header>

        {/* Large Monochrome Artwork OR Live Video Viewport */}
        <div className="my-5 flex flex-col items-center">
          <div className="relative w-full max-w-[330px] aspect-square rounded-[28px] overflow-hidden bg-[#141414] shadow-[0_20px_50px_rgba(0,0,0,0.14)]">
            {isVideo && !showArtworkOverVideo ? (
              <canvas
                ref={videoCanvasRef}
                onClick={onTogglePlay}
                className="w-full h-full object-contain bg-[#141414] cursor-pointer"
              />
            ) : (
              <TrackArtwork track={track} size="xl" className="!rounded-none" />
            )}

            {isVideo && (
              <button
                type="button"
                onClick={() => setShowArtworkOverVideo((v) => !v)}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/75 text-white text-[11px] font-semibold backdrop-blur-xs"
              >
                {showArtworkOverVideo ? t.nowPlaying.videoMode : t.nowPlaying.artworkMode}
              </button>
            )}
          </div>
        </div>

        {/* Song Info + Favorite + Offline */}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-extrabold text-[#141414] truncate">
              {track.title}
            </h2>
            <p className="text-sm font-medium text-[#6e6e73] truncate mt-0.5">{track.artist}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span
              title={t.common.offlineSaved}
              className="w-10 h-10 flex items-center justify-center text-[#6e6e73]"
            >
              <CheckCircle2 size={20} strokeWidth={1.8} />
            </span>

            <button
              type="button"
              onClick={() => onToggleFavorite(track.id)}
              aria-label={track.isFavorite ? t.library.removeFavorite : t.library.toggleFavorite}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6]"
            >
              <Heart
                size={22}
                strokeWidth={1.9}
                className={track.isFavorite ? 'fill-[#141414]' : ''}
              />
            </button>
          </div>
        </div>

        {/* Interactive Real-Time Audio Waveform Progress Bar */}
        <div className="mt-5 space-y-2">
          <div
            ref={waveformRef}
            role="slider"
            tabIndex={0}
            aria-label="Seek audio position"
            aria-valuemin={0}
            aria-valuemax={Math.round(effectiveDuration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={(e) => handleWaveformSeek(e.clientX)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') onSeek(Math.min(effectiveDuration, currentTime + 5));
              if (e.key === 'ArrowLeft') onSeek(Math.max(0, currentTime - 5));
            }}
            className="h-14 flex items-center justify-between gap-[2.5px] cursor-pointer select-none py-1"
          >
            {peaks.map((peak, index) => {
              const barRatio = index / peaks.length;
              const isPassed = barRatio <= progressRatio;
              const isHead =
                Math.abs(barRatio - progressRatio) < 1.5 / peaks.length && isPlaying;
              const dynamicBoost = isPlaying
                ? (liveLevel * 0.25 * (((index % 3) + 1) / 3))
                : 0;
              const heightPct = Math.min(100, Math.max(12, Math.round((peak + dynamicBoost) * 100)));

              return (
                <div
                  key={index}
                  className={`flex-1 rounded-full transition-colors duration-100 ${
                    isPassed ? 'bg-[#141414]' : 'bg-[#D1D1D6]'
                  } ${isHead ? 'scale-y-110' : ''}`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-[#6e6e73] tabular-nums">
            <span>{formatTimeMMSS(currentTime)}</span>
            <span>{formatTimeMMSS(effectiveDuration)}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label={t.common.shuffle}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              shuffleEnabled
                ? 'bg-[#141414] text-white'
                : 'text-[#8e8e93] hover:text-[#141414] hover:bg-[#F4F4F6]'
            }`}
          >
            <Shuffle size={18} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6] active:scale-95 transition-all"
          >
            <SkipBack size={24} fill="#141414" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? t.common.pause : t.common.play}
            className="w-16 h-16 rounded-full bg-[#141414] text-white flex items-center justify-center shadow-lg hover:bg-black active:scale-95 transition-all"
          >
            {isPlaying ? (
              <Pause size={26} fill="white" />
            ) : (
              <Play size={26} fill="white" className="ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            className="w-12 h-12 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F4F4F6] active:scale-95 transition-all"
          >
            <SkipForward size={24} fill="#141414" />
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={
              repeatMode === 'one'
                ? t.nowPlaying.repeatOne
                : repeatMode === 'all'
                ? t.nowPlaying.repeatAll
                : t.nowPlaying.repeatOff
            }
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              repeatMode !== 'off'
                ? 'bg-[#141414] text-white'
                : 'text-[#8e8e93] hover:text-[#141414] hover:bg-[#F4F4F6]'
            }`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 size={18} strokeWidth={2.2} />
            ) : (
              <Repeat size={18} strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Up Next Queue Preview */}
        <button
          type="button"
          onClick={() => setShowQueue(true)}
          className="mt-5 w-full rounded-2xl bg-[#F4F4F6] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-black/[0.06] transition-colors"
        >
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-[#6e6e73]">
              {t.nowPlaying.upNext}:{' '}
            </span>
            <span className="text-xs font-bold text-[#141414] truncate">
              {upNextTrack ? `${upNextTrack.title} · ${upNextTrack.artist}` : t.nowPlaying.queueEmpty}
            </span>
          </div>
          <ListMusic size={16} className="text-[#6e6e73] shrink-0" />
        </button>
      </div>

      {/* Queue Drawer */}
      {showQueue && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowQueue(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 max-h-[78vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#141414]">
                {t.nowPlaying.queueTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowQueue(false)}
                className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {queue.length === 0 ? (
              <p className="text-xs text-[#6e6e73] py-8 text-center">
                {t.nowPlaying.queueEmpty}
              </p>
            ) : (
              <div className="space-y-1.5 overflow-y-auto">
                {queue.map((item, idx) => {
                  const active = item.id === track.id;
                  return (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      onClick={() => {
                        onSelectFromQueue(item);
                        setShowQueue(false);
                      }}
                      className={`w-full p-2.5 rounded-xl flex items-center justify-between gap-3 text-left ${
                        active ? 'bg-[#141414] text-white' : 'hover:bg-[#F4F4F6] text-[#141414]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TrackArtwork track={item} size="xs" darkSurface={active} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{item.title}</p>
                          <p className={`text-[11px] truncate ${active ? 'text-white/65' : 'text-[#6e6e73]'}`}>
                            {item.artist}
                          </p>
                        </div>
                      </div>
                      <span className={`font-mono text-[11px] tabular-nums shrink-0 ${active ? 'text-white/75' : 'text-[#8e8e93]'}`}>
                        {formatTimeMMSS(item.duration)}
                      </span>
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
