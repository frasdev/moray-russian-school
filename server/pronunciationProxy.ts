import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const MAX_AUDIO_BYTES = 6 * 1024 * 1024;
const MAX_JSON_BODY_BYTES = 9 * 1024 * 1024;
const MAX_TARGET_TEXT_CHARS = 500;
const MAX_PENDING_QUEUE = 8;
const ALLOWED_AUDIO_EXTS = new Set(['.mp3', '.wav', '.ogg', '.webm', '.m4a']);
const COLD_TIMEOUT_MS = 90_000;
const WARM_TIMEOUT_MS = 25_000;
export const DEFAULT_IDLE_TTL_MS = 10 * 60_000;
export const MAX_IDLE_TTL_MS = 2_147_483_647;

export type AsrBackend = 'whisper-onnx' | 'whisper-transformers';

export interface PronunciationRequestData {
  audioBuffer: Buffer;
  ext: string;
  targetTextRu: string;
  targetAudioUrl?: string;
}

export interface PronunciationHttpResult {
  status: number;
  body: Record<string, unknown>;
}

export interface PronunciationHealthOptions {
  repoRoot?: string;
  ffmpegAvailable?: boolean;
}

function getRepoRoot(overrideRoot?: string): string {
  return overrideRoot ? path.resolve(overrideRoot) : process.cwd();
}

function findVenvPython(repoRoot: string, venvName: string): string | null {
  const winExe = path.join(repoRoot, 'scripts', 'tts', venvName, 'Scripts', 'python.exe');
  if (fs.existsSync(winExe)) return winExe;
  const posixExe = path.join(repoRoot, 'scripts', 'tts', venvName, 'bin', 'python');
  if (fs.existsSync(posixExe)) return posixExe;
  return null;
}

function getPythonExePath(repoRoot: string): string {
  return (
    findVenvPython(repoRoot, '.venv-eval') ??
    findVenvPython(repoRoot, '.venv') ??
    path.join(
      repoRoot,
      'scripts',
      'tts',
      '.venv-eval',
      process.platform === 'win32' ? 'Scripts' : 'bin',
      process.platform === 'win32' ? 'python.exe' : 'python',
    )
  );
}

function getHfCacheEntries(repoRoot: string): string[] {
  const cacheDir = path.join(repoRoot, 'scripts', 'tts', 'models', 'hf_cache');
  if (!fs.existsSync(cacheDir)) return [];
  try {
    return fs.readdirSync(cacheDir);
  } catch {
    return [];
  }
}

export function resolveAsrBackend(repoRoot: string): AsrBackend {
  const envBackend = process.env.MORAY_ASR_BACKEND?.trim().toLowerCase();
  if (envBackend === 'whisper-onnx' || envBackend === 'whisper-transformers') {
    return envBackend;
  }
  if (findVenvPython(repoRoot, '.venv-eval') !== null) {
    return 'whisper-onnx';
  }
  if (getHfCacheEntries(repoRoot).some((name) => name.includes('onnx-community--whisper-small'))) {
    return 'whisper-onnx';
  }
  return 'whisper-transformers';
}

export function isModelCached(
  repoRoot: string,
  backend: AsrBackend = resolveAsrBackend(repoRoot),
): boolean {
  const entries = getHfCacheEntries(repoRoot);
  if (backend === 'whisper-onnx') {
    return entries.some((name) => name.includes('onnx-community--whisper-small'));
  }
  return entries.some(
    (name) => name.includes('whisper-small') && !name.includes('onnx-community'),
  );
}

let cachedFfmpegAvailable: boolean | null = null;
function checkFfmpegAvailable(): boolean {
  if (cachedFfmpegAvailable !== null) return cachedFfmpegAvailable;
  const res = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', timeout: 2500 });
  cachedFfmpegAvailable = res.status === 0;
  return cachedFfmpegAvailable;
}

function inferAudioExt(mimeType?: string): string {
  const lower = (mimeType ?? '').toLowerCase();
  if (lower.includes('ogg')) return '.ogg';
  if (lower.includes('wav')) return '.wav';
  if (lower.includes('mp4') || lower.includes('m4a')) return '.m4a';
  if (lower.includes('mpeg') || lower.includes('mp3')) return '.mp3';
  return '.webm';
}

