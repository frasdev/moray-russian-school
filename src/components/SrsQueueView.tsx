import { useEffect, useMemo, useState } from 'react';
import type { Grade } from 'ts-fsrs';
import { playRussianClip, stopActiveAudio } from '../lib/audio';
import {
  getQueueHealth,
  getScheduler,
  previewCardRatings,
  selectDailyQueue,
  type MorayScheduler,
} from '../lib/fsrs';
import { toLocalDateKey } from '../lib/text';
import type { PaceMode, RevlogRecord, SrsCardRecord } from '../types';
import { SpeakerIcon } from './Icons';

interface SrsQueueViewProps {
  cards: SrsCardRecord[];
  revlogs: RevlogRecord[];
  dailyNewLimit: number;
  desiredRetention: number;
  pace: PaceMode;
  onReviewCard: (card: SrsCardRecord, grade: Grade) => Promise<void>;
  onOpenReader: () => void;
}

export function SrsQueueView({
  cards,
  revlogs,
  dailyNewLimit,
  desiredRetention,
  pace,
  onReviewCard,
  onOpenReader,
}: SrsQueueViewProps) {
  const [scheduler, setScheduler] = useState<MorayScheduler | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    void getScheduler(desiredRetention).then((s) => {
      if (active) setScheduler(s);
    });
    return () => {
      active = false;
    };
  }, [desiredRetention]);

  useEffect(() => {
    const horizonMs = nowMs + 60 * 60 * 1000;
    let earliestDueMs: number | null = null;
    for (const card of cards) {
      if (card.state === 0) continue;
      const dueMs = Date.parse(card.dueAt);
      if (Number.isNaN(dueMs) || dueMs <= nowMs || dueMs > horizonMs) continue;
      if (earliestDueMs === null || dueMs < earliestDueMs) {
        earliestDueMs = dueMs;
      }
    }
    if (earliestDueMs === null) return;
    const delayMs = Math.max(250, earliestDueMs - nowMs + 50);
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [cards, nowMs]);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayStr = toLocalDateKey(now);
  const newIntroducedToday = useMemo(
    () =>
      revlogs.filter(
        (r) => r.stateBefore === 0 && toLocalDateKey(r.reviewedAt) === todayStr,
      ).length,
    [revlogs, todayStr],
  );

  const { dueReviews, newAllowed, queue } = useMemo(
    () => selectDailyQueue(cards, now, dailyNewLimit, newIntroducedToday),
    [cards, now, dailyNewLimit, newIntroducedToday],
  );

  const health = useMemo(
    () => getQueueHealth(dueReviews.length, pace),
    [dueReviews.length, pace],
  );

  const activeCard = queue[0];
  const previews = useMemo(() => {
    if (!scheduler || !activeCard) return [];
    return previewCardRatings(scheduler, activeCard, now);
  }, [scheduler, activeCard, now]);

  return (
    <section aria-labelledby="srs-heading" className="view-stack">
      <div className="row-between">
        <div>
          <h1 id="srs-heading">Cola de recuperación contextual (ts-fsrs)</h1>
          <p className="muted">
            Tarjetas de cloze, aspecto y frases minadas intercaladas por categoría. Repasos pendientes: <strong>{dueReviews.length}</strong> · Nuevas disponibles hoy: <strong>{newAllowed.length}</strong> (tope {dailyNewLimit}/día).
          </p>
        </div>
        <span className="badge">Retención objetivo {Math.round(desiredRetention * 100)}%</span>
      </div>

      {health.overBudget && health.messageEs && (
        <div className="notice notice-warn">
          <strong>Presupuesto anti-deuda activado</strong>
          <span>{health.messageEs}</span>
        </div>
      )}

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      {!activeCard ? (
        <div className="surface-card">
          <h2>Cola diaria completada</h2>
          <p className="muted">
            No quedan repasos vencidos ni nuevas tarjetas dentro de tu presupuesto de hoy. Pasa al Lector graduado o a Processing Instruction.
          </p>
          <div>
            <button type="button" className="btn btn-primary" onClick={onOpenReader}>
              Ir al Lector graduado
            </button>
          </div>
        </div>
      ) : (
        <article className="surface-card">
          <div className="row-between">
            <div className="row-wrap">
              <span className="badge">{activeCard.category}</span>
              <span className="badge">
                {activeCard.template === 'cloze'
                  ? 'Cloze morfológico'
                  : activeCard.template === 'aspect'
                    ? 'Contraste aspectual'
                    : 'Frase minada N+1'}
              </span>
              <span className="badge">Estabilidad: {activeCard.stability.toFixed(1)} d</span>
            </div>
            <button
              type="button"
              className="btn btn-compact"
              onClick={() => {
                void playRussianClip(
                  activeCard.audioUrl,
                  activeCard.sentenceRu.replace('[___]', activeCard.answerRu),
                  1,
                ).then((res) => {
                  if (res.noteEs) setAudioNote(res.noteEs);
                });
              }}
            >
              <SpeakerIcon /> Escuchar frase
            </button>
          </div>

          <p><strong>{activeCard.promptEs}</strong></p>
          <p className="ru-display" lang="ru">{activeCard.sentenceRu}</p>
          {activeCard.clozeHintEs && (
            <p className="muted">Pista léxica: {activeCard.clozeHintEs}</p>
          )}

          {!revealed ? (
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRevealed(true)}
              >
                Mostrar respuesta y explicación
              </button>
            </div>
          ) : (
            <div className="stack">
              <div className="notice notice-ok">
                <strong lang="ru" className="ru-inline-lg">{activeCard.answerRu}</strong>
                <span>{activeCard.translationEs}</span>
                <span className="muted">{activeCard.explanationEs}</span>
              </div>

              <div className="row-wrap" role="group" aria-label="Calificar recuperación FSRS">
                {previews.map((p) => (
                  <button
                    key={p.grade}
                    type="button"
                    className={`btn ${p.grade === 3 ? 'btn-primary' : ''}`}
                    onClick={() => {
                      stopActiveAudio();
                      setAudioNote(null);
                      setRevealed(false);
                      void onReviewCard(activeCard, p.grade).finally(() => {
                        setNowMs(Date.now());
                      });
                    }}
                  >
                    <span>{p.labelEs}</span>
                    <span className="muted">({p.nextDueLabelEs})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      )}
    </section>
  );
}
