export type Language = 'tr' | 'en' | 'de';

export type TabId = 'home' | 'search' | 'library' | 'summary' | 'profile';

export type LibraryFilter = 'songs' | 'artists' | 'playlists' | 'videos' | 'recordings';

export type MediaType = 'audio' | 'video';

export type TrackCategory = 'music' | 'video' | 'voice';

export type RepeatMode = 'off' | 'all' | 'one';

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number; // seconds
  mediaType: MediaType;
  category: TrackCategory;
  folder: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  coverDataUrl?: string;
  waveformPeaks?: number[];
  isFavorite: boolean;
  playCount: number;
  addedAt: number; // epoch ms
  lastPlayedAt?: number; // epoch ms
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
}

export interface ListeningLog {
  id: string;
  trackId: string;
  artist: string;
  timestamp: number; // epoch ms when logged
  seconds: number; // real seconds listened
  sessionId: string;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  avatarDataUrl?: string;
  joinedAt: number;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: number;
  read: boolean;
}

export interface AnalyticsSummary {
  totalListeningSeconds: number;
  totalTrackPlays: number;
  topArtist: string | null;
  topArtistSeconds: number;
  mostActiveMonthIndex: number | null; // 0..11
  mostActiveDayIndex: number | null; // 0 (Sun) .. 6 (Sat)
  monthlyMinutes: number[]; // length 12
  topTracks: Track[];
  currentStreakDays: number;
  bestStreakDays: number;
  longestSessionSeconds: number;
  longestSessionDate: number | null;
  daySeconds: number;
  nightSeconds: number;
  dayPercent: number;
  nightPercent: number;
  peakTimeLabel: string | null;
}
