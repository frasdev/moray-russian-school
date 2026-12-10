import { useEffect, useState } from 'react';
import type { TutorContextPayload } from '../../server/tutorProxy';

interface TutorHealthResponse {
  ok: boolean;
  tutorConfigured: boolean;
  provider: string;
  model: string;
}

interface TutorDrawerProps {
  open: boolean;
  context: TutorContextPayload | null;
  draftPrompt: string;
  onDraftChange: (value: string) => void;
  onClose: () => void;
  onClearContext: () => void;
  onOutputLogged: (minutes: number) => Promise<void>;
}

export function TutorDrawer({
  open,
  context,
  draftPrompt,
  onDraftChange,
  onClose,
  onClearContext,
  onOutputLogged,
}: TutorDrawerProps) {
  const [health, setHealth] = useState<TutorHealthResponse | null>(null);
  const [mode, setMode] = useState<'correct' | 'explain'>('correct');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void fetch('/api/health')
      .then((r) => r.json())
      .then((data: TutorHealthResponse) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPrompt.trim()) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput: draftPrompt,
          mode,
          context: context ?? undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        message?: string;
      };
      if (!res.ok || !json.ok || !json.reply) {
        setErrorMsg(json.message || 'No se pudo obtener respuesta del Tutor MiniMax.');
      } else {
        setReply(json.reply);
        await onOutputLogged(3);
      }
    } catch {
      setErrorMsg('No se pudo conectar con el servidor local de Vite (/api/tutor).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside aria-label="Tutor y corrector MiniMax" className="tutor-drawer">
      <div className="tutor-drawer-head">
        <div>
          <h2>Tutor / Corrector MiniMax</h2>
          <p className="muted">
            {health
              ? `Modelo: ${health.model} · ${health.tutorConfigured ? 'API lista' : 'Sin API key'}`
              : 'Comprobando proxy local...'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-icon btn-utility"
          aria-label="Ocultar tutor"
          title="Ocultar tutor"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {health && !health.tutorConfigured && (
        <div className="notice notice-warn">
          <strong>Falta configurar MINIMAX_API_KEY</strong>
          <span>
            Copia <code>.env.example</code> a <code>.env.local</code>, pega tu clave en <code>MINIMAX_API_KEY=</code> y reinicia <code>npm run dev</code>. Tu clave nunca sale del servidor local.
          </span>
        </div>
      )}

      {context && (
        <div className="tutor-panel-box">
          <div className="row-between">
            <span className="badge">{context.lessonTitle || 'Contexto activo'}</span>
            <button type="button" className="btn btn-compact" onClick={onClearContext}>
              Quitar contexto
            </button>
          </div>
          {context.russianSentence && <p lang="ru">{context.russianSentence}</p>}
          {context.tokenSummary && <p className="muted">{context.tokenSummary}</p>}
        </div>
      )}

      <form className="stack" onSubmit={(e) => void handleSubmit(e)}>
        <div className="row-wrap">
          <button
            type="button"
            aria-pressed={mode === 'correct'}
            className={`btn btn-compact btn-choice ${mode === 'correct' ? 'is-selected' : ''}`}
            onClick={() => setMode('correct')}
          >
            Corregir mi ruso
          </button>
          <button
            type="button"
            aria-pressed={mode === 'explain'}
            className={`btn btn-compact btn-choice ${mode === 'explain' ? 'is-selected' : ''}`}
            onClick={() => setMode('explain')}
          >
            Explicar duda
          </button>
        </div>

        <div className="field">
          <label htmlFor="tutor-input">
            {mode === 'correct'
              ? 'Escribe 1–2 frases en ruso (con o sin acentos)'
              : 'Pregunta sobre la frase o regla activa'}
          </label>
          <textarea
            id="tutor-input"
            className="textarea"
            value={draftPrompt}
            onChange={(e) => onDraftChange(e.target.value)}
            maxLength={1000}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading || !draftPrompt.trim()}>
          {loading ? 'Consultando a MiniMax...' : 'Enviar al Tutor'}
        </button>
      </form>

      {errorMsg && (
        <div className="notice notice-danger">
          <span>{errorMsg}</span>
        </div>
      )}

      {reply && (
        <div className="tutor-panel-box">
          <h3>Respuesta del Tutor</h3>
          <div className="tutor-reply">{reply}</div>
        </div>
      )}
    </aside>
  );
}
