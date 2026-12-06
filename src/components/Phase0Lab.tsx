import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { CYRILLIC_GROUPS, CYRILLIC_RECOGNITION_DRILL, CYRILLIC_WORD_AUDIO_MAP } from '../data/cyrillic';
import { HVPT_CONTRASTS, HVPT_TRIALS } from '../data/hvpt';
import { playRussianClip, stopActiveAudio } from '../lib/audio';
import type { CyrillicGroup } from '../types';
import { SpeakerIcon } from './Icons';

interface Phase0LabProps {
  phase0Completed: boolean;
  visitedGroupIds: Array<CyrillicGroup['id']>;
  subTab: 'cyrillic' | 'hvpt';
  groupIdx: number;
  drillIdx: number;
  hvptIdx: number;
  onChangeSubTab: (tab: 'cyrillic' | 'hvpt') => void;
  onChangeGroupIdx: (idx: number) => void;
  onChangeDrillIdx: (idx: number) => void;
  onChangeHvptIdx: (idx: number) => void;
  onMarkGroupVisited: (groupId: CyrillicGroup['id']) => Promise<void>;
  onCompletePhase0: (completed: boolean) => Promise<void>;
  onRecordHvpt: (trialId: string, contrastId: string, correct: boolean) => Promise<void>;
  onAnnounce: (msg: string) => void;
}