export function resolveSafeTargetAudioPath(
  targetAudioUrl: string | undefined,
  publicAudioRoot: string,
): string | null {
  if (typeof targetAudioUrl !== 'string') return null;
  const trimmed = targetAudioUrl.trim();
  if (!trimmed || trimmed.includes('\\') || trimmed.includes('\0') || trimmed.includes('..')) {
    return null;
  }
  if (/^[a-zA-Z]:/.test(trimmed) || !trimmed.startsWith('/audio/')) {
    return null;
  }

  const relPath = trimmed.slice('/audio/'.length);
  if (!relPath || relPath.startsWith('/')) return null;

  const ext = path.extname(relPath).toLowerCase();
  if (!ALLOWED_AUDIO_EXTS.has(ext)) return null;

  const rootResolved = path.resolve(publicAudioRoot);
  const fullPath = path.resolve(rootResolved, relPath);
  const rootPrefix = rootResolved + path.sep;
  const cmpFull = process.platform === 'win32' ? fullPath.toLowerCase() : fullPath;
  const cmpPrefix = process.platform === 'win32' ? rootPrefix.toLowerCase() : rootPrefix;
  if (!cmpFull.startsWith(cmpPrefix)) {
    return null;
  }
  return fullPath;
}

export function validatePronunciationPayload(raw: unknown):
  | { ok: true; data: PronunciationRequestData }
  | { ok: false; status: number; code: string; message: string } {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      status: 400,
      code: 'invalid_payload',
      message: 'El cuerpo de la petición debe ser un objeto JSON.',
    };
  }

  const candidate = raw as Record<string, unknown>;
  const rawBase64 = typeof candidate.audioBase64 === 'string' ? candidate.audioBase64.trim() : '';
  const targetTextRu =
    typeof candidate.targetTextRu === 'string' ? candidate.targetTextRu.trim() : '';

  if (!rawBase64) {
    return {
      ok: false,
      status: 400,
      code: 'missing_audio',
      message: 'Falta el audio grabado en base64.',
    };
  }
  if (!targetTextRu) {
    return {
      ok: false,
      status: 400,
      code: 'missing_target_text',
      message: 'Falta la frase objetivo en ruso (targetTextRu).',
    };
  }
  if (targetTextRu.length > MAX_TARGET_TEXT_CHARS) {
    return {
      ok: false,
      status: 400,
      code: 'target_text_too_long',
      message: `La frase objetivo supera el límite de ${MAX_TARGET_TEXT_CHARS} caracteres.`,
    };
  }

  const base64Body = rawBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
  const padding = base64Body.endsWith('==') ? 2 : base64Body.endsWith('=') ? 1 : 0;
  const estimatedBytes = Math.ceil((base64Body.length * 3) / 4) - padding;
  if (estimatedBytes > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'audio_too_large',
      message: 'El audio supera el límite máximo de 6 MB.',
    };
  }
  const audioBuffer = Buffer.from(base64Body, 'base64');
  if (audioBuffer.length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'empty_audio',
      message: 'El audio grabado está vacío o no es base64 válido.',
    };
  }
  if (audioBuffer.length > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'audio_too_large',
      message: 'El audio supera el límite máximo de 6 MB.',
    };
  }

  const mimeType = typeof candidate.mimeType === 'string' ? candidate.mimeType : undefined;
  const targetAudioUrl =
    typeof candidate.targetAudioUrl === 'string' ? candidate.targetAudioUrl : undefined;

  return {
    ok: true,
    data: {
      audioBuffer,
      ext: inferAudioExt(mimeType),
      targetTextRu,
      targetAudioUrl,
    },
  };
}

interface WorkerState {
  proc: ChildProcessWithoutNullStreams | null;
  rl: readline.Interface | null;
  stderrRl: readline.Interface | null;
  stderrLines: string[];
  warm: boolean;
  loading: boolean;
  pendingCount: number;
  queue: Promise<void>;
  lineWaiters: Array<{
    resolve: (line: string) => void;
    reject: (err: Error) => void;
  }>;
}

