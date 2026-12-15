export function formatTimeMMSS(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function buildFallbackWaveform(seedString: string, barCount = 52): number[] {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash * 31 + seedString.charCodeAt(i)) >>> 0;
  }
  const bars: number[] = [];
  for (let i = 0; i < barCount; i++) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const norm = (hash % 1000) / 1000;
    const envelope = Math.sin(((i + 1) / (barCount + 1)) * Math.PI);
    const val = 0.18 + norm * 0.65 * (0.45 + 0.55 * envelope);
    bars.push(Math.min(1, Math.max(0.14, Number(val.toFixed(2)))));
  }
  return bars;
}

export async function extractWaveformPeaks(file: File, barCount = 52): Promise<number[]> {
  // Only decode audio files under 45MB to keep upload snappy and avoid browser OOM
  if (!file.type.startsWith('audio/') || file.size > 45 * 1024 * 1024) {
    return buildFallbackWaveform(file.name + file.size, barCount);
  }

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return buildFallbackWaveform(file.name, barCount);
    }

    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = new AudioCtx();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    const rawData = audioBuffer.getChannelData(0);
    const blockSize = Math.max(1, Math.floor(rawData.length / barCount));
    const peaks: number[] = [];

    for (let i = 0; i < barCount; i++) {
      const start = i * blockSize;
      const end = Math.min(rawData.length, start + blockSize);
      let maxAmp = 0;
      const step = Math.max(1, Math.floor((end - start) / 64));
      for (let j = start; j < end; j += step) {
        const amp = Math.abs(rawData[j]);
        if (amp > maxAmp) maxAmp = amp;
      }
      peaks.push(maxAmp);
    }

    await audioCtx.close();

    const highest = Math.max(...peaks, 0.01);
    return peaks.map((p) => {
      const normalized = p / highest;
      return Math.min(1, Math.max(0.14, Number(normalized.toFixed(2))));
    });
  } catch {
    return buildFallbackWaveform(file.name + file.size, barCount);
  }
}

export async function extractMediaDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');
    const el = document.createElement(isVideo ? 'video' : 'audio');
    el.preload = 'metadata';

    const cleanup = () => {
      URL.revokeObjectURL(url);
    };

    el.onloadedmetadata = () => {
      const dur = Number.isFinite(el.duration) ? el.duration : 0;
      cleanup();
      resolve(dur);
    };

    el.onerror = () => {
      cleanup();
      resolve(0);
    };

    el.src = url;
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
