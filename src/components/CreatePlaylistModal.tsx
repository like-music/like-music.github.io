import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Track } from '../types/music';
import { TranslationSchema } from '../i18n/translations';
import { TrackArtwork } from './TrackArtwork';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  tracks: Track[];
  onClose: () => void;
  onCreate: (name: string, trackIds: string[]) => void;
  t: TranslationSchema;
}

export function CreatePlaylistModal({
  isOpen,
  tracks,
  onClose,
  onCreate,
  t,
}: CreatePlaylistModalProps) {
  const [name, setName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const toggleTrack = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const canCreate = name.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;
    onCreate(name.trim(), selectedIds);
    setName('');
    setSelectedIds([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-playlist-title"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] max-h-[88vh] flex flex-col shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-black/[0.06] flex items-center justify-between">
          <h2 id="create-playlist-title" className="font-display text-lg font-bold text-[#141414]">
            {t.playlistModal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-full bg-[#F4F4F6] text-[#141414] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
            <div>
              <label htmlFor="playlist-name-input" className="block text-xs font-semibold text-[#141414] mb-1.5">
                {t.playlistModal.nameLabel}
              </label>
              <input
                id="playlist-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.playlistModal.namePlaceholder}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F4F4F6] text-sm text-[#141414] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#141414]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#141414] mb-2">
                {t.playlistModal.selectTracksLabel}
              </p>
              {tracks.length === 0 ? (
                <p className="text-xs text-[#6e6e73] py-4 text-center bg-[#F4F4F6] rounded-xl">
                  {t.library.noSongsAvailable}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {tracks.map((track) => {
                    const checked = selectedIds.includes(track.id);
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => toggleTrack(track.id)}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left transition-colors ${
                          checked ? 'bg-[#141414] text-white' : 'bg-[#F4F4F6] text-[#141414] hover:bg-black/[0.06]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <TrackArtwork track={track} size="xs" darkSurface={checked} />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{track.title}</p>
                            <p className={`text-[11px] truncate ${checked ? 'text-white/65' : 'text-[#6e6e73]'}`}>
                              {track.artist}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                            checked ? 'bg-white text-[#141414] border-white' : 'border-black/25'
                          }`}
                        >
                          {checked && <Check size={12} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-black/[0.06] flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-2xl bg-[#F4F4F6] text-sm font-semibold text-[#141414]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={!canCreate}
              className="flex-1 h-11 rounded-2xl bg-[#141414] text-sm font-semibold text-white disabled:bg-[#E5E5EA] disabled:text-[#8e8e93]"
            >
              {t.playlistModal.createButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