const worker: WorkerState = {
  proc: null,
  rl: null,
  stderrRl: null,
  stderrLines: [],
  warm: false,
  loading: false,
  pendingCount: 0,
  queue: Promise.resolve(),
  lineWaiters: [],
};

let configuredIdleTtlMs = DEFAULT_IDLE_TTL_MS;
let idleTimer: ReturnType<typeof setTimeout> | null = null;

export function setPronunciationIdleTtlMs(ms: number): void {
  if (!Number.isFinite(ms) || ms <= 0) {
    throw new RangeError('Idle TTL must be a finite positive number.');
  }
  configuredIdleTtlMs = Math.min(MAX_IDLE_TTL_MS, Math.max(1, Math.floor(ms)));
}

function clearIdleTimer(): void {
  if (idleTimer !== null) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function armIdleTimer(expectedProc: ChildProcessWithoutNullStreams): void {
  clearIdleTimer();
  if (
    worker.proc !== expectedProc ||
    worker.loading ||
    worker.pendingCount > 0 ||
    worker.lineWaiters.length > 0
  ) {
    return;
  }
  idleTimer = setTimeout(() => {
    idleTimer = null;
    if (
      worker.proc !== expectedProc ||
      worker.loading ||
      worker.pendingCount > 0 ||
      worker.lineWaiters.length > 0
    ) {
      return;
    }
    resetWorker(new Error('Evaluador detenido por inactividad.'), expectedProc, {
      graceful: true,
    });
  }, configuredIdleTtlMs);
  idleTimer.unref();
}

function formatWorkerError(baseMessage: string): string {
  const tail = worker.stderrLines.slice(-5).join(' | ');
  return tail ? `${baseMessage} (${tail})` : baseMessage;
}

function resetWorker(
  err?: Error,
  expectedProc?: ChildProcessWithoutNullStreams,
  opts?: { graceful?: boolean },
): void {
  if (expectedProc && worker.proc !== expectedProc) {
    return;
  }
  clearIdleTimer();
  const waiters = worker.lineWaiters.splice(0, worker.lineWaiters.length);
  for (const w of waiters) {
    w.reject(err ?? new Error(formatWorkerError('El proceso evaluador de pronunciación se cerró inesperadamente.')));
  }
  worker.rl?.close();
  worker.rl = null;
  worker.stderrRl?.close();
  worker.stderrRl = null;
  if (worker.proc && !worker.proc.killed) {
    const procToStop = worker.proc;
    try {
      procToStop.stdin.end();
    } catch {
      // stdin already closed
    }
    if (!opts?.graceful) {
      procToStop.kill();
    }
    const forceKillTimer = setTimeout(() => {
      if (procToStop.exitCode === null && procToStop.signalCode === null) {
        procToStop.kill(opts?.graceful ? undefined : 'SIGKILL');
      }
    }, 2000);
    forceKillTimer.unref();
    procToStop.once('exit', () => clearTimeout(forceKillTimer));
  }
  worker.proc = null;
  worker.warm = false;
  worker.loading = false;
}

export function shutdownPronunciationWorker(): void {
  resetWorker(new Error('Servidor Vite detenido.'), undefined, { graceful: true });
}

function ensureWorker(repoRoot: string): ChildProcessWithoutNullStreams {
  clearIdleTimer();
  if (worker.proc && !worker.proc.killed) {
    return worker.proc;
  }

  const pythonExe = getPythonExePath(repoRoot);
  const scriptPath = path.join(repoRoot, 'scripts', 'tts', 'eval_pronunciation.py');
  const childEnv: NodeJS.ProcessEnv = {
    ...process.env,
    PYTHONUTF8: '1',
    PYTHONIOENCODING: 'utf-8',
  };
  const rawBackend = process.env.MORAY_ASR_BACKEND?.trim().toLowerCase();
  if (rawBackend === 'whisper-onnx' || rawBackend === 'whisper-transformers') {
    childEnv.MORAY_ASR_BACKEND = rawBackend;
  } else {
    delete childEnv.MORAY_ASR_BACKEND;
  }
  const rawQuant = process.env.MORAY_ASR_QUANTIZATION?.trim().toLowerCase();
  if (rawQuant === 'int8' || rawQuant === 'fp32' || rawQuant === 'none') {
    childEnv.MORAY_ASR_QUANTIZATION = rawQuant;
  } else {
    delete childEnv.MORAY_ASR_QUANTIZATION;
  }

  worker.loading = true;
  worker.warm = false;
  worker.stderrLines = [];

  const proc = spawn(pythonExe, [scriptPath, '--server'], {
    cwd: repoRoot,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: childEnv,
  });
  const rl = readline.createInterface({ input: proc.stdout });
  const stderrRl = readline.createInterface({ input: proc.stderr });

  stderrRl.on('line', (line) => {
    if (worker.proc !== proc) return;
    const trimmed = line.trim();
    if (!trimmed) return;
    worker.stderrLines.push(trimmed);
    if (worker.stderrLines.length > 20) {
      worker.stderrLines.shift();
    }
  });

  rl.on('line', (line) => {
    if (worker.proc !== proc) return;
    worker.warm = true;
    worker.loading = false;
    const waiter = worker.lineWaiters.shift();
    if (waiter) waiter.resolve(line);
  });

  proc.stdin.on('error', (err) => {
    if (worker.proc !== proc) return;
    resetWorker(new Error(formatWorkerError(`Error al escribir al evaluador Python: ${err.message}`)), proc);
  });

  proc.on('error', (err) => {
    if (worker.proc !== proc) return;
    resetWorker(new Error(formatWorkerError(`Error en el evaluador Python: ${err.message}`)), proc);
  });
  proc.on('exit', (code) => {
    if (worker.proc !== proc) return;
    resetWorker(new Error(formatWorkerError(`El evaluador Python terminó con código ${code ?? 'desconocido'}.`)), proc);
  });

  worker.proc = proc;
  worker.rl = rl;
  worker.stderrRl = stderrRl;
  return proc;
}

function sendWorkerRequest(
  repoRoot: string,
  payload: { audioPath: string; targetTextRu: string; targetAudioPath: string | null },
): Promise<Record<string, unknown>> {
  const run = worker.queue.then(
    () =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        const timeoutMs = worker.warm ? WARM_TIMEOUT_MS : COLD_TIMEOUT_MS;
        let proc: ChildProcessWithoutNullStreams;
        try {
          proc = ensureWorker(repoRoot);
        } catch (err) {
          reject(err);
          return;
        }

        const timer = setTimeout(() => {
          const idx = worker.lineWaiters.indexOf(waiter);
          if (idx >= 0) worker.lineWaiters.splice(idx, 1);
          const timeoutErr = new Error(formatWorkerError('Tiempo de espera agotado al evaluar pronunciación.'));
          resetWorker(timeoutErr, proc);
          reject(timeoutErr);
        }, timeoutMs);

        const waiter = {
          resolve: (line: string) => {
            clearTimeout(timer);
            try {
              resolve(JSON.parse(line) as Record<string, unknown>);
            } catch {
              reject(new Error('Respuesta JSON inválida del evaluador Python.'));
            }
          },
          reject: (err: Error) => {
            clearTimeout(timer);
            reject(err);
          },
        };

        worker.lineWaiters.push(waiter);
        proc.stdin.write(JSON.stringify(payload) + '\n');
      }),
  );

  worker.queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function getPronunciationHealth(options?: PronunciationHealthOptions) {
  const repoRoot = getRepoRoot(options?.repoRoot);
  const pythonAvailable = fs.existsSync(getPythonExePath(repoRoot));
  const ffmpegAvailable = options?.ffmpegAvailable ?? checkFfmpegAvailable();
  const backend = resolveAsrBackend(repoRoot);
  const modelLabel = backend === 'whisper-onnx' ? 'Whisper ONNX local' : 'Whisper local';
  const modelRepoId =
    backend === 'whisper-onnx' ? 'onnx-community/whisper-small' : 'openai/whisper-small';
  const modelCached = isModelCached(repoRoot, backend);
  const ready = pythonAvailable && ffmpegAvailable && worker.warm;
  const loading = worker.loading;

  let messageEs = `Evaluador ${modelLabel} listo.`;
  if (!pythonAvailable || !ffmpegAvailable) {
    messageEs = 'Falta Python (.venv-eval / .venv) o ffmpeg para evaluar pronunciación en local.';
  } else if (loading) {
    messageEs = `Cargando ${modelLabel}...`;
  } else if (!worker.warm) {
    messageEs = modelCached
      ? `${modelLabel} en caché local; se iniciará al evaluar la primera grabación.`
      : `Evaluador disponible; la primera grabación descargará ${modelRepoId} en caché local.`;
  }

  return {
    ok: true,
    ready,
    loading,
    pythonAvailable,
    ffmpegAvailable,
    modelCached,
    backend,
    modelLabel,
    messageEs,
  };
}

