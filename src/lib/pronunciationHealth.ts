export interface PronunciationHealth {
  ready: boolean;
  loading: boolean;
  pythonAvailable: boolean;
  ffmpegAvailable: boolean;
  modelCached: boolean;
  messageEs: string;
  backend?: string;
  modelLabel?: string;
}

type HealthListener = (health: PronunciationHealth | null) => void;

let snapshot: PronunciationHealth | null = null;
let inflightPromise: Promise<PronunciationHealth | null> | null = null;
let inflightSeq = 0;
let storeEpoch = 0;
let stateSeq = 0;
const listeners = new Set<HealthListener>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function getPronunciationHealthSnapshot(): PronunciationHealth | null {
  return snapshot;
}

export function subscribePronunciationHealth(listener: HealthListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function fetchPronunciationHealth(options?: {
  force?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<PronunciationHealth | null> {
  const force = options?.force ?? false;
  if (!force && snapshot !== null) {
    return Promise.resolve(snapshot);
  }
  if (!force && inflightPromise !== null) {
    return inflightPromise;
  }

  const fetchFn = options?.fetchImpl ?? fetch;
  const rawTimeoutMs =
    options?.timeoutMs !== undefined ? options.timeoutMs : force ? 1500 : undefined;
  const effectiveTimeoutMs =
    typeof rawTimeoutMs === 'number' && Number.isFinite(rawTimeoutMs) && rawTimeoutMs > 0
      ? rawTimeoutMs
      : undefined;
  const epoch = storeEpoch;
  const seq = ++stateSeq;
  inflightSeq = seq;

  const promise = (async () => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    try {
      const controller =
        effectiveTimeoutMs !== undefined && typeof AbortController !== 'undefined'
          ? new AbortController()
          : null;
      const fetchPromise = controller
        ? fetchFn('/api/pronunciation/health', { signal: controller.signal })
        : fetchFn('/api/pronunciation/health');

      const res = await (effectiveTimeoutMs !== undefined
        ? new Promise<Response | null>((resolve, reject) => {
            let timedOut = false;
            timerId = setTimeout(() => {
              timedOut = true;
              controller?.abort();
              resolve(null);
            }, effectiveTimeoutMs);
            fetchPromise.then(resolve, (err) => {
              if (timedOut) {
                resolve(null);
              } else {
                reject(err);
              }
            });
          })
        : fetchPromise);

      if (!res || !res.ok) {
        return epoch === storeEpoch ? snapshot : null;
      }
      const data = (await res.json()) as PronunciationHealth;
      if (epoch === storeEpoch && seq >= stateSeq) {
        snapshot = data;
        notifyListeners();
      }
      return epoch === storeEpoch ? snapshot : data;
    } catch {
      return epoch === storeEpoch ? snapshot : null;
    } finally {
      if (timerId !== null) {
        clearTimeout(timerId);
      }
      if (epoch === storeEpoch && inflightSeq === seq) {
        inflightPromise = null;
      }
    }
  })();

  inflightPromise = promise;
  return promise;
}

export function markPronunciationWarm(): void {
  if (snapshot === null) return;
  stateSeq += 1;
  snapshot = { ...snapshot, ready: true, loading: false };
  notifyListeners();
}

export function resetPronunciationHealthStore(): void {
  storeEpoch += 1;
  stateSeq = 0;
  inflightSeq = 0;
  snapshot = null;
  inflightPromise = null;
  listeners.clear();
}
