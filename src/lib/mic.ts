export const VOICE_RECORDING_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: 1,
  },
};

export const DEFAULT_MIC_IDLE_MS = 45_000;

export interface AcquireMicOptions {
  getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  idleMs?: number;
}

let warmStream: MediaStream | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let inUseCount = 0;
let lifecycleBound = false;

function clearIdleTimer(): void {
  if (idleTimer !== null) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function isStreamLive(stream: MediaStream | null): stream is MediaStream {
  return Boolean(
    stream &&
      stream.active &&
      stream.getAudioTracks().some((track) => track.readyState === 'live'),
  );
}

function bindLifecycleCleanup(): void {
  if (lifecycleBound || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  lifecycleBound = true;
  window.addEventListener('pagehide', releaseWarmMicStream);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      releaseWarmMicStream();
    }
  });
}

function isOverconstrainedOrTypeError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  if (typeof err === 'object' && err !== null && 'name' in err) {
    const name = String((err as { name: unknown }).name);
    return name === 'OverconstrainedError' || name === 'TypeError';
  }
  return false;
}

export async function acquireMicStream(options?: AcquireMicOptions): Promise<MediaStream> {
  clearIdleTimer();
  bindLifecycleCleanup();

  if (isStreamLive(warmStream)) {
    inUseCount += 1;
    return warmStream;
  }

  warmStream = null;
  const getUserMedia =
    options?.getUserMedia ??
    ((constraints: MediaStreamConstraints) => navigator.mediaDevices.getUserMedia(constraints));

  let stream: MediaStream;
  try {
    stream = await getUserMedia(VOICE_RECORDING_CONSTRAINTS);
  } catch (err) {
    if (!isOverconstrainedOrTypeError(err)) throw err;
    stream = await getUserMedia({ audio: true });
  }

  const onTrackEnded = () => {
    if (warmStream === stream && !isStreamLive(stream)) {
      warmStream = null;
      clearIdleTimer();
    }
  };
  for (const track of stream.getAudioTracks()) {
    track.addEventListener?.('ended', onTrackEnded);
  }

  clearIdleTimer();
  warmStream = stream;
  inUseCount += 1;
  return stream;
}

export function releaseMicLease(idleMs = DEFAULT_MIC_IDLE_MS): void {
  inUseCount = Math.max(0, inUseCount - 1);
  if (inUseCount === 0 && warmStream) {
    clearIdleTimer();
    idleTimer = setTimeout(() => {
      releaseWarmMicStream();
    }, idleMs);
    if (typeof idleTimer === 'object' && idleTimer !== null && 'unref' in idleTimer) {
      (idleTimer as { unref?: () => void }).unref?.();
    }
  }
}

export function releaseWarmMicStream(): void {
  clearIdleTimer();
  inUseCount = 0;
  const stream = warmStream;
  warmStream = null;
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
}