export async function readPronunciationJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_JSON_BODY_BYTES) {
      throw new Error('payload_too_large');
    }
    chunks.push(buf);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export async function handlePronunciationRequest(
  rawBody: unknown,
  repoRootOverride?: string,
): Promise<PronunciationHttpResult> {
  const repoRoot = getRepoRoot(repoRootOverride);
  const pythonAvailable = fs.existsSync(getPythonExePath(repoRoot));
  const ffmpegAvailable = checkFfmpegAvailable();
  if (!pythonAvailable || !ffmpegAvailable) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'pronunciation_unavailable',
        message: 'Falta Python (.venv-eval / .venv) o ffmpeg para evaluar pronunciación en local.',
      },
    };
  }

  const parsed = validatePronunciationPayload(rawBody);
  if (!parsed.ok) {
    return {
      status: parsed.status,
      body: { ok: false, code: parsed.code, message: parsed.message },
    };
  }

  const publicAudioRoot = path.join(repoRoot, 'public', 'audio');
  let targetAudioPath: string | null = null;
  if (parsed.data.targetAudioUrl && parsed.data.targetAudioUrl.trim()) {
    targetAudioPath = resolveSafeTargetAudioPath(parsed.data.targetAudioUrl, publicAudioRoot);
    if (!targetAudioPath) {
      return {
        status: 400,
        body: {
          ok: false,
          code: 'invalid_target_audio',
          message: 'Ruta de audio objetivo no permitida.',
        },
      };
    }
  }

  if (worker.pendingCount >= MAX_PENDING_QUEUE) {
    return {
      status: 429,
      body: {
        ok: false,
        code: 'pronunciation_busy',
        message: 'Hay demasiadas evaluaciones en cola. Espera unos segundos e inténtalo de nuevo.',
      },
    };
  }

  const tmpAudioPath = path.join(
    os.tmpdir(),
    `moray-pron-${randomUUID()}${parsed.data.ext}`,
  );
  worker.pendingCount += 1;
  clearIdleTimer();
  try {
    await fs.promises.writeFile(tmpAudioPath, parsed.data.audioBuffer);
    const result = await sendWorkerRequest(repoRoot, {
      audioPath: tmpAudioPath,
      targetTextRu: parsed.data.targetTextRu,
      targetAudioPath,
    });
    return { status: 200, body: result };
  } catch (err) {
    return {
      status: 502,
      body: {
        ok: false,
        code: 'pronunciation_failed',
        message:
          err instanceof Error ? err.message : 'Error al ejecutar el evaluador de pronunciación.',
      },
    };
  } finally {
    worker.pendingCount = Math.max(0, worker.pendingCount - 1);
    await fs.promises.unlink(tmpAudioPath).catch(() => undefined);
    if (
      worker.pendingCount === 0 &&
      worker.proc &&
      !worker.proc.killed &&
      !worker.loading &&
      worker.lineWaiters.length === 0
    ) {
      armIdleTimer(worker.proc);
    }
  }
}
