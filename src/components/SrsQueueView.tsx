import { useEffect, useMemo, useState } from 'react';
import type { Grade } from 'ts-fsrs';
import { playRussianClip } from '../lib/audio';
import {
  getQueueHealth,
  getScheduler,
  previewCardRatings,
  selectDailyQueue,
  type MorayScheduler,
} from '../lib/fsrs';
import type { PaceMode, RevlogRecord, SrsCardRecord } from '../types';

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

  useEffect(() => {
    let active = true;
    void getScheduler(desiredRetention).then((s) => {
      if (active) setScheduler(s);
    });
    return () => {
      active = false;
    };
  }, [desiredRetention]);

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const newIntroducedToday = useMemo(
    () =>
      revlogs.filter(
        (r) => r.stateBefore === 0 && r.reviewedAt.slice(0, 10) === todayStr,
      ).length,
    [revlogs, todayStr],
  );

  const { dueReviews, newAllowed, queue } = useMemo(
    () => selectDailyQueue(cards, now, dailyNewLimit, newIntroducedToday),
    [cards, dailyNewLimit, newIntroducedToday],
  );

  const health = useMemo(
    () => getQueueHealth(dueReviews.length, pace),
    [dueReviews.length, pace],
  );

  const activeCard = queue[0];
  const previews = useMemo(() => {
    if (!scheduler || !activeCard) return [];
    return previewCardRatings(scheduler, activeCard, new Date());
  }, [scheduler, activeCard]);

  return (
    <section aria-labelledby="srs-heading" className="card">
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
        <div className="card-subtle">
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
        <article className="card-subtle">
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
                ).then((res) => setAudioNote(res.noteEs));
              }}
            >
              Escuchar frase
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
                      setRevealed(false);
                      void onReviewCard(activeCard, p.grade);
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
