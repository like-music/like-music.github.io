import { AppNotification, Language, ListeningLog, Playlist, Track, UserProfile } from '../types/music';

const DB_NAME = 'like_music_offline_db';
const DB_VERSION = 1;

const STORE_FILES = 'mediaFiles';
const STORE_TRACKS = 'tracks';
const STORE_PLAYLISTS = 'playlists';
const STORE_LOGS = 'listeningLogs';
const STORE_META = 'meta';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_FILES)) {
          db.createObjectStore(STORE_FILES);
        }
        if (!db.objectStoreNames.contains(STORE_TRACKS)) {
          db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_PLAYLISTS)) {
          db.createObjectStore(STORE_PLAYLISTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_LOGS)) {
          db.createObjectStore(STORE_LOGS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB open error'));
      request.onblocked = () => reject(new Error('IndexedDB blocked'));
    } catch (err) {
      reject(err);
    }
  });
}

function reqPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveMediaBlob(trackId: string, blob: Blob): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_FILES, 'readwrite');
  await reqPromise(tx.objectStore(STORE_FILES).put(blob, trackId));
  db.close();
}

export async function getMediaBlob(trackId: string): Promise<Blob | undefined> {
  const db = await openDB();
  const tx = db.transaction(STORE_FILES, 'readonly');
  const blob = await reqPromise(tx.objectStore(STORE_FILES).get(trackId));
  db.close();
  return blob as Blob | undefined;
}

export async function deleteMediaBlob(trackId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_FILES, 'readwrite');
  await reqPromise(tx.objectStore(STORE_FILES).delete(trackId));
  db.close();
}

export async function getAllTracks(): Promise<Track[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_TRACKS, 'readonly');
  const tracks = (await reqPromise(tx.objectStore(STORE_TRACKS).getAll())) as Track[];
  db.close();
  return tracks.sort((a, b) => b.addedAt - a.addedAt);
}

export async function saveTrack(track: Track): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_TRACKS, 'readwrite');
  await reqPromise(tx.objectStore(STORE_TRACKS).put(track));
  db.close();
}

export async function deleteTrackRecord(trackId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_TRACKS, STORE_FILES], 'readwrite');
  tx.objectStore(STORE_TRACKS).delete(trackId);
  tx.objectStore(STORE_FILES).delete(trackId);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getAllPlaylists(): Promise<Playlist[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_PLAYLISTS, 'readonly');
  const playlists = (await reqPromise(tx.objectStore(STORE_PLAYLISTS).getAll())) as Playlist[];
  db.close();
  return playlists.sort((a, b) => b.createdAt - a.createdAt);
}

export async function savePlaylist(playlist: Playlist): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_PLAYLISTS, 'readwrite');
  await reqPromise(tx.objectStore(STORE_PLAYLISTS).put(playlist));
  db.close();
}

export async function deletePlaylistRecord(playlistId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_PLAYLISTS, 'readwrite');
  await reqPromise(tx.objectStore(STORE_PLAYLISTS).delete(playlistId));
  db.close();
}

export async function getAllListeningLogs(): Promise<ListeningLog[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_LOGS, 'readonly');
  const logs = (await reqPromise(tx.objectStore(STORE_LOGS).getAll())) as ListeningLog[];
  db.close();
  return logs.sort((a, b) => a.timestamp - b.timestamp);
}

export async function saveListeningLog(log: ListeningLog): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_LOGS, 'readwrite');
  await reqPromise(tx.objectStore(STORE_LOGS).put(log));
  db.close();
}

export async function clearListeningLogsStore(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_LOGS, 'readwrite');
  await reqPromise(tx.objectStore(STORE_LOGS).clear());
  db.close();
}

export async function clearAllAppData(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_FILES, STORE_TRACKS, STORE_PLAYLISTS, STORE_LOGS], 'readwrite');
  tx.objectStore(STORE_FILES).clear();
  tx.objectStore(STORE_TRACKS).clear();
  tx.objectStore(STORE_PLAYLISTS).clear();
  tx.objectStore(STORE_LOGS).clear();
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getMetaValue<T>(key: string, fallback: T): Promise<T> {
  const db = await openDB();
  const tx = db.transaction(STORE_META, 'readonly');
  const val = await reqPromise(tx.objectStore(STORE_META).get(key));
  db.close();
  return val !== undefined ? (val as T) : fallback;
}

export async function setMetaValue<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_META, 'readwrite');
  await reqPromise(tx.objectStore(STORE_META).put(value, key));
  db.close();
}

export function getSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem('like_music_lang');
    if (saved === 'tr' || saved === 'en' || saved === 'de') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'tr';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem('like_music_lang', lang);
  } catch {
    // ignore
  }
}

export async function getInitialAppState() {
  const [tracks, playlists, logs, profile, recentSearches, notifications] = await Promise.all([
    getAllTracks(),
    getAllPlaylists(),
    getAllListeningLogs(),
    getMetaValue<UserProfile | null>('userProfile', null),
    getMetaValue<string[]>('recentSearches', []),
    getMetaValue<AppNotification[]>('notifications', []),
  ]);

  const resolvedProfile: UserProfile = profile ?? {
    displayName: 'Müziksever',
    handle: '@muziksever',
    joinedAt: Date.now(),
  };

  if (!profile) {
    await setMetaValue('userProfile', resolvedProfile);
  }

  return {
    tracks,
    playlists,
    logs,
    profile: resolvedProfile,
    recentSearches,
    notifications,
  };
}
