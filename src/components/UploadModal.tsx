import { useRef, useState } from 'react';
import { Check, Film, ImagePlus, Music, Upload, X } from 'lucide-react';
import { MediaType, Track, TrackCategory } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import {
  extractMediaDuration,
  extractWaveformPeaks,
  formatTimeMMSS,
  readFileAsDataUrl,
} from '../utils/waveform';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTrack: (payload: {
    file: File;
    title: string;
    artist: string;
    folder: string;
    category: TrackCategory;
    mediaType: MediaType;
    duration: number;
    waveformPeaks: number[];
    coverDataUrl?: string;
  }) => Promise<void>;
  t: TranslationSchema;
  existingFolders: string[];
}

const ACCEPTED_MEDIA_TYPES =
  'audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/flac,video/mp4,video/webm,video/quicktime,.mp3,.wav,.m4a,.mp4,.ogg,.flac,.webm,.mov';

export function UploadModal({
  isOpen,
  onClose,
  onSaveTrack,
  t,
  existingFolders,
}: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [detectedDuration, setDetectedDuration] = useState<number>(0);
  const [mediaType, setMediaType] = useState<MediaType>('audio');
  const [category, setCategory] = useState<TrackCategory>('music');
  const [songName, setSongName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [folderName, setFolderName] = useState('Downloads');
  const [coverDataUrl, setCoverDataUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setSelectedFile(null);
    setDetectedDuration(0);
    setMediaType('audio');
    setCategory('music');
    setSongName('');
    setArtistName('');
    setFolderName('Downloads');
    setCoverDataUrl(undefined);
    setErrorMsg(null);
    setIsSaving(false);
  };

  const handleClose = () => {
    if (isSaving) return;
    resetForm();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(lower);
    const isVideo =
      file.type.startsWith('video/') ||
      /\.(mp4|webm|mov)$/i.test(lower);

    if (!isAudio && !isVideo) {
      setErrorMsg(t.upload.invalidFileError);
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);

    const resolvedType: MediaType = isVideo ? 'video' : 'audio';
    setMediaType(resolvedType);
    if (resolvedType === 'video') {
      setCategory('video');
      setFolderName('Videos');
    } else {
      setCategory('music');
    }

    const dur = await extractMediaDuration(file);
    setDetectedDuration(dur);
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const img = e.target.files?.[0];
    if (!img) return;
    try {
      const dataUrl = await readFileAsDataUrl(img);
      setCoverDataUrl(dataUrl);
    } catch {
      // ignore invalid cover read
    }
  };

  const canSave =
    Boolean(selectedFile) &&
    songName.trim().length > 0 &&
    artistName.trim().length > 0 &&
    !isSaving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || !selectedFile) return;

    setIsSaving(true);
    try {
      const peaks = await extractWaveformPeaks(selectedFile);
      await onSaveTrack({
        file: selectedFile,
        title: songName.trim(),
        artist: artistName.trim(),
        folder: folderName.trim() || 'Downloads',
        category: mediaType === 'video' ? 'video' : category,
        mediaType,
        duration: detectedDuration,
        waveformPeaks: peaks,
        coverDataUrl,
      });
      resetForm();
      onClose();
    } catch {
      setErrorMsg(t.upload.invalidFileError);
      setIsSaving(false);
    }
  };

  const suggestedFolders = Array.from(
    new Set(['Downloads', 'Music', 'Recordings', 'Videos', ...existingFolders])
  ).slice(0, 5);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Sheet Drag Handle on mobile */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-black/15" />
        </div>

        <div className="px-6 pt-4 pb-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 id="upload-modal-title" className="font-display text-xl font-bold text-[#141414]">
                {t.upload.title}
              </h2>
              <p className="text-xs text-[#6e6e73] mt-0.5">{t.upload.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t.common.close}
              className="w-10 h-10 rounded-full bg-[#F4F4F6] text-[#141414] flex items-center justify-center hover:bg-black/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mandatory File Picker */}
            <div>
              <label className="block text-xs font-semibold text-[#141414] mb-1.5">
                {t.upload.selectFileLabel}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_MEDIA_TYPES}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`w-full rounded-2xl border p-4 flex items-center gap-3.5 text-left transition-colors ${
                  selectedFile
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-[#F4F4F6] text-[#141414] border-black/10 hover:bg-black/[0.06]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedFile ? 'bg-white/15 text-white' : 'bg-white text-[#141414]'
                  }`}
                >
                  {selectedFile ? (
                    mediaType === 'video' ? (
                      <Film size={20} />
                    ) : (
                      <Music size={20} />
                    )
                  ) : (
                    <Upload size={20} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">
                    {selectedFile ? selectedFile.name : t.upload.selectFileButton}
                  </p>
                  <p
                    className={`text-xs truncate mt-0.5 ${
                      selectedFile ? 'text-white/70' : 'text-[#6e6e73]'
                    }`}
                  >
                    {selectedFile
                      ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · ${formatTimeMMSS(
                          detectedDuration
                        )} · ${t.upload.changeFileButton}`
                      : t.upload.supportedFormats}
                  </p>
                </div>
                {selectedFile && <Check size={18} className="text-white shrink-0" />}
              </button>
              {errorMsg && <p className="text-xs text-red-600 mt-1.5 font-medium">{errorMsg}</p>}
            </div>

            {/* Required Song Name */}
            <div>
              <label htmlFor="song-name-input" className="block text-xs font-semibold text-[#141414] mb-1.5">
                {t.upload.songNameLabel}
              </label>
              <input
                id="song-name-input"
                type="text"
                required
                value={songName}
                onChange={(e) => setSongName(e.target.value)}
                placeholder={t.upload.songNamePlaceholder}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] placeholder:text-[#8e8e93] border border-transparent focus:border-[#141414] focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* Required Artist Name */}
            <div>
              <label htmlFor="artist-name-input" className="block text-xs font-semibold text-[#141414] mb-1.5">
                {t.upload.artistNameLabel}
              </label>
              <input
                id="artist-name-input"
                type="text"
                required
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder={t.upload.artistNamePlaceholder}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] placeholder:text-[#8e8e93] border border-transparent focus:border-[#141414] focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* Folder & Category Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="folder-name-input" className="block text-xs font-semibold text-[#141414] mb-1.5">
                  {t.upload.folderLabel}
                </label>
                <input
                  id="folder-name-input"
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder={t.upload.folderPlaceholder}
                  list="folder-suggestions"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] placeholder:text-[#8e8e93] border border-transparent focus:border-[#141414] focus:bg-white focus:outline-none transition-colors"
                />
                <datalist id="folder-suggestions">
                  {suggestedFolders.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#141414] mb-1.5">
                  {t.upload.categoryLabel}
                </span>
                {mediaType === 'video' ? (
                  <div className="h-11 px-3.5 rounded-xl bg-[#F4F4F6] flex items-center text-sm font-medium text-[#141414]">
                    {t.upload.categoryVideo}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F4F6] rounded-xl h-11">
                    <button
                      type="button"
                      onClick={() => setCategory('music')}
                      className={`text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        category === 'music'
                          ? 'bg-white text-[#141414] shadow-xs'
                          : 'text-[#6e6e73] hover:text-[#141414]'
                      }`}
                    >
                      {t.upload.categoryMusic}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory('voice')}
                      className={`text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        category === 'voice'
                          ? 'bg-white text-[#141414] shadow-xs'
                          : 'text-[#6e6e73] hover:text-[#141414]'
                      }`}
                    >
                      {t.upload.categoryVoice}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Optional Cover Image Picker */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-[#141414]">{t.upload.coverLabel}</span>
                <span className="text-[11px] text-[#8e8e93]">{t.upload.coverOptional}</span>
              </div>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
              />
              <div className="flex items-center gap-3">
                {coverDataUrl ? (
                  <img
                    src={coverDataUrl}
                    alt="Cover preview"
                    className="w-14 h-14 rounded-xl object-cover grayscale border border-black/10"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#F4F4F6] flex items-center justify-center text-[#8e8e93]">
                    <ImagePlus size={20} />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-[#F4F4F6] text-xs font-semibold text-[#141414] hover:bg-black/10 transition-colors"
                  >
                    {t.upload.chooseCover}
                  </button>
                  {coverDataUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverDataUrl(undefined)}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-[#6e6e73] hover:text-[#141414]"
                    >
                      {t.upload.removeCover}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Validation helper */}
            {!canSave && (
              <p className="text-[11px] text-[#6e6e73]">{t.upload.requiredNotice}</p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 h-12 rounded-2xl bg-[#F4F4F6] text-sm font-semibold text-[#141414] hover:bg-black/10 transition-colors"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={!canSave}
                className={`flex-1 h-12 rounded-2xl text-sm font-semibold transition-all ${
                  canSave
                    ? 'bg-[#141414] text-white hover:bg-black active:scale-[0.99]'
                    : 'bg-[#E5E5EA] text-[#8E8E93] cursor-not-allowed'
                }`}
              >
                {isSaving ? '...' : t.common.save}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface EditTrackModalProps {
  track: Track | null;
  onClose: () => void;
  onSaveEdit: (trackId: string, updates: { title: string; artist: string; folder: string }) => void;
  t: TranslationSchema;
}

export function EditTrackModal({ track, onClose, onSaveEdit, t }: EditTrackModalProps) {
  const [title, setTitle] = useState(track?.title ?? '');
  const [artist, setArtist] = useState(track?.artist ?? '');
  const [folder, setFolder] = useState(track?.folder ?? 'Downloads');

  if (!track) return null;

  const canSave = title.trim().length > 0 && artist.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-bold text-[#141414]">{t.library.editTrack}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-full bg-[#F4F4F6] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSave) return;
            onSaveEdit(track.id, {
              title: title.trim(),
              artist: artist.trim(),
              folder: folder.trim() || 'Downloads',
            });
            onClose();
          }}
          className="space-y-3.5"
        >
          <div>
            <label className="block text-xs font-semibold text-[#141414] mb-1">
              {t.upload.songNameLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141414] mb-1">
              {t.upload.artistNameLabel}
            </label>
            <input
              type="text"
              required
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141414] mb-1">
              {t.upload.folderLabel}
            </label>
            <input
              type="text"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-2xl bg-[#F4F4F6] text-sm font-semibold text-[#141414]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="flex-1 h-11 rounded-2xl bg-[#141414] text-sm font-semibold text-white disabled:bg-[#E5E5EA] disabled:text-[#8e8e93]"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
