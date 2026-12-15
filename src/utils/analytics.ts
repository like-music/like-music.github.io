import { AnalyticsSummary, ListeningLog, Track } from '../types/music';

function toLocalDayKey(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dayKeyToEpoch(dayKey: string): number {
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function calculateAnalytics(tracks: Track[], logs: ListeningLog[]): AnalyticsSummary {
  const totalListeningSeconds = logs.reduce((sum, l) => sum + l.seconds, 0);
  const totalTrackPlays = tracks.reduce((sum, t) => sum + t.playCount, 0);

  // Top Artist (strictly from real listening seconds, or playCounts if logs empty)
  const artistSecondsMap = new Map<string, number>();
  for (const log of logs) {
    const prev = artistSecondsMap.get(log.artist) ?? 0;
    artistSecondsMap.set(log.artist, prev + log.seconds);
  }

  let topArtist: string | null = null;
  let topArtistSeconds = 0;
  for (const [artist, secs] of artistSecondsMap.entries()) {
    if (secs > topArtistSeconds) {
      topArtist = artist;
      topArtistSeconds = secs;
    }
  }

  // Fallback to track play counts if a song was started (< 1s logged)
  if (!topArtist && totalTrackPlays > 0) {
    const artistPlaysMap = new Map<string, number>();
    for (const t of tracks) {
      if (t.playCount > 0) {
        artistPlaysMap.set(t.artist, (artistPlaysMap.get(t.artist) ?? 0) + t.playCount);
      }
    }
    let bestPlays = 0;
    for (const [artist, plays] of artistPlaysMap.entries()) {
      if (plays > bestPlays) {
        bestPlays = plays;
        topArtist = artist;
      }
    }
  }

  // Monthly activity (2026 or current year, 12 months)
  const monthlySeconds = new Array<number>(12).fill(0);
  const weekdaySeconds = new Array<number>(7).fill(0);
  const hourlySeconds = new Array<number>(24).fill(0);

  let daySeconds = 0;
  let nightSeconds = 0;

  for (const log of logs) {
    const d = new Date(log.timestamp);
    const month = d.getMonth();
    const weekday = d.getDay();
    const hour = d.getHours();

    monthlySeconds[month] += log.seconds;
    weekdaySeconds[weekday] += log.seconds;
    hourlySeconds[hour] += log.seconds;

    // Day: 06:00 - 19:59, Night: 20:00 - 05:59
    if (hour >= 6 && hour < 20) {
      daySeconds += log.seconds;
    } else {
      nightSeconds += log.seconds;
    }
  }

  const monthlyMinutes = monthlySeconds.map((secs) => Math.round((secs / 60) * 10) / 10);

  let mostActiveMonthIndex: number | null = null;
  let maxMonthSec = 0;
  monthlySeconds.forEach((secs, idx) => {
    if (secs > maxMonthSec) {
      maxMonthSec = secs;
      mostActiveMonthIndex = idx;
    }
  });

  let mostActiveDayIndex: number | null = null;
  let maxDaySec = 0;
  weekdaySeconds.forEach((secs, idx) => {
    if (secs > maxDaySec) {
      maxDaySec = secs;
      mostActiveDayIndex = idx;
    }
  });

  // Top 3 tracks by playCount (must have at least 1 play)
  const topTracks = [...tracks]
    .filter((t) => t.playCount > 0)
    .sort((a, b) => {
      if (b.playCount !== a.playCount) return b.playCount - a.playCount;
      return (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0);
    })
    .slice(0, 3);

  // Day vs Night percentages
  const totalTimeDist = daySeconds + nightSeconds;
  let dayPercent = 0;
  let nightPercent = 0;
  if (totalTimeDist > 0) {
    nightPercent = Math.round((nightSeconds / totalTimeDist) * 100);
    dayPercent = 100 - nightPercent;
  }

  // Peak hour window
  let peakTimeLabel: string | null = null;
  if (totalTimeDist > 0) {
    let peakHour = 0;
    let peakSec = 0;
    hourlySeconds.forEach((secs, h) => {
      if (secs > peakSec) {
        peakSec = secs;
        peakHour = h;
      }
    });
    const endHour = (peakHour + 2) % 24;
    const fmt = (h: number) => `${String(h).padStart(2, '0')}:00`;
    peakTimeLabel = `${fmt(peakHour)} - ${fmt(endHour)}`;
  }

  // Streak calculation from unique active days
  const uniqueDays = Array.from(new Set(logs.filter((l) => l.seconds > 0).map((l) => toLocalDayKey(l.timestamp)))).sort();
  let bestStreakDays = 0;
  let running = 0;
  let prevEpoch: number | null = null;

  for (const dayKey of uniqueDays) {
    const epoch = dayKeyToEpoch(dayKey);
    if (prevEpoch !== null) {
      const diffDays = Math.round((epoch - prevEpoch) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        running += 1;
      } else {
        running = 1;
      }
    } else {
      running = 1;
    }
    if (running > bestStreakDays) {
      bestStreakDays = running;
    }
    prevEpoch = epoch;
  }

  let currentStreakDays = 0;
  if (uniqueDays.length > 0) {
    const todayKey = toLocalDayKey(Date.now());
    const yesterdayKey = toLocalDayKey(Date.now() - 86400000);
    const lastDayKey = uniqueDays[uniqueDays.length - 1];

    if (lastDayKey === todayKey || lastDayKey === yesterdayKey) {
      currentStreakDays = 1;
      for (let i = uniqueDays.length - 2; i >= 0; i--) {
        const curr = dayKeyToEpoch(uniqueDays[i + 1]);
        const prev = dayKeyToEpoch(uniqueDays[i]);
        const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          currentStreakDays += 1;
        } else {
          break;
        }
      }
    }
  }

  // Longest single listening session (grouped by sessionId)
  const sessionTotals = new Map<string, { seconds: number; timestamp: number }>();
  for (const log of logs) {
    const current = sessionTotals.get(log.sessionId);
    if (current) {
      current.seconds += log.seconds;
    } else {
      sessionTotals.set(log.sessionId, { seconds: log.seconds, timestamp: log.timestamp });
    }
  }

  let longestSessionSeconds = 0;
  let longestSessionDate: number | null = null;
  for (const session of sessionTotals.values()) {
    if (session.seconds > longestSessionSeconds) {
      longestSessionSeconds = session.seconds;
      longestSessionDate = session.timestamp;
    }
  }

  return {
    totalListeningSeconds,
    totalTrackPlays,
    topArtist,
    topArtistSeconds,
    mostActiveMonthIndex,
    mostActiveDayIndex,
    monthlyMinutes,
    topTracks,
    currentStreakDays,
    bestStreakDays,
    longestSessionSeconds,
    longestSessionDate,
    daySeconds,
    nightSeconds,
    dayPercent,
    nightPercent,
    peakTimeLabel,
  };
}
