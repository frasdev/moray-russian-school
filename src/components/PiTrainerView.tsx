import { useState } from 'react';
import { PI_DRILLS } from '../data/piDrills';
import { playRussianClip, stopActiveAudio } from '../lib/audio';
import type { PiDrillItem } from '../types';
import { SpeakerIcon } from './Icons';

interface PiTrainerViewProps {
  onRecordPi: (item: PiDrillItem, correct: boolean) => Promise<void>;
  onOpenCaseReference: () => void;
  onOpenTutorWithContext: (ctx: {
    lessonTitle: string;
    russianSentence: string;
    exercisePrompt: string;
  }) => void;
  onAnnounce: (msg: string) => void;
}

export function PiTrainerView({
  onRecordPi,
  onOpenCaseReference,
  onOpenTutorWithContext,
  onAnnounce,
}: PiTrainerViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | 'referential' | 'affective'>('all');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const items =
    kindFilter === 'all' ? PI_DRILLS : PI_DRILLS.filter((d) => d.kind === kindFilter);
  const item = items[index % items.length];

  const handleSelect = async (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const isCorrect =
      item.kind === 'affective' || item.correctIndex === undefined
        ? true
        : optIdx === item.correctIndex;
    await onRecordPi(item, isCorrect);
    onAnnounce(
      item.kind === 'affective'
        ? 'Respuesta afectiva registrada.'
        : isCorrect
          ? 'Procesamiento morfológico correcto.'
          : 'Error de procesamiento: lee la nota de caso.',
    );
  };

  return (
    <section aria-labelledby="pi-heading" className="view-stack">
      <div className="row-between">
        <div>
          <h1 id="pi-heading">Entrenador de Processing Instruction (Casos y Aspecto)</h1>
          <p className="muted">
            Actividades diseñadas para romper el hábito del español ("primer sustantivo = sujeto"): solo la desinencia decide el sentido.
          </p>
        </div>
        <button type="button" className="btn btn-compact" onClick={onOpenCaseReference}>
          Ver tabla de 6 casos
        </button>
      </div>

      <div className="row-wrap">
        {(['all', 'referential', 'affective'] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kindFilter === k}
            className={`btn btn-compact btn-choice ${kindFilter === k ? 'is-selected' : ''}`}
            onClick={() => {
              stopActiveAudio();
              setAudioNote(null);
              setKindFilter(k);
              setIndex(0);
              setPicked(null);
            }}
          >
            {k === 'all' ? 'Todos' : k === 'referential' ? 'Referenciales (OVS/OV)' : 'Afectivos'}
          </button>
        ))}
      </div>

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      <article className="surface-card">
        <div className="row-between">
          <div className="row-wrap">
            <span className="badge">{item.category}</span>
            <span className="badge">
              {item.nonPositional ? 'Sin pista de orden' : 'Actividad afectiva'}
            </span>
          </div>
          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-compact"
              onClick={() =>
                void playRussianClip(item.audioUrl, item.sentenceRu, 1).then((r) => {
                  if (r.noteEs) setAudioNote(r.noteEs);
                })
              }
            >
              <SpeakerIcon /> Escuchar frase
            </button>
            <button
              type="button"
              className="btn btn-compact btn-utility"
              onClick={() =>
                onOpenTutorWithContext({
                  lessonTitle: `Processing Instruction · ${item.category}`,
                  russianSentence: item.sentenceRu,
                  exercisePrompt: item.questionEs,
                })
              }
            >
              Duda al Tutor
            </button>
          </div>
        </div>

        <p className="ru-display" lang="ru">{item.sentenceRu}</p>
        <h2>{item.questionEs}</h2>

        <div className="stack">
          {item.optionsEs.map((opt, idx) => {
            const isCorrect = item.correctIndex === idx;
            const isPicked = picked === idx;
            const feedbackClass =
              picked === null
                ? ''
                : item.kind === 'referential'
                  ? isCorrect
                    ? 'is-correct'
                    : isPicked
                      ? 'is-wrong'
                      : ''
                  : isPicked
                    ? 'is-selected'
                    : '';
            const prefix =
              picked !== null && item.kind === 'referential'
                ? isCorrect
                  ? '✓ '
                  : isPicked
                    ? '✗ '
                    : ''
                : picked !== null && isPicked
                  ? '✓ '
                  : '';
            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                className={`btn btn-choice ${feedbackClass}`.trim()}
                onClick={() => void handleSelect(idx)}
              >
                <span>
                  {prefix}
                  {opt}
                </span>
              </button>
            );
          })}
        </div>

        <details className="disclosure" open={picked !== null}>
          <summary>¿Por qué funciona así?</summary>
          <p>{item.whyEs}</p>
        </details>

        {picked !== null && (
          <div>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => {
                stopActiveAudio();
                setAudioNote(null);
                setPicked(null);
                setIndex((prev) => prev + 1);
              }}
            >
              Siguiente ejercicio ({((index + 1) % items.length) + 1}/{items.length})
            </button>
          </div>
        )}
      </article>
    </section>
  );
}
