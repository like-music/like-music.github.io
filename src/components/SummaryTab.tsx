import { useState } from 'react';
import { AudioWaveform, Check, CheckCircle2, Share2 } from 'lucide-react';
import { AnalyticsSummary, Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { formatTimeMMSS } from '../utils/waveform';

interface SummaryTabProps {
  tracks: Track[];
  analytics: AnalyticsSummary;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  t: TranslationSchema;
}

export function SummaryTab({ tracks, analytics, onPlayTrack, t }: SummaryTabProps) {
  const [copiedToast, setCopiedToast] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const formatHeroDuration = (totalSeconds: number) => {
    if (totalSeconds <= 0) return `0 ${t.common.hoursShort}`;
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
      return `${hours} ${t.common.hoursShort} ${mins > 0 ? `${mins}${t.common.minutesShort}` : ''}`.trim();
    }
    if (mins > 0) {
      return `${mins} ${t.common.minutesShort}`;
    }
    return `${totalSeconds} ${t.common.secondsShort}`;
  };

  const mostActiveMonthLabel =
    analytics.mostActiveMonthIndex !== null
      ? t.summary.monthsFull[analytics.mostActiveMonthIndex]
      : t.common.noDataYet;

  const topArtistLabel = analytics.topArtist ?? t.common.noDataYet;

  const maxMonthlyMinutes = Math.max(...analytics.monthlyMinutes, 1);

  const handleShare = async () => {
    const timeStr = t.common.hoursAndMinutes(analytics.totalListeningSeconds);
    const shareMsg = t.summary.shareText(timeStr, topArtistLabel, tracks.length);

    try {
      if (navigator.share) {
        await navigator.share({
          title: t.summary.title,
          text: shareMsg,
        });
        return;
      }
    } catch {
      // fall back to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareMsg);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <header className="flex items-start justify-between gap-4 pt-1">
        <div>
          <h1 className="font-display text-[28px] font-extrabold tracking-tight text-[#141414] leading-tight">
            {t.summary.title}
          </h1>
          <p className="text-xs text-[#6e6e73] mt-0.5">{t.summary.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          aria-label={t.common.share}
          className="w-11 h-11 rounded-full bg-[#F4F4F6] text-[#141414] flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
        >
          {copiedToast ? <Check size={18} /> : <Share2 size={18} />}
        </button>
      </header>

      {copiedToast && (
        <div className="rounded-xl bg-[#141414] text-white text-xs font-medium px-4 py-2.5 text-center">
          {t.common.copied}
        </div>
      )}

      {/* Large Matte Black Annual Music Summary Card */}
      <section className="rounded-[24px] bg-[#141414] text-white p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-white/75 tracking-wide">
            {t.summary.annualCardTitle}
          </span>
          <AudioWaveform size={20} className="text-white/50" />
        </div>

        <div>
          <p className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums leading-none">
            {formatHeroDuration(analytics.totalListeningSeconds)}
          </p>
          <p className="text-xs text-white/60 mt-2">{t.summary.listenedIn2026}</p>
        </div>

        <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <p className="text-[11px] text-white/55">{t.summary.topArtistLabel}</p>
            <p className="font-display text-lg font-bold text-white truncate mt-1">
              {topArtistLabel}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-white/55">{t.summary.mostActiveMonthLabel}</p>
            <p className="font-display text-lg font-bold text-white truncate mt-1">
              {mostActiveMonthLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Top 3 Most Played Tracks */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#141414]">
            {t.summary.topTracksTitle}
          </h2>
          <p className="text-xs text-[#6e6e73]">{t.summary.topTracksSubtitle}</p>
        </div>

        {analytics.topTracks.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F4F6] p-6 text-center">
            <p className="text-xs text-[#6e6e73]">{t.summary.topTracksEmpty}</p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] rounded-2xl bg-[#F4F4F6]/50 px-3">
            {analytics.topTracks.map((track, idx) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onPlayTrack(track, analytics.topTracks)}
                className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:opacity-75 transition-opacity"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#8e8e93] tabular-nums w-6 shrink-0">
                    {`${String(idx + 1).padStart(2, '0')}.`}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#141414] truncate">{track.title}</p>
                    <p className="text-xs text-[#6e6e73] truncate tabular-nums mt-0.5">
                      {track.artist} · {formatTimeMMSS(track.duration)} ·{' '}
                      {t.common.playsCount(track.playCount)}
                    </p>
                  </div>
                </div>
                <CheckCircle2 size={16} className="text-[#8e8e93] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Monthly Listening Activity Bar Chart (Jan - Dec) */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141414]">
              {t.summary.listeningActivityTitle}
            </h2>
            <p className="text-xs text-[#6e6e73]">{t.summary.listeningActivitySubtitle}</p>
          </div>
          {selectedMonth !== null && (
            <span className="text-xs font-semibold text-[#141414] tabular-nums">
              {t.summary.monthsFull[selectedMonth]}: {analytics.monthlyMinutes[selectedMonth]}{' '}
              {t.common.minutesShort}
            </span>
          )}
        </div>

        <div className="rounded-2xl bg-[#F4F4F6] p-4 pt-6">
          <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end h-32">
            {analytics.monthlyMinutes.map((mins, idx) => {
              const hasValue = mins > 0;
              const pct = hasValue ? Math.max(8, Math.round((mins / maxMonthlyMinutes) * 100)) : 0;
              const isSelected = selectedMonth === idx;
              return (
                <button
                  key={t.summary.monthsShort[idx]}
                  type="button"
                  onClick={() => setSelectedMonth(isSelected ? null : idx)}
                  aria-label={`${t.summary.monthsFull[idx]}: ${mins} ${t.common.minutesShort}`}
                  className="flex flex-col items-center gap-2 h-full justify-end group focus-visible:outline-none"
                >
                  <div className="w-full h-24 rounded-md bg-black/[0.06] flex items-end overflow-hidden p-0">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        isSelected ? 'bg-[#141414]' : 'bg-[#141414]/85 group-hover:bg-[#141414]'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] leading-none tabular-nums ${
                      isSelected ? 'font-bold text-[#141414]' : 'font-medium text-[#6e6e73]'
                    }`}
                  >
                    {t.summary.monthsShort[idx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
