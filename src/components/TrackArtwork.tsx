import { Film, Mic, Music } from 'lucide-react';
import { Track } from '../types/music';

interface TrackArtworkProps {
  track?: Pick<Track, 'title' | 'artist' | 'coverDataUrl' | 'mediaType' | 'category'> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  darkSurface?: boolean;
  className?: string;
}

export function TrackArtwork({
  track,
  size = 'md',
  darkSurface = false,
  className = '',
}: TrackArtworkProps) {
  const sizeClasses: Record<NonNullable<TrackArtworkProps['size']>, string> = {
    xs: 'w-10 h-10 rounded-xl',
    sm: 'w-12 h-12 rounded-xl',
    md: 'w-14 h-14 rounded-2xl',
    lg: 'w-28 h-28 rounded-2xl',
    xl: 'w-full aspect-square rounded-[26px]',
  };

  const iconSizes: Record<NonNullable<TrackArtworkProps['size']>, number> = {
    xs: 16,
    sm: 18,
    md: 20,
    lg: 28,
    xl: 56,
  };

  if (track?.coverDataUrl) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 bg-[#141414] ${sizeClasses[size]} ${className}`}
      >
        <img
          src={track.coverDataUrl}
          alt={track.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover grayscale contrast-110"
        />
      </div>
    );
  }

  const isVideo = track?.mediaType === 'video' || track?.category === 'video';
  const isVoice = track?.category === 'voice';

  return (
    <div
      className={`relative overflow-hidden shrink-0 flex items-center justify-center ${
        darkSurface
          ? 'bg-gradient-to-br from-[#2a2a2a] to-[#141414] text-white/85 border border-white/10'
          : 'bg-gradient-to-br from-[#262626] to-[#0f0f0f] text-white/90'
      } ${sizeClasses[size]} ${className}`}
    >
      {/* Subtle monochrome concentric geometric pattern */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeWidth="0.75" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="0.75" />
        <circle cx="50" cy="50" r="18" fill="none" stroke="white" strokeWidth="0.75" />
      </svg>

      <div className="relative z-10 flex items-center justify-center">
        {isVideo ? (
          <Film size={iconSizes[size]} strokeWidth={1.75} />
        ) : isVoice ? (
          <Mic size={iconSizes[size]} strokeWidth={1.75} />
        ) : (
          <Music size={iconSizes[size]} strokeWidth={1.75} />
        )}
      </div>
    </div>
  );
}