export function Phase0Lab({
  phase0Completed,
  visitedGroupIds,
  subTab,
  groupIdx,
  drillIdx,
  hvptIdx,
  onChangeSubTab,
  onChangeGroupIdx,
  onChangeDrillIdx,
  onChangeHvptIdx,
  onMarkGroupVisited,
  onCompletePhase0,
  onRecordHvpt,
  onAnnounce,
}: Phase0LabProps) {
  const [drillChoice, setDrillChoice] = useState<number | null>(null);
  const [drillSubmitted, setDrillSubmitted] = useState(false);
  const [drillError, setDrillError] = useState<string | null>(null);

  const [contrastFilter, setContrastFilter] = useState<string>('all');
  const [hvptChoice, setHvptChoice] = useState<'A' | 'B' | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const tabBaseId = useId();
  const cyrillicTabId = `${tabBaseId}-tab-cyrillic`;
  const hvptTabId = `${tabBaseId}-tab-hvpt`;
  const cyrillicPanelId = `${tabBaseId}-panel-cyrillic`;
  const hvptPanelId = `${tabBaseId}-panel-hvpt`;

  const letterBlockRef = useRef<HTMLElement>(null);
  const firstRadioRef = useRef<HTMLInputElement>(null);
  const cyrillicTabRef = useRef<HTMLButtonElement>(null);
  const hvptTabRef = useRef<HTMLButtonElement>(null);

  const visitedGroups = new Set<CyrillicGroup['id']>(visitedGroupIds);
  const activeGroup = CYRILLIC_GROUPS[groupIdx] ?? CYRILLIC_GROUPS[0];
  const activeDrill = CYRILLIC_RECOGNITION_DRILL[drillIdx] ?? CYRILLIC_RECOGNITION_DRILL[0];
  const missingGroups = activeDrill.requiredGroupIds
    .map((id) => ({
      id,
      idx: CYRILLIC_GROUPS.findIndex((g) => g.id === id),
      group: CYRILLIC_GROUPS.find((g) => g.id === id),
    }))
    .filter(
      (entry): entry is { id: CyrillicGroup['id']; idx: number; group: CyrillicGroup } =>
        entry.group !== undefined && !visitedGroups.has(entry.id),
    );

  const filteredTrials =
    contrastFilter === 'all'
      ? HVPT_TRIALS
      : HVPT_TRIALS.filter((t) => t.contrastId === contrastFilter);
  const activeTrial = filteredTrials[hvptIdx % filteredTrials.length];

  const resetAudioBanner = () => {
    stopActiveAudio();
    setAudioNote(null);
  };

  const selectCyrillicGroup = (idx: number, scrollIntoView = false) => {
    resetAudioBanner();
    const group = CYRILLIC_GROUPS[idx] ?? CYRILLIC_GROUPS[0];
    onChangeGroupIdx(idx);
    if (!visitedGroups.has(group.id)) {
      void onMarkGroupVisited(group.id);
    }
    if (scrollIntoView) {
      letterBlockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const switchSubTab = (nextTab: 'cyrillic' | 'hvpt', focusTab = false) => {
    resetAudioBanner();
    onChangeSubTab(nextTab);
    if (focusTab) {
      (nextTab === 'cyrillic' ? cyrillicTabRef : hvptTabRef).current?.focus();
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      switchSubTab(subTab === 'cyrillic' ? 'hvpt' : 'cyrillic', true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      switchSubTab('cyrillic', true);
    } else if (e.key === 'End') {
      e.preventDefault();
      switchSubTab('hvpt', true);
    }
  };

  const goToDrill = (nextIdx: number) => {
    resetAudioBanner();
    setDrillChoice(null);
    setDrillSubmitted(false);
    setDrillError(null);
    onChangeDrillIdx(
      (nextIdx + CYRILLIC_RECOGNITION_DRILL.length) % CYRILLIC_RECOGNITION_DRILL.length,
    );
  };

  const handlePlayWord = async (word: string, rate: 0.85 | 1 = 1) => {
    const res = await playRussianClip(CYRILLIC_WORD_AUDIO_MAP[word], word, rate);
    if (res.noteEs) setAudioNote(res.noteEs);
  };

  const handleSubmitDrill = (e: FormEvent) => {
    e.preventDefault();
    if (drillSubmitted) return;
    if (drillChoice === null) {
      const msg = 'Selecciona una opción antes de comprobar tu respuesta.';
      setDrillError(msg);
      firstRadioRef.current?.focus();
      onAnnounce(msg);
      return;
    }
    setDrillError(null);
    setDrillSubmitted(true);
    onAnnounce(drillChoice === activeDrill.correctIndex ? 'Correcto.' : 'Revisa la grafía.');
  };

  const handlePlayHvpt = async () => {
    const targetText =
      activeTrial.correctChoice === 'A' ? activeTrial.choiceA.label : activeTrial.choiceB.label;
    const res = await playRussianClip(activeTrial.audioUrl, targetText, 1);
    if (res.noteEs) setAudioNote(res.noteEs);
  };

  const handlePickHvpt = async (choice: 'A' | 'B') => {
    if (hvptChoice !== null) return;
    setHvptChoice(choice);
    const correct = choice === activeTrial.correctChoice;
    await onRecordHvpt(activeTrial.id, activeTrial.contrastId, correct);
    onAnnounce(correct ? 'Discriminación correcta.' : 'Revisa la explicación acústica.');
  };

  return (
    <section aria-labelledby="phase0-heading" className="view-stack">
      <div className="row-between">
        <div>
          <h1 id="phase0-heading">Fase 0 · Desbloqueo del cirílico y laboratorio perceptual (HVPT)</h1>
          <p className="muted">
            Primero descifra falsos amigos visuales y calibra el oído a consonantes duras/blandas y vocal <code>ы</code> antes de leer de corrido.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={phase0Completed}
          className={`btn btn-compact btn-choice ${phase0Completed ? 'is-selected' : ''}`}
          onClick={() => void onCompletePhase0(!phase0Completed)}
        >
          {phase0Completed ? 'Fase 0 completada ✓' : 'Marcar Fase 0 completada'}
        </button>
      </div>

      <div className="subnav-strip rail-scroll" role="tablist" aria-label="Bloques de Fase 0">
        <button
          ref={cyrillicTabRef}
          id={cyrillicTabId}
          type="button"
          role="tab"
          aria-selected={subTab === 'cyrillic'}
          aria-controls={cyrillicPanelId}
          tabIndex={subTab === 'cyrillic' ? 0 : -1}
          className="nav-pill"
          onClick={() => switchSubTab('cyrillic')}
          onKeyDown={handleTabKeyDown}
        >
          0.1 Cirílico en contexto
        </button>
        <button
          ref={hvptTabRef}
          id={hvptTabId}
          type="button"
          role="tab"
          aria-selected={subTab === 'hvpt'}
          aria-controls={hvptPanelId}
          tabIndex={subTab === 'hvpt' ? 0 : -1}
          className="nav-pill"
          onClick={() => switchSubTab('hvpt')}
          onKeyDown={handleTabKeyDown}
        >
          0.2 Laboratorio perceptual HVPT
        </button>
      </div>

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      <div
        role="tabpanel"
        id={cyrillicPanelId}
        aria-labelledby={cyrillicTabId}
        hidden={subTab !== 'cyrillic'}
      >
        <div className="stack">
          <div className="rail-scroll">
            {CYRILLIC_GROUPS.map((group, idx) => (
              <button
                key={group.id}
                type="button"
                aria-pressed={idx === groupIdx}
                className={`btn btn-compact btn-choice ${idx === groupIdx ? 'is-selected' : ''}`}
                onClick={() => selectCyrillicGroup(idx)}
              >
                {group.title.split('(')[0].trim()}
                {visitedGroups.has(group.id) ? ' ✓' : ''}
              </button>
            ))}
          </div>

          <article ref={letterBlockRef} className="view-stack">
            <div>
              <h2>{activeGroup.title}</h2>
              <p className="muted">{activeGroup.ruleEs}</p>
            </div>
            <div className="grid-letters">
              {activeGroup.letters.map((letter) => (
                <div className="surface-card" key={letter.upper}>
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
                        onClick={() => void handlePlayWord(ex.word, 1)}
                      >
                        <SpeakerIcon />
                        <span lang="ru">{ex.word}</span>
                        <span className="muted">({ex.glossEs})</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="surface-card" aria-labelledby="cyr-drill-title">
            <div className="row-between">
              <h2 id="cyr-drill-title">
                Comprobación de lectura ({drillIdx + 1}/{CYRILLIC_RECOGNITION_DRILL.length})
              </h2>
              <span className="badge">
                Bloques revisados: {visitedGroups.size}/{CYRILLIC_GROUPS.length}
              </span>
            </div>

            {missingGroups.length > 0 && (
              <div className="notice notice-warn">
                <strong>Antes de responder esta palabra</strong>
                <span>
                  Aún no has revisado:{' '}
                  {missingGroups.map((m) => m.group.title.split('(')[0].trim()).join(', ')}.
                </span>
                <div>
                  <button
                    type="button"
                    className="btn btn-compact"
                    onClick={() => selectCyrillicGroup(missingGroups[0].idx, true)}
                  >
                    Revisar «{missingGroups[0].group.title.split('(')[0].trim()}»
                  </button>
                </div>
              </div>
            )}

            <div className="row-between">
              <p className="ru-display" lang="ru">{activeDrill.word}</p>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => void handlePlayWord(activeDrill.word, 1)}
                >
                  <SpeakerIcon /> Escuchar palabra (1.0x)
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => void handlePlayWord(activeDrill.word, 0.85)}
                >
                  Despacio (0.85x)
                </button>
              </div>
            </div>

            <details key={activeDrill.id} className="disclosure">
              <summary>Ver ayuda visual y fonética antes de responder</summary>
              <div className="stack">
                <p>
                  <strong>Desglose fonético:</strong>{' '}
                  <span lang="ru">{activeDrill.soundHintEs}</span>
                </p>
                <p className="muted">
                  <strong>Pista de dónde aparece:</strong> {activeDrill.contextClueEs}
                </p>
              </div>
            </details>

            <form className="stack" onSubmit={handleSubmitDrill} noValidate>
              <fieldset className="drill-fieldset">
                <legend className="drill-legend">{activeDrill.promptEs}</legend>
                <div className="grid-2">
                  {activeDrill.options.map((opt, idx) => {
                    const optId = `cyr-drill-${activeDrill.id}-opt-${idx}`;
                    const chosen = drillChoice === idx;
                    const isRight = idx === activeDrill.correctIndex;
                    const statusText = drillSubmitted
                      ? isRight
                        ? ' · ✓ Correcta'
                        : chosen
                          ? ' · ✗ Tu elección'
                          : ''
                      : '';
                    const stateClass = drillSubmitted
                      ? isRight
                        ? 'is-correct'
                        : chosen
                          ? 'is-wrong'
                          : ''
                      : chosen
                        ? 'is-selected'
                        : '';
                    return (
                      <div key={opt} className={`drill-choice ${stateClass}`.trim()}>
                        <input
                          ref={idx === 0 ? firstRadioRef : undefined}
                          type="radio"
                          id={optId}
                          name={`cyr-drill-${activeDrill.id}`}
                          value={idx}
                          checked={chosen}
                          disabled={drillSubmitted}
                          aria-invalid={drillError ? true : undefined}
                          aria-describedby={drillError ? 'cyr-drill-error' : undefined}
                          onChange={() => {
                            setDrillChoice(idx);
                            setDrillError(null);
                          }}
                        />
                        <label htmlFor={optId}>
                          {opt}
                          {statusText}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              {drillError && (
                <div id="cyr-drill-error" role="alert" className="notice notice-danger">
                  <span>{drillError}</span>
                </div>
              )}

              <div className="row-wrap">
                <button type="submit" className="btn btn-primary" disabled={drillSubmitted}>
                  Comprobar respuesta
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => goToDrill(drillIdx - 1)}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => goToDrill(drillIdx + 1)}
                >
                  Siguiente palabra
                </button>
              </div>
            </form>

            {drillSubmitted && (
              <div className={`notice ${drillChoice === activeDrill.correctIndex ? 'notice-ok' : 'notice-danger'}`}>
                <strong>
                  {drillChoice === activeDrill.correctIndex ? 'Correcto' : 'Revisa la grafía'}{' '}
                  <span className="muted">{activeDrill.ipa}</span>
                </strong>
                <span>{activeDrill.feedbackEs}</span>
                {drillChoice !== activeDrill.correctIndex && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-compact"
                      onClick={() => {
                        setDrillSubmitted(false);
                        setDrillChoice(null);
                        setDrillError(null);
                        requestAnimationFrame(() => firstRadioRef.current?.focus());
                      }}
                    >
                      Reintentar
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>
        </div>
      </div>

      <div
        role="tabpanel"
        id={hvptPanelId}
        aria-labelledby={hvptTabId}
        hidden={subTab !== 'hvpt'}
      >
        <div className="stack">
          <div className="field">
            <label htmlFor="hvpt-contrast">Contraste fonético a entrenar</label>
            <select
              id="hvpt-contrast"
              className="select"
              value={contrastFilter}
              onChange={(e) => {
                resetAudioBanner();
                setContrastFilter(e.target.value);
                onChangeHvptIdx(0);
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

          <article className="surface-card">
            <div className="row-between">
              <span className="badge">{activeTrial.contrastLabel}</span>
              <span className="badge">{activeTrial.speaker}</span>
            </div>
            <h2>{activeTrial.promptEs}</h2>
            <div className="row-wrap">
              <button type="button" className="btn btn-primary" onClick={() => void handlePlayHvpt()}>
                <SpeakerIcon /> Reproducir estímulo
              </button>
              <span className="muted">
                Ensayo {(hvptIdx % filteredTrials.length) + 1} de {filteredTrials.length}
              </span>
            </div>

            <div className="grid-2">
              {(['A', 'B'] as const).map((side) => {
                const choice = side === 'A' ? activeTrial.choiceA : activeTrial.choiceB;
                const isWinner = activeTrial.correctChoice === side;
                const isPicked = hvptChoice === side;
                const feedbackClass =
                  hvptChoice === null
                    ? ''
                    : isWinner
                      ? 'is-correct'
                      : isPicked
                        ? 'is-wrong'
                        : '';
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={hvptChoice !== null}
                    className={`btn btn-choice ${feedbackClass}`.trim()}
                    onClick={() => void handlePickHvpt(side)}
                  >
                    <span lang="ru" className="ru-inline-lg">
                      {hvptChoice !== null && (isWinner ? '✓ ' : isPicked ? '✗ ' : '')}
                      {choice.label}
                    </span>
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
                      resetAudioBanner();
                      setHvptChoice(null);
                      onChangeHvptIdx(hvptIdx + 1);
                    }}
                  >
                    Siguiente contraste
                  </button>
                </div>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
