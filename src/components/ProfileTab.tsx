import { useRef, useState } from 'react';
import { Camera, Flame, Settings, Trash2, User, X } from 'lucide-react';
import { AnalyticsSummary, Language, Playlist, Track, UserProfile } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { readFileAsDataUrl } from '../utils/waveform';

interface ProfileTabProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  tracks: Track[];
  playlists: Playlist[];
  analytics: AnalyticsSummary;
  onResetAnalytics: () => Promise<void>;
  onClearAllData: () => Promise<void>;
  t: TranslationSchema;
}

export function ProfileTab({
  language,
  onChangeLanguage,
  profile,
  onUpdateProfile,
  tracks,
  playlists,
  analytics,
  onResetAnalytics,
  onClearAllData,
  t,
}: ProfileTabProps) {
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftHandle, setDraftHandle] = useState(profile.handle);
  const [draftAvatar, setDraftAvatar] = useState<string | undefined>(profile.avatarDataUrl);
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const totalStorageBytes = tracks.reduce((sum, tr) => sum + tr.fileSize, 0);
  const totalStorageMB = (totalStorageBytes / (1024 * 1024)).toFixed(1);

  const joinedDate = new Date(profile.joinedAt);
  const joinedMonthYear = `${t.summary.monthsFull[joinedDate.getMonth()]} ${joinedDate.getFullYear()}`;

  const totalListeningLabel = t.common.hoursAndMinutes(analytics.totalListeningSeconds);

  const formatSessionDuration = (secs: number) => {
    if (secs <= 0) return t.common.noDataYet;
    if (secs < 60) return `${secs} ${t.common.secondsShort}`;
    return t.common.hoursAndMinutes(secs);
  };

  const openEditModal = () => {
    setDraftName(profile.displayName);
    setDraftHandle(profile.handle);
    setDraftAvatar(profile.avatarDataUrl);
    setShowEditProfile(true);
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      setDraftAvatar(url);
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim() || t.profile.defaultName;
    let cleanHandle = draftHandle.trim() || t.profile.defaultHandle;
    if (!cleanHandle.startsWith('@')) {
      cleanHandle = `@${cleanHandle}`;
    }
    onUpdateProfile({
      ...profile,
      displayName: cleanName,
      handle: cleanHandle,
      avatarDataUrl: draftAvatar,
    });
    setShowEditProfile(false);
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'tr', label: 'TR' },
    { code: 'en', label: 'EN' },
    { code: 'de', label: 'DE' },
  ];

  const hasTimeData = analytics.daySeconds + analytics.nightSeconds > 0;

  return (
    <div className="space-y-6 pb-6">
      {/* Header: Profile Title + TR/EN/DE Language Switcher + Settings Gear */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <h1 className="font-display text-[28px] font-extrabold tracking-tight text-[#141414]">
          {t.profile.title}
        </h1>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t.profile.languageLabel}
            className="flex items-center p-1 rounded-xl bg-[#F4F4F6]"
          >
            {languages.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLanguage(item.code)}
                  className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#141414] text-white'
                      : 'text-[#6e6e73] hover:text-[#141414]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setSettingsNotice(null);
              setShowSettings(true);
            }}
            aria-label={t.profile.settingsTitle}
            className="w-10 h-10 rounded-full bg-[#F4F4F6] text-[#141414] flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
          >
            <Settings size={18} strokeWidth={1.9} />
          </button>
        </div>
      </header>

      {/* Editable User Identity Card */}
      <section className="flex items-center gap-4">
        <button
          type="button"
          onClick={openEditModal}
          aria-label={t.profile.editProfileTitle}
          className="relative w-16 h-16 rounded-full bg-[#F4F4F6] overflow-hidden shrink-0 flex items-center justify-center border border-black/10 group"
        >
          {profile.avatarDataUrl ? (
            <img
              src={profile.avatarDataUrl}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover grayscale"
            />
          ) : (
            <User size={28} className="text-[#141414]" />
          )}
          <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
            <Camera size={16} />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-extrabold text-[#141414] truncate">
              {profile.displayName}
            </h2>
            <button
              type="button"
              onClick={openEditModal}
              className="text-[11px] font-semibold text-[#6e6e73] hover:text-[#141414] underline underline-offset-2 shrink-0"
            >
              {t.common.edit}
            </button>
          </div>
          <p className="text-xs text-[#6e6e73] truncate">{profile.handle}</p>
          <p className="text-[11px] text-[#8e8e93] mt-1 tabular-nums">
            {t.profile.joinedLabel(joinedMonthYear)} · {totalListeningLabel}{' '}
            {t.profile.totalListeningSuffix}
          </p>
        </div>
      </section>

      {/* Summary Stats Box */}
      <section className="grid grid-cols-3 divide-x divide-black/[0.07] rounded-2xl bg-[#F4F4F6] py-4">
        <div className="px-3 text-center">
          <p className="font-display text-xl font-extrabold text-[#141414] tabular-nums">
            {tracks.length}
          </p>
          <p className="text-[11px] text-[#6e6e73] mt-0.5">{t.profile.statSongs}</p>
        </div>
        <div className="px-3 text-center">
          <p className="font-display text-xl font-extrabold text-[#141414] tabular-nums">
            {playlists.length}
          </p>
          <p className="text-[11px] text-[#6e6e73] mt-0.5">{t.profile.statPlaylists}</p>
        </div>
        <div className="px-3 text-center">
          <p className="font-display text-xl font-extrabold text-[#141414] tabular-nums truncate">
            {totalListeningLabel}
          </p>
          <p className="text-[11px] text-[#6e6e73] mt-0.5">{t.profile.statTime}</p>
        </div>
      </section>

      {/* Listening Habits 2-Column Cards */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#141414]">
            {t.profile.listeningHabits}
          </h2>
          <p className="text-xs text-[#6e6e73]">{t.profile.habitsSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Listening Streak Card */}
          <div className="rounded-2xl bg-[#F4F4F6] p-4 flex flex-col justify-between space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#6e6e73]">{t.profile.listeningStreak}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <Flame size={20} className="text-[#141414]" />
                <span className="font-display text-2xl font-extrabold text-[#141414] tabular-nums">
                  {t.common.daysCount(analytics.currentStreakDays)}
                </span>
              </div>
              <p className="text-[11px] text-[#6e6e73] mt-1">{t.profile.streakSubtitle}</p>
            </div>
            <div className="pt-2 border-t border-black/[0.06]">
              <p className="text-xs font-semibold text-[#141414] tabular-nums">
                {t.profile.personalRecord(analytics.bestStreakDays)}
              </p>
            </div>
          </div>

          {/* Time Distribution Card (Day % vs Night %) */}
          <div className="rounded-2xl bg-[#F4F4F6] p-4 flex flex-col justify-between space-y-3">
            <p className="text-xs font-semibold text-[#6e6e73]">{t.profile.timeDistribution}</p>

            <div className="space-y-2.5">
              <div className="w-full h-2.5 rounded-full bg-black/10 overflow-hidden flex">
                {hasTimeData && (
                  <div
                    className="h-full bg-[#141414] transition-all duration-300"
                    style={{ width: `${analytics.nightPercent}%` }}
                  />
                )}
              </div>

              <div className="flex items-center justify-between text-xs tabular-nums">
                <div>
                  <span className="text-[#6e6e73] block text-[11px]">{t.profile.night}</span>
                  <span className="font-bold text-[#141414]">%{analytics.nightPercent}</span>
                </div>
                <div className="text-right">
                  <span className="text-[#6e6e73] block text-[11px]">{t.profile.day}</span>
                  <span className="font-bold text-[#141414]">%{analytics.dayPercent}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-black/[0.06]">
              <p className="text-[11px] text-[#6e6e73] tabular-nums">
                {analytics.peakTimeLabel
                  ? t.profile.peakWindow(analytics.peakTimeLabel)
                  : t.profile.noTimeData}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Card */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#141414]">
          {t.profile.quickStats}
        </h2>

        <div className="rounded-2xl bg-[#F4F4F6] divide-y divide-black/[0.06] px-4">
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#6e6e73]">{t.profile.topArtist}</span>
            <span className="text-sm font-bold text-[#141414] truncate">
              {analytics.topArtist ?? t.common.noDataYet}
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#6e6e73]">{t.profile.mostActiveDay}</span>
            <span className="text-sm font-bold text-[#141414]">
              {analytics.mostActiveDayIndex !== null
                ? t.profile.weekdays[analytics.mostActiveDayIndex]
                : t.common.noDataYet}
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#6e6e73]">{t.profile.longestSession}</span>
            <span className="text-sm font-bold text-[#141414] tabular-nums">
              {formatSessionDuration(analytics.longestSessionSeconds)}
            </span>
          </div>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#141414]">
                {t.profile.editProfileTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#F4F4F6] overflow-hidden flex items-center justify-center border border-black/10">
                  {draftAvatar ? (
                    <img
                      src={draftAvatar}
                      alt={draftName}
                      className="w-full h-full object-cover grayscale"
                    />
                  ) : (
                    <User size={26} className="text-[#141414]" />
                  )}
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl bg-[#F4F4F6] text-xs font-semibold text-[#141414]"
                  >
                    {t.profile.changeAvatar}
                  </button>
                  {draftAvatar && (
                    <button
                      type="button"
                      onClick={() => setDraftAvatar(undefined)}
                      className="text-xs text-[#6e6e73] hover:text-[#141414]"
                    >
                      {t.upload.removeCover}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141414] mb-1">
                  {t.profile.displayNameLabel}
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141414] mb-1">
                  {t.profile.handleLabel}
                </label>
                <input
                  type="text"
                  value={draftHandle}
                  onChange={(e) => setDraftHandle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1 h-11 rounded-2xl bg-[#F4F4F6] text-sm font-semibold text-[#141414]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-2xl bg-[#141414] text-sm font-semibold text-white"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings & Offline Storage Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#141414]">
                {t.profile.settingsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4F4F6] p-4 space-y-1">
              <p className="text-xs font-semibold text-[#141414]">{t.profile.storageTitle}</p>
              <p className="text-xs text-[#6e6e73] tabular-nums">
                {t.profile.storageUsed(totalStorageMB, tracks.length)}
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={async () => {
                  await onResetAnalytics();
                  setSettingsNotice(t.profile.resetAnalyticsConfirm);
                }}
                className="w-full h-11 px-4 rounded-xl bg-[#F4F4F6] text-sm font-semibold text-[#141414] hover:bg-black/10 text-left"
              >
                {t.profile.resetAnalytics}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await onClearAllData();
                  setSettingsNotice(t.profile.clearAllConfirm);
                }}
                className="w-full h-11 px-4 rounded-xl bg-red-50 text-sm font-semibold text-red-600 hover:bg-red-100 flex items-center gap-2"
              >
                <Trash2 size={15} />
                <span>{t.profile.clearAllData}</span>
              </button>
            </div>

            {settingsNotice && (
              <p className="text-xs font-medium text-[#141414] text-center">{settingsNotice}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
