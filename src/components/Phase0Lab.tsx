import { useState } from 'react';
import { CYRILLIC_GROUPS, CYRILLIC_RECOGNITION_DRILL } from '../data/cyrillic';
import { HVPT_CONTRASTS, HVPT_TRIALS } from '../data/hvpt';
import { playRussianClip } from '../lib/audio';

interface Phase0LabProps {
  phase0Completed: boolean;
  onCompletePhase0: (completed: boolean) => Promise<void>;
  onRecordHvpt: (trialId: string, contrastId: string, correct: boolean) => Promise<void>;
  onAnnounce: (msg: string) => void;
}

export function Phase0Lab({
  phase0Completed,
  onCompletePhase0,
  onRecordHvpt,
  onAnnounce,
}: Phase0LabProps) {
  const [subTab, setSubTab] = useState<'cyrillic' | 'hvpt'>('cyrillic');
  const [groupIdx, setGroupIdx] = useState(0);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswer, setDrillAnswer] = useState<number | null>(null);

  const [contrastFilter, setContrastFilter] = useState<string>('all');
  const [hvptIdx, setHvptIdx] = useState(0);
  const [hvptChoice, setHvptChoice] = useState<'A' | 'B' | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const activeGroup = CYRILLIC_GROUPS[groupIdx];
  const activeDrill = CYRILLIC_RECOGNITION_DRILL[drillIdx];

  const filteredTrials =
    contrastFilter === 'all'
      ? HVPT_TRIALS
      : HVPT_TRIALS.filter((t) => t.contrastId === contrastFilter);
  const activeTrial = filteredTrials[hvptIdx % filteredTrials.length];

  const handlePlayWord = async (word: string) => {
    const res = await playRussianClip(undefined, word, 0.85);
    setAudioNote(res.noteEs);
  };

  const handlePlayHvpt = async () => {
    const targetText =
      activeTrial.correctChoice === 'A' ? activeTrial.choiceA.label : activeTrial.choiceB.label;
    const res = await playRussianClip(activeTrial.audioUrl, targetText, 1);
    setAudioNote(res.noteEs);
  };

  const handlePickHvpt = async (choice: 'A' | 'B') => {
    if (hvptChoice !== null) return;
    setHvptChoice(choice);
    const correct = choice === activeTrial.correctChoice;
    await onRecordHvpt(activeTrial.id, activeTrial.contrastId, correct);
    onAnnounce(correct ? 'Discriminación correcta.' : 'Revisa la explicación acústica.');
  };

  return (
    <section aria-labelledby="phase0-heading" className="card">
      <div className="row-between">
        <div>
          <h1 id="phase0-heading">Fase 0 · Desbloqueo del cirílico y laboratorio perceptual (HVPT)</h1>
          <p className="muted">
            Primero descifra falsos amigos visuales y calibra el oído a consonantes duras/blandas y vocal <code>ы</code> antes de leer de corrido.
          </p>
        </div>
        <button
          type="button"
          className={`btn btn-compact ${phase0Completed ? 'btn-active' : ''}`}
          onClick={() => void onCompletePhase0(!phase0Completed)}
        >
          {phase0Completed ? 'Fase 0 completada ✓' : 'Marcar Fase 0 completada'}
        </button>
      </div>

      <div className="row-wrap" role="tablist" aria-label="Bloques de Fase 0">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'cyrillic'}
          className={`btn btn-compact ${subTab === 'cyrillic' ? 'btn-active' : ''}`}
          onClick={() => setSubTab('cyrillic')}
        >
          0.1 Cirílico en contexto
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'hvpt'}
          className={`btn btn-compact ${subTab === 'hvpt' ? 'btn-active' : ''}`}
          onClick={() => setSubTab('hvpt')}
        >
          0.2 Laboratorio perceptual HVPT
        </button>
      </div>

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      {subTab === 'cyrillic' ? (
        <div className="stack">
          <div className="row-wrap">
            {CYRILLIC_GROUPS.map((group, idx) => (
              <button
                key={group.id}
                type="button"
                className={`btn btn-compact ${idx === groupIdx ? 'btn-active' : ''}`}
                onClick={() => setGroupIdx(idx)}
              >
                {group.title.split('(')[0].trim()}
              </button>
            ))}
          </div>

          <article className="card-subtle">
            <h2>{activeGroup.title}</h2>
            <p className="muted">{activeGroup.ruleEs}</p>
            <div className="grid-2">
              {activeGroup.letters.map((letter) => (
                <div className="card" key={letter.upper}>
                  <div className="row-between">
                    <span className="ru-display" lang="ru">
                      <strong>{letter.upper} {letter.lower}</strong>
                    </span>
                    <span className="badge">{letter.ipa}</span>
                  </div>
                  <p>{letter.articulationEs}</p>
                  {letter.trapEs && (
                    <div className="notice notice-danger">
                      <span>{letter.trapEs}</span>
                    </div>
                  )}
                  <div className="row-wrap">
                    {letter.examples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        className="btn btn-compact"
                        onClick={() => void handlePlayWord(ex.word)}
                      >
                        <span lang="ru">{ex.word}</span>
                        <span className="muted">({ex.glossEs})</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="card-subtle" aria-labelledby="cyr-drill-title">
            <div className="row-between">
              <h2 id="cyr-drill-title">
                Comprobación de lectura ({drillIdx + 1}/{CYRILLIC_RECOGNITION_DRILL.length})
              </h2>
              <button
                type="button"
                className="btn btn-compact"
                onClick={() => void handlePlayWord(activeDrill.word)}
              >
                Escuchar palabra
              </button>
            </div>
            <p className="ru-display" lang="ru">{activeDrill.word}</p>
            <p>{activeDrill.promptEs}</p>
            <div className="grid-2">
              {activeDrill.options.map((opt, idx) => {
                const chosen = drillAnswer === idx;
                const isRight = idx === activeDrill.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={drillAnswer !== null}
                    className={`btn ${
                      drillAnswer !== null && isRight
                        ? 'btn-primary'
                        : chosen && !isRight
                          ? 'badge-danger'
                          : ''
                    }`}
                    onClick={() => setDrillAnswer(idx)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {drillAnswer !== null && (
              <div className={`notice ${drillAnswer === activeDrill.correctIndex ? 'notice-ok' : 'notice-danger'}`}>
                <strong>
                  {drillAnswer === activeDrill.correctIndex ? 'Correcto' : 'Revisa la grafía'}{' '}
                  <span className="muted">{activeDrill.ipa}</span>
                </strong>
                <span>{activeDrill.feedbackEs}</span>
                <div>
                  <button
                    type="button"
                    className="btn btn-compact"
                    onClick={() => {
                      setDrillAnswer(null);
                      setDrillIdx((prev) => (prev + 1) % CYRILLIC_RECOGNITION_DRILL.length);
                    }}
                  >
                    Siguiente palabra
                  </button>
                </div>
              </div>
            )}
          </article>
        </div>
      ) : (
        <div className="stack">
          <div className="field">
            <label htmlFor="hvpt-contrast">Contraste fonético a entrenar</label>
            <select
              id="hvpt-contrast"
              className="select"
              value={contrastFilter}
              onChange={(e) => {
                setContrastFilter(e.target.value);
                setHvptIdx(0);
                setHvptChoice(null);
              }}
            >
              {HVPT_CONTRASTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <article className="card-subtle">
            <div className="row-between">
              <span className="badge">{activeTrial.contrastLabel}</span>
              <span className="badge">{activeTrial.speaker}</span>
            </div>
            <h2>{activeTrial.promptEs}</h2>
            <div className="row-wrap">
              <button type="button" className="btn btn-primary" onClick={() => void handlePlayHvpt()}>
                Reproducir estímulo
              </button>
              <span className="muted">
                Ensayo {(hvptIdx % filteredTrials.length) + 1} de {filteredTrials.length}
              </span>
            </div>

            <div className="grid-2">
              {(['A', 'B'] as const).map((side) => {
                const choice = side === 'A' ? activeTrial.choiceA : activeTrial.choiceB;
                const isWinner = activeTrial.correctChoice === side;
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={hvptChoice !== null}
                    className={`btn ${
                      hvptChoice !== null && isWinner ? 'btn-primary' : ''
                    }`}
                    onClick={() => void handlePickHvpt(side)}
                  >
                    <span lang="ru" className="ru-inline-lg">{choice.label}</span>
                    <span className="muted">
                      {choice.ipa} · {choice.glossEs}
                    </span>
                  </button>
                );
              })}
            </div>

            {hvptChoice !== null && (
              <div
                className={`notice ${
                  hvptChoice === activeTrial.correctChoice ? 'notice-ok' : 'notice-danger'
                }`}
              >
                <strong>
                  {hvptChoice === activeTrial.correctChoice
                    ? 'Oído calibrado: respuesta correcta'
                    : `Era la opción ${activeTrial.correctChoice}`}
                </strong>
                <span>{activeTrial.explanationEs}</span>
                <div>
                  <button
                    type="button"
                    className="btn btn-compact"
                    onClick={() => {
                      setHvptChoice(null);
                      setHvptIdx((prev) => prev + 1);
                    }}
                  >
                    Siguiente contraste
                  </button>
                </div>
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
