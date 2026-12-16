import { useEffect, useRef, useState } from 'react';
import { playRussianClip, stopActiveAudio } from '../lib/audio';
import { acquireMicStream, releaseMicLease } from '../lib/mic';
import {
  fetchPronunciationHealth,
  getPronunciationHealthSnapshot,
  markPronunciationWarm,
  subscribePronunciationHealth,
  type PronunciationHealth,
} from '../lib/pronunciationHealth';
import { MicIcon, RetryIcon, SpeakerIcon, StopIcon } from './Icons';

interface WordFeedbackItem {
  expected: string;
  heard?: string;
  status: 'match' | 'close' | 'missing';
}

interface PronunciationEvalResponse {
  ok: boolean;
  code?: string;
  messageEs?: string;
  message?: string;
  scorePct?: number;
  asrScorePct?: number;
  acousticScorePct?: number;
  heardRu?: string;
  wordFeedback?: WordFeedbackItem[];
  verdictEs?: string;
  tipEs?: string;
  paceNoteEs?: string;
}

interface PronunciationRecorderProps {
  targetTextRu: string;
  targetLabel?: string;
  contextLabel?: string;
  targetAudioUrl?: string;
  onBeforeAudio?: () => void;
  onEvaluated?: (scorePct: number) => void;
}

function pickSupportedMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime));
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function PronunciationRecorder({
  targetTextRu,
  targetLabel,
  contextLabel,
  targetAudioUrl,
  onBeforeAudio,
  onEvaluated,
}: PronunciationRecorderProps) {
  const [health, setHealth] = useState<PronunciationHealth | null>(() =>
    getPronunciationHealthSnapshot(),
  );
  const [recState, setRecState] = useState<'idle' | 'starting' | 'recording' | 'recorded'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('audio/webm');
  const [playingOwn, setPlayingOwn] = useState(false);

  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<PronunciationEvalResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const hasMicLeaseRef = useRef(false);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const ownAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);
  const meterFillRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribePronunciationHealth(setHealth);
    setHealth(getPronunciationHealthSnapshot());
    void fetchPronunciationHealth();
    return unsubscribe;
  }, []);

  useEffect(() => {
    recordedUrlRef.current = recordedUrl;
  }, [recordedUrl]);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const releaseLeaseOnce = () => {
    if (hasMicLeaseRef.current) {
      hasMicLeaseRef.current = false;
      releaseMicLease();
    }
  };

  const stopMeter = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.disconnect();
      } catch {
        // Ignore disconnect errors during teardown
      }
      audioSourceRef.current = null;
    }
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch {
        // Ignore disconnect errors during teardown
      }
      analyserRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (meterFillRef.current) {
      meterFillRef.current.style.transform = 'scaleX(0.06)';
    }
  };

  const startMeter = (stream: MediaStream) => {
    stopMeter();
    try {
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      audioCtxRef.current = ctx;
      audioSourceRef.current = source;
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (!mountedRef.current || !analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i += 1) {
          const norm = (data[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const scale = Math.min(1, Math.max(0.06, rms * 4.5));
        if (meterFillRef.current) {
          meterFillRef.current.style.transform = `scaleX(${scale.toFixed(3)})`;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      stopMeter();
    }
  };

  const stopOwnPlayback = () => {
    if (ownAudioRef.current) {
      ownAudioRef.current.pause();
      ownAudioRef.current.currentTime = 0;
      ownAudioRef.current = null;
    }
    setPlayingOwn(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopTimer();
      stopMeter();
      stopOwnPlayback();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      releaseLeaseOnce();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
      }
    };
  }, []);

  const resetRecording = () => {
    stopOwnPlayback();
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedUrl(null);
    setRecordedBlob(null);
    setEvalResult(null);
    setErrorMsg(null);
    setElapsedSec(0);
    setRecState('idle');
  };

  const startRecording = async () => {
    if (startingRef.current) return;
    startingRef.current = true;
    onBeforeAudio?.();
    stopActiveAudio();
    stopOwnPlayback();
    setErrorMsg(null);
    setEvalResult(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      startingRef.current = false;
      setRecState('idle');
      setErrorMsg('Tu navegador no admite grabación de micrófono (MediaRecorder).');
      return;
    }

    setRecState('starting');

    try {
      const stream = await acquireMicStream();
      hasMicLeaseRef.current = true;
      if (!mountedRef.current) {
        releaseLeaseOnce();
        return;
      }
      const chosenMime = pickSupportedMimeType();
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      mediaRecorderRef.current = recorder;
      setMimeType(recorder.mimeType || chosenMime || 'audio/webm');

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stopTimer();
        stopMeter();
        releaseLeaseOnce();
        mediaRecorderRef.current = null;
        if (!mountedRef.current) return;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrlRef.current) {
          URL.revokeObjectURL(recordedUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(blob);
        recordedUrlRef.current = nextUrl;
        setRecordedBlob(blob);
        setRecordedUrl(nextUrl);
        setRecState('recorded');
      };

      recorder.start(200);
      startMeter(stream);
      setElapsedSec(0);
      setRecState('recording');
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      stopTimer();
      stopMeter();
      releaseLeaseOnce();
      mediaRecorderRef.current = null;
      if (!mountedRef.current) return;
      setRecState('idle');
      const isDenied =
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      setErrorMsg(
        isDenied
          ? 'Permiso de micrófono denegado. Habilítalo en tu navegador para grabar tu voz.'
          : 'No se pudo acceder al micrófono. Comprueba que esté conectado.',
      );
    } finally {
      startingRef.current = false;
    }
  };

  const handleReRecord = async () => {
    if (evaluating || startingRef.current) return;
    resetRecording();
    await startRecording();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const playOwnVoice = async () => {
    if (!recordedUrl) return;
    stopActiveAudio();
    if (playingOwn && ownAudioRef.current) {
      stopOwnPlayback();
      return;
    }
    stopOwnPlayback();
    const audio = new Audio(recordedUrl);
    ownAudioRef.current = audio;
    audio.onended = () => setPlayingOwn(false);
    audio.onerror = () => {
      setPlayingOwn(false);
      setErrorMsg('No se pudo reproducir la grabación local.');
    };
    setPlayingOwn(true);
    try {
      await audio.play();
    } catch {
      setPlayingOwn(false);
    }
  };

  const handleEvaluate = async () => {
    if (!recordedBlob || evaluating) return;
    setEvaluating(true);
    setErrorMsg(null);
    setEvalResult(null);

    try {
      const [audioBase64] = await Promise.all([
        blobToBase64(recordedBlob),
        fetchPronunciationHealth({ force: true }),
      ]);
      if (!mountedRef.current) return;
      const res = await fetch('/api/pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          targetTextRu,
          targetAudioUrl,
        }),
      });
      const data = (await res.json()) as PronunciationEvalResponse;
      if (!mountedRef.current) return;
      if (!res.ok || !data.ok) {
        if (res.status === 502 || res.status === 503) {
          void fetchPronunciationHealth({ force: true });
        }
        setErrorMsg(
          data.messageEs ||
            data.message ||
            'No se pudo evaluar la grabación en el servidor local (puedes seguir usando la comparativa A/B).',
        );
        return;
      }
      setEvalResult(data);
      markPronunciationWarm();
      if (typeof data.scorePct === 'number') {
        onEvaluated?.(data.scorePct);
      }
    } catch {
      void fetchPronunciationHealth({ force: true });
      if (!mountedRef.current) return;
      setErrorMsg(
        'No se pudo conectar con el evaluador local. Tu comparativa A/B sigue funcionando.',
      );
    } finally {
      if (mountedRef.current) setEvaluating(false);
    }
  };

  return (
    <div className="pron-recorder">
      {targetLabel && <span className="muted">{targetLabel}</span>}
      <div className="row-wrap">
        {recState === 'recording' && (
          <>
            <span className="badge badge-danger" aria-live="polite">
              ● Grabando {formatTimer(elapsedSec)}
            </span>
            <div className="mic-meter" aria-hidden="true">
              <div ref={meterFillRef} className="mic-meter-fill" />
            </div>
          </>
        )}
        {targetAudioUrl && (
          <>
            <button
              type="button"
              className="btn btn-icon"
              aria-label={
                contextLabel ? `Escuchar ${contextLabel} (1.0x)` : 'Escuchar objetivo (1.0x)'
              }
              title="Escuchar objetivo (1.0x)"
              onClick={() => {
                onBeforeAudio?.();
                stopOwnPlayback();
                void playRussianClip(targetAudioUrl, targetTextRu, 1);
              }}
            >
              <SpeakerIcon />
            </button>
            <button
              type="button"
              className="btn btn-compact"
              aria-label={
                contextLabel
                  ? `Escuchar ${contextLabel} despacio (0.85x)`
                  : 'Escuchar objetivo despacio (0.85x)'
              }
              title="Escuchar despacio (0.85x)"
              onClick={() => {
                onBeforeAudio?.();
                stopOwnPlayback();
                void playRussianClip(targetAudioUrl, targetTextRu, 0.85);
              }}
            >
              0.85x
            </button>
          </>
        )}

        {(recState === 'idle' || recState === 'starting') && (
          <button
            type="button"
            className="btn btn-primary btn-compact"
            aria-label={
              contextLabel
                ? `${recState === 'starting' ? 'Activando micro…' : 'Grabar mi voz'} (${contextLabel})`
                : undefined
            }
            disabled={recState === 'starting'}
            onClick={() => void startRecording()}
          >
            <MicIcon /> {recState === 'starting' ? 'Activando micro…' : 'Grabar mi voz'}
          </button>
        )}

        {recState === 'recording' && (
          <button
            type="button"
            className="btn btn-primary btn-compact"
            onClick={stopRecording}
          >
            <StopIcon /> Detener grabación
          </button>
        )}

        {recState === 'recorded' && (
          <>
            <button
              type="button"
              className="btn btn-compact"
              onClick={() => void playOwnVoice()}
            >
              {playingOwn ? <StopIcon /> : <SpeakerIcon />}
              {playingOwn ? 'Detener mi voz' : 'Mi voz'}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              disabled={evaluating || health?.pythonAvailable === false || health?.ffmpegAvailable === false}
              onClick={() => void handleEvaluate()}
            >
              {evaluating ? 'Evaluando…' : 'Evaluar mi pronunciación'}
            </button>
            <button
              type="button"
              className="btn btn-compact"
              disabled={evaluating}
              onClick={() => void handleReRecord()}
            >
              <RetryIcon /> Grabar de nuevo
            </button>
          </>
        )}
      </div>

      {health && (!health.pythonAvailable || !health.ffmpegAvailable) && (
        <div className="notice notice-warn">
          <span>{health.messageEs} Puedes seguir comparando tu voz con el audio objetivo (A/B).</span>
        </div>
      )}

      {evaluating && (
        <div className="notice" role="status" aria-live="polite">
          <span>
            Evaluando pronunciación con {health?.modelLabel ?? 'el evaluador local'}…{' '}
            {health && !health.ready
              ? 'La primera evaluación puede tardar unos segundos mientras se carga el modelo local.'
              : ''}
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="notice notice-danger" role="alert">
          <span>{errorMsg}</span>
        </div>
      )}

      {evalResult && evalResult.ok && (
        <div
          className={`notice ${
            (evalResult.scorePct ?? 0) >= 80
              ? 'notice-ok'
              : (evalResult.scorePct ?? 0) >= 55
                ? 'notice-warn'
                : 'notice-danger'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="row-between">
            <strong>
              {evalResult.verdictEs} ({evalResult.scorePct}%)
            </strong>
            {evalResult.paceNoteEs && <span className="badge">{evalResult.paceNoteEs}</span>}
          </div>

          {evalResult.heardRu && (
            <span>
              La IA escuchó: <strong lang="ru">{evalResult.heardRu}</strong>
            </span>
          )}

          {evalResult.wordFeedback && evalResult.wordFeedback.length > 0 && (
            <div className="row-wrap">
              {evalResult.wordFeedback.map((item, idx) => {
                const icon =
                  item.status === 'match' ? '✓' : item.status === 'close' ? '~' : '✕';
                const statusLabel =
                  item.status === 'match'
                    ? 'exacto'
                    : item.status === 'close'
                      ? 'cercano'
                      : 'falta';
                return (
                  <span
                    key={`${item.expected}-${idx}`}
                    className={`word-pill word-pill-${item.status}`}
                  >
                    <span aria-hidden="true">{icon}</span>{' '}
                    <span lang="ru">{item.expected}</span>{' '}
                    <span className="visually-hidden">({statusLabel})</span>
                    {item.status === 'close' && item.heard && (
                      <span className="muted"> ({item.heard})</span>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {evalResult.tipEs && <span className="muted">{evalResult.tipEs}</span>}
        </div>
      )}
    </div>
  );
}
