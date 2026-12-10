import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  CONVERSATION_COMBINATOR,
  CONVERSATION_UNITS,
  PRONUNCIATION_GUIDE_ES,
} from '../data/conversations';
import { playRussianClip, playRussianClipAndWait, stopActiveAudio } from '../lib/audio';
import type { BuilderTile, StrandType } from '../types';
import { MicIcon, SpeakerIcon, StopIcon } from './Icons';
import { PronunciationRecorder } from './PronunciationRecorder';

type UnitModeTab = 'dialogue' | 'chunks' | 'builder' | 'listen';

const UNIT_SHORT_TITLES: Record<string, string> = {
  'conv-u1': 'Presentarse',
  'conv-u2': 'Preguntas',
  'conv-u3': 'Vida y rutina',
  'conv-u4': 'Pedir y reaccionar',
};

const MODE_TABS: Array<{ id: UnitModeTab; label: string }> = [
  { id: 'dialogue', label: 'Diálogo (2 voces)' },
  { id: 'chunks', label: 'Bloques clave' },
  { id: 'builder', label: 'Constructor de oraciones' },
  { id: 'listen', label: 'Escucha → Responde' },
];

interface IndexedTile extends BuilderTile {
  uid: number;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle(tiles: BuilderTile[], seedStr: string): IndexedTile[] {
  const arr: IndexedTile[] = tiles.map((t, idx) => ({ ...t, uid: idx }));
  let state = hashSeed(seedStr) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

interface ConversationalViewProps {
  showPhonetics: boolean;
  onChangeShowPhonetics: (show: boolean) => Promise<void>;
  onOpenTutorWithContext: (ctx: {
    lessonTitle: string;
    russianSentence: string;
    tokenSummary: string;
  }) => void;
  onLogStrand: (strand: StrandType, minutes: number, note?: string) => Promise<void>;
  onAnnounce: (msg: string) => void;
}

export function ConversationalView({
  showPhonetics,
  onChangeShowPhonetics,
  onOpenTutorWithContext,
  onLogStrand,
  onAnnounce,
}: ConversationalViewProps) {
  const [selectedView, setSelectedView] = useState<string>(CONVERSATION_UNITS[0].id);
  const [modeTab, setModeTab] = useState<UnitModeTab>('dialogue');
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1>(1);
  const [activeRecorderId, setActiveRecorderId] = useState<string | null>(null);
  const [playingDialogueSeq, setPlayingDialogueSeq] = useState(false);
  const [activeDialogueTurnId, setActiveDialogueTurnId] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const [builderIdx, setBuilderIdx] = useState(0);
  const [placedTileUids, setPlacedTileUids] = useState<number[]>([]);
  const [builderChecked, setBuilderChecked] = useState(false);
  const [builderPassed, setBuilderPassed] = useState(false);

  const [listenIdx, setListenIdx] = useState(0);
  const [respondedTurnIds, setRespondedTurnIds] = useState<Record<string, boolean>>({});
  const [guideFallbackOpen, setGuideFallbackOpen] = useState(false);

  const [stemIdx, setStemIdx] = useState(0);
  const [endingIdx, setEndingIdx] = useState(0);

  const dialogueSeqRef = useRef(0);
  const guideButtonRef = useRef<HTMLButtonElement | null>(null);
  const guidePopoverId = useId();
  const tabBaseId = useId();
  const tabRefs = useRef<Record<UnitModeTab, HTMLButtonElement | null>>({
    dialogue: null,
    chunks: null,
    builder: null,
    listen: null,
  });

  const isCombinator = selectedView === 'combinator';
  const activeUnit =
    CONVERSATION_UNITS.find((u) => u.id === selectedView) ?? CONVERSATION_UNITS[0];

  const activeChallenge =
    activeUnit.builderChallenges[builderIdx % activeUnit.builderChallenges.length];

  const shuffledTiles = useMemo(
    () =>
      deterministicShuffle(
        [...activeChallenge.correctTiles, ...activeChallenge.distractorTiles],
        activeChallenge.id,
      ),
    [activeChallenge],
  );

  const activeTurn = activeUnit.listenRespond[listenIdx % activeUnit.listenRespond.length];
  const activeStem = CONVERSATION_COMBINATOR[stemIdx % CONVERSATION_COMBINATOR.length];
  const activeEnding = activeStem.endings[endingIdx % activeStem.endings.length];

  const dialogueSpeakers = useMemo(() => {
    const f = activeUnit.dialogue.find((d) => d.speaker === 'female_studio');
    const m = activeUnit.dialogue.find((d) => d.speaker === 'male_studio');
    return {
      female: { ru: f?.speakerName ?? 'А́нна', es: f?.speakerNameEs ?? 'Anna' },
      male: { ru: m?.speakerName ?? 'Макси́м', es: m?.speakerNameEs ?? 'Maksim' },
    };
  }, [activeUnit]);

  const stopDialogueAndAudio = () => {
    dialogueSeqRef.current += 1;
    setPlayingDialogueSeq(false);
    setActiveDialogueTurnId(null);
    stopActiveAudio();
    setAudioNote(null);
  };

  useEffect(() => {
    return () => {
      dialogueSeqRef.current += 1;
    };
  }, []);

  const resetBuilderState = () => {
    setPlacedTileUids([]);
    setBuilderChecked(false);
    setBuilderPassed(false);
    setActiveRecorderId(null);
  };

  const handleSelectUnitOrCombinator = (nextView: string) => {
    stopDialogueAndAudio();
    setSelectedView(nextView);
    setActiveRecorderId(null);
    setBuilderIdx(0);
    resetBuilderState();
    setListenIdx(0);
  };

  const switchModeTab = (nextTab: UnitModeTab, focusTab = false) => {
    stopDialogueAndAudio();
    setModeTab(nextTab);
    setActiveRecorderId(null);
    if (focusTab) {
      tabRefs.current[nextTab]?.focus();
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const idx = MODE_TABS.findIndex((t) => t.id === modeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      switchModeTab(MODE_TABS[(idx + 1) % MODE_TABS.length].id, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      switchModeTab(MODE_TABS[(idx - 1 + MODE_TABS.length) % MODE_TABS.length].id, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      switchModeTab(MODE_TABS[0].id, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      switchModeTab(MODE_TABS[MODE_TABS.length - 1].id, true);
    }
  };

  const playClip = async (url: string, textRu: string, rate: 0.85 | 1 = playbackRate) => {
    dialogueSeqRef.current += 1;
    setPlayingDialogueSeq(false);
    setActiveDialogueTurnId(null);
    const res = await playRussianClip(url, textRu, rate);
    // Solo los avisos reales (fallback/no disponible) abren el .notice: evita CLS en cada clic.
    if (res.source === 'cached_f5_tts' || res.source === 'aborted') setAudioNote(null);
    else if (res.noteEs) setAudioNote(res.noteEs);
  };

  const handlePlayFullDialogue = async () => {
    stopDialogueAndAudio();
    const token = dialogueSeqRef.current;
    setPlayingDialogueSeq(true);
    void onLogStrand('input', 1, `Diálogo ${activeUnit.id}`);

    for (let i = 0; i < activeUnit.dialogue.length; i += 1) {
      if (dialogueSeqRef.current !== token) break;
      const line = activeUnit.dialogue[i];
      setActiveDialogueTurnId(line.id);
      const res = await playRussianClipAndWait(line.audioUrl, line.textRu, playbackRate);
      if (dialogueSeqRef.current !== token || res.source === 'aborted') break;
      if (i < activeUnit.dialogue.length - 1) {
        await waitMs(350);
      }
    }

    if (dialogueSeqRef.current === token) {
      setPlayingDialogueSeq(false);
      setActiveDialogueTurnId(null);
    }
  };

  const handleCheckBuilder = () => {
    if (placedTileUids.length === 0 || builderChecked) return;
    const placedText = placedTileUids
      .map((uid) => shuffledTiles.find((t) => t.uid === uid)?.textRu ?? '')
      .join(' ')
      .trim();
    const ok = placedText === activeChallenge.targetRu;
    setBuilderChecked(true);
    setBuilderPassed(ok);
    if (ok) {
      void playClip(activeChallenge.audioUrl, activeChallenge.targetRu, playbackRate);
      void onLogStrand('output', 1, `Constructor ${activeChallenge.id}`);
      onAnnounce('Oración correcta.');
    } else {
      onAnnounce('Revisa el orden o las piezas elegidas.');
    }
  };

  const hasNativePopover =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  return (
    <section aria-labelledby="conv-heading" className="view-stack">
      <div className="conv-header">
        <h1 id="conv-heading">Ruso conversacional</h1>

        <div className="row-wrap">
          <button
            type="button"
            className={`btn btn-compact btn-choice ${showPhonetics ? 'is-selected' : ''}`}
            aria-pressed={showPhonetics}
            onClick={() => void onChangeShowPhonetics(!showPhonetics)}
          >
            Lectura fácil: {showPhonetics ? 'Sí' : 'No'}
          </button>
          <button
            ref={guideButtonRef}
            type="button"
            className="btn btn-compact btn-utility"
            aria-label="Guía rápida de lectura fácil"
            {...(hasNativePopover
              ? { popoverTarget: guidePopoverId }
              : {
                  'aria-expanded': guideFallbackOpen,
                  onClick: () => setGuideFallbackOpen((v) => !v),
                })}
          >
            ? Guía
          </button>
        </div>
      </div>

      <div
        id={guidePopoverId}
        popover={hasNativePopover ? 'auto' : undefined}
        hidden={!hasNativePopover && !guideFallbackOpen}
        aria-label="Guía rápida de lectura fácil"
        className="guide-popover"
      >
        <div className="guide-popover-head">
          <h2>Guía rápida de lectura fácil (8 claves)</h2>
          <button
            type="button"
            className="btn btn-icon btn-utility"
            aria-label="Cerrar guía"
            {...(hasNativePopover
              ? {
                  popoverTarget: guidePopoverId,
                  popoverTargetAction: 'hide' as const,
                  onClick: () => guideButtonRef.current?.focus(),
                }
              : {
                  onClick: () => {
                    setGuideFallbackOpen(false);
                    guideButtonRef.current?.focus();
                  },
                })}
          >
            ✕
          </button>
        </div>
        <ul>
          {PRONUNCIATION_GUIDE_ES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      <div className="rail-scroll unit-rail" role="group" aria-label="Unidades de conversación">
        {CONVERSATION_UNITS.map((unit) => {
          const active = selectedView === unit.id;
          return (
            <button
              key={unit.id}
              type="button"
              aria-pressed={active}
              className={`unit-chip ${active ? 'is-selected' : ''}`}
              onClick={() => handleSelectUnitOrCombinator(unit.id)}
            >
              <span className="unit-chip-index" aria-hidden="true">
                {String(unit.order).padStart(2, '0')}
              </span>
              <span>{UNIT_SHORT_TITLES[unit.id] ?? unit.titleEs}</span>
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={isCombinator}
          className={`unit-chip ${isCombinator ? 'is-selected' : ''}`}
          onClick={() => handleSelectUnitOrCombinator('combinator')}
        >
          <span className="unit-chip-index" aria-hidden="true">
            5×4
          </span>
          <span>Combinador libre</span>
        </button>
      </div>

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      {isCombinator ? (
        <div className="view-stack">
          <div className="unit-intro">
            <h2>Combinador libre de frases (5 × 4)</h2>
            <span className="unit-goal hide-sm">
              Elige un comienzo y un complemento para armar frases útiles sin teclado ruso.
            </span>
          </div>

          <div className="grid-2">
            <div className="surface-card">
              <h3>1. Elige un comienzo</h3>
              <div className="stack">
                {CONVERSATION_COMBINATOR.map((stem, idx) => {
                  const active = idx === stemIdx;
                  return (
                    <button
                      key={stem.id}
                      type="button"
                      aria-pressed={active}
                      className={`btn btn-choice combinator-option ${active ? 'is-selected' : ''}`}
                      onClick={() => {
                        stopDialogueAndAudio();
                        setStemIdx(idx);
                        setEndingIdx(0);
                      }}
                    >
                      <span lang="ru">{stem.textRu}</span>
                      {showPhonetics && <span className="muted">({stem.pronEs})</span>}
                      <span className="muted">· {stem.meaningEs}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="surface-card">
              <h3>2. Completa la frase</h3>
              <div className="stack">
                {activeStem.endings.map((ending, idx) => {
                  const active = idx === endingIdx;
                  return (
                    <button
                      key={ending.id}
                      type="button"
                      aria-pressed={active}
                      className={`btn btn-choice combinator-option ${active ? 'is-selected' : ''}`}
                      onClick={() => {
                        stopDialogueAndAudio();
                        setEndingIdx(idx);
                      }}
                    >
                      <span lang="ru">{ending.endingRu}</span>
                      {showPhonetics && <span className="muted">({ending.endingPronEs})</span>}
                      <span className="muted">· {ending.endingEs}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <article className="surface-card combinator-stage">
            <div className="row-between">
              <div className="stack">
                <p className="ru-display" lang="ru">
                  <strong>{activeEnding.fullTextRu}</strong>
                </p>
                {showPhonetics && <p className="pron-guide">{activeEnding.fullPronEs}</p>}
                <p>{activeEnding.fullTranslationEs}</p>
              </div>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary btn-icon"
                  aria-label="Escuchar frase (1.0x)"
                  title="Escuchar frase (1.0x)"
                  onClick={() =>
                    void playClip(activeEnding.audioUrl, activeEnding.fullTextRu, 1)
                  }
                >
                  <SpeakerIcon />
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  aria-label="Escuchar frase despacio (0.85x)"
                  title="Escuchar despacio (0.85x)"
                  onClick={() =>
                    void playClip(activeEnding.audioUrl, activeEnding.fullTextRu, 0.85)
                  }
                >
                  0.85x
                </button>
              </div>
            </div>

            <PronunciationRecorder
              key={activeEnding.fullId}
              targetTextRu={activeEnding.fullTextRu}
              targetAudioUrl={activeEnding.audioUrl}
              onEvaluated={() => void onLogStrand('output', 1, `Combinador ${activeEnding.fullId}`)}
            />
          </article>
        </div>
      ) : (
        <div className="view-stack">
          <div className="unit-intro">
            <h2>
              Unidad {activeUnit.order} · {activeUnit.titleEs}
            </h2>
            <span className="unit-goal hide-sm">{activeUnit.goalEs}</span>
          </div>

          <div
            className="subnav-strip rail-scroll"
            role="tablist"
            aria-label="Modos de práctica conversacional"
          >
            {MODE_TABS.map((t) => {
              const selected = modeTab === t.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[t.id] = el;
                  }}
                  id={`${tabBaseId}-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${tabBaseId}-panel-${t.id}`}
                  tabIndex={selected ? 0 : -1}
                  className="nav-pill"
                  onClick={() => switchModeTab(t.id)}
                  onKeyDown={handleTabKeyDown}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${tabBaseId}-panel-dialogue`}
            aria-labelledby={`${tabBaseId}-tab-dialogue`}
            hidden={modeTab !== 'dialogue'}
          >
            <div className="stack">
              <div className="row-between surface-subtle dialogue-toolbar">
                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn btn-primary btn-compact"
                    disabled={playingDialogueSeq}
                    onClick={() => void handlePlayFullDialogue()}
                  >
                    <SpeakerIcon />
                    {playingDialogueSeq ? (
                      'Reproduciendo…'
                    ) : (
                      <>
                        Escuchar<span className="hide-sm"> diálogo completo</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-compact"
                    aria-label="Detener diálogo"
                    title="Detener"
                    onClick={stopDialogueAndAudio}
                  >
                    <StopIcon /> Detener
                  </button>
                  <div
                    className="segmented-control"
                    role="group"
                    aria-label="Velocidad de reproducción"
                  >
                    <button
                      type="button"
                      className="segmented-btn"
                      aria-pressed={playbackRate === 1}
                      onClick={() => setPlaybackRate(1)}
                    >
                      1.0x
                    </button>
                    <button
                      type="button"
                      className="segmented-btn"
                      aria-pressed={playbackRate === 0.85}
                      onClick={() => setPlaybackRate(0.85)}
                    >
                      0.85x
                    </button>
                  </div>
                </div>

                <div className="row-wrap hide-sm">
                  <span className="speaker-pill" data-speaker="female_studio">
                    <span className="speaker-dot" aria-hidden="true" />
                    <strong lang="ru">{dialogueSpeakers.female.ru}</strong>
                    <span className="speaker-es">· {dialogueSpeakers.female.es}</span>
                  </span>
                  <span className="speaker-pill" data-speaker="male_studio">
                    <span className="speaker-dot" aria-hidden="true" />
                    <strong lang="ru">{dialogueSpeakers.male.ru}</strong>
                    <span className="speaker-es">· {dialogueSpeakers.male.es}</span>
                  </span>
                </div>
              </div>

              <div className="surface-card dialogue-sheet">
                {activeUnit.dialogue.map((line, idx) => {
                  const recorderOpen = activeRecorderId === line.id;
                  const isSpeakingNow = activeDialogueTurnId === line.id;
                  return (
                    <article
                      key={line.id}
                      data-speaker={line.speaker}
                      className={`dialogue-turn ${isSpeakingNow ? 'is-speaking' : ''}`}
                    >
                      <div className="dialogue-turn-head">
                        <div className="row-wrap">
                          <span className="turn-index" aria-hidden="true">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="speaker-pill" data-speaker={line.speaker}>
                            <span className="speaker-dot" aria-hidden="true" />
                            <strong lang="ru">{line.speakerName}</strong>
                            <span className="speaker-es">· {line.speakerNameEs}</span>
                          </span>
                        </div>
                        <div className="row-wrap">
                          <button
                            type="button"
                            className="btn btn-icon"
                            aria-label={`Escuchar turno ${idx + 1}: ${line.speakerName} (${line.speakerNameEs})`}
                            title="Escuchar"
                            onClick={() => void playClip(line.audioUrl, line.textRu, playbackRate)}
                          >
                            <SpeakerIcon />
                          </button>
                          <button
                            type="button"
                            className={`btn btn-icon btn-choice ${recorderOpen ? 'is-selected' : ''}`}
                            aria-label={
                              recorderOpen
                                ? `Cerrar práctica de voz del turno ${idx + 1}`
                                : `Practicar mi voz en turno ${idx + 1}`
                            }
                            title={recorderOpen ? 'Cerrar práctica de voz' : 'Practicar mi voz'}
                            aria-expanded={recorderOpen}
                            onClick={() =>
                              setActiveRecorderId(recorderOpen ? null : line.id)
                            }
                          >
                            <MicIcon />
                          </button>
                        </div>
                      </div>

                      <div className="dialogue-turn-body">
                        <p className="ru-display" lang="ru">
                          {line.textRu}
                        </p>
                        {showPhonetics && <p className="pron-guide">{line.pronEs}</p>}
                        <p className="dialogue-translation">{line.translationEs}</p>
                        {line.noteEs && <p className="muted">{line.noteEs}</p>}

                        {recorderOpen && (
                          <PronunciationRecorder
                            key={line.id}
                            targetTextRu={line.textRu}
                            targetAudioUrl={line.audioUrl}
                            onEvaluated={() =>
                              void onLogStrand('output', 1, `Diálogo ${line.id}`)
                            }
                          />
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            role="tabpanel"
            id={`${tabBaseId}-panel-chunks`}
            aria-labelledby={`${tabBaseId}-tab-chunks`}
            hidden={modeTab !== 'chunks'}
          >
            <div className="grid-2">
              {activeUnit.chunks.map((chunk) => {
                const recorderOpen = activeRecorderId === chunk.id;
                const chunkSpeaker =
                  chunk.voice === 'female_studio'
                    ? dialogueSpeakers.female
                    : dialogueSpeakers.male;
                return (
                  <article
                    key={chunk.id}
                    data-speaker={chunk.voice}
                    className="surface-card chunk-card"
                  >
                    <div className="chunk-card-head">
                      <span className="speaker-pill" data-speaker={chunk.voice}>
                        <span className="speaker-dot" aria-hidden="true" />
                        <strong lang="ru">{chunkSpeaker.ru}</strong>
                        <span className="speaker-es">· {chunkSpeaker.es}</span>
                      </span>
                      <div className="row-wrap">
                        <button
                          type="button"
                          className="btn btn-icon"
                          aria-label={`Escuchar bloque: ${chunk.meaningEs} (1.0x)`}
                          title="Escuchar (1.0x)"
                          onClick={() => void playClip(chunk.audioUrl, chunk.textRu, 1)}
                        >
                          <SpeakerIcon />
                        </button>
                        <button
                          type="button"
                          className="btn btn-compact"
                          aria-label={`Escuchar bloque despacio: ${chunk.meaningEs} (0.85x)`}
                          title="Escuchar despacio (0.85x)"
                          onClick={() => void playClip(chunk.audioUrl, chunk.textRu, 0.85)}
                        >
                          0.85x
                        </button>
                        <button
                          type="button"
                          className={`btn btn-icon btn-choice ${recorderOpen ? 'is-selected' : ''}`}
                          aria-label={
                            recorderOpen
                              ? `Cerrar práctica de voz: ${chunk.meaningEs}`
                              : `Practicar mi voz: ${chunk.meaningEs}`
                          }
                          title={recorderOpen ? 'Cerrar práctica de voz' : 'Practicar mi voz'}
                          aria-expanded={recorderOpen}
                          onClick={() =>
                            setActiveRecorderId(recorderOpen ? null : chunk.id)
                          }
                        >
                          <MicIcon />
                        </button>
                      </div>
                    </div>

                    <p className="ru-display" lang="ru">
                      {chunk.textRu}
                    </p>
                    {showPhonetics && <p className="pron-guide">{chunk.pronEs}</p>}
                    <p>
                      <strong>{chunk.meaningEs}</strong>
                    </p>
                    <p className="muted">{chunk.usageEs}</p>

                    <div className="chunk-card-footer row-wrap">
                      <button
                        type="button"
                        className="btn btn-compact btn-utility"
                        onClick={() =>
                          onOpenTutorWithContext({
                            lessonTitle: `Conversación · ${activeUnit.titleEs}`,
                            russianSentence: chunk.textRu,
                            tokenSummary: `${chunk.meaningEs}. ${chunk.usageEs}`,
                          })
                        }
                      >
                        Preguntar al Tutor
                      </button>
                    </div>

                    {recorderOpen && (
                      <PronunciationRecorder
                        key={chunk.id}
                        targetTextRu={chunk.textRu}
                        targetAudioUrl={chunk.audioUrl}
                        onEvaluated={() =>
                          void onLogStrand('output', 1, `Chunk ${chunk.id}`)
                        }
                      />
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            id={`${tabBaseId}-panel-builder`}
            aria-labelledby={`${tabBaseId}-tab-builder`}
            hidden={modeTab !== 'builder'}
          >
            <article className="surface-card">
              <div className="row-between">
                <h3>
                  Reto {(builderIdx % activeUnit.builderChallenges.length) + 1} de{' '}
                  {activeUnit.builderChallenges.length}
                </h3>
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => {
                    stopDialogueAndAudio();
                    setBuilderIdx((prev) => prev + 1);
                    resetBuilderState();
                  }}
                >
                  Saltar reto
                </button>
              </div>

              <p>
                <strong>{activeChallenge.promptEs}</strong>
              </p>

              <div className="tile-slot" role="group" aria-label="Oración en construcción">
                {placedTileUids.length === 0 ? (
                  <span className="muted">
                    Toca las piezas rusas de abajo en orden para escucharlas y construir tu frase.
                  </span>
                ) : (
                  placedTileUids.map((uid) => {
                    const tile = shuffledTiles.find((t) => t.uid === uid);
                    if (!tile) return null;
                    return (
                      <button
                        key={`placed-${uid}`}
                        type="button"
                        disabled={builderChecked}
                        className="btn btn-compact tile-placed"
                        onClick={() =>
                          setPlacedTileUids((prev) => prev.filter((id) => id !== uid))
                        }
                      >
                        <span lang="ru">{tile.textRu}</span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="tile-bank" role="group" aria-label="Banco de piezas disponibles">
                {shuffledTiles.map((tile) => {
                  const alreadyPlaced = placedTileUids.includes(tile.uid);
                  return (
                    <button
                      key={`bank-${tile.uid}`}
                      type="button"
                      disabled={alreadyPlaced || builderChecked}
                      className="btn tile-btn"
                      onClick={() => {
                        void playClip(tile.audioUrl, tile.textRu, playbackRate);
                        setPlacedTileUids((prev) => [...prev, tile.uid]);
                      }}
                    >
                      <span className="tile-head">
                        <span lang="ru" className="ru-inline-lg">
                          {tile.textRu}
                        </span>
                        <SpeakerIcon />
                      </span>
                      <span className="tile-gloss muted">
                        {showPhonetics ? `${tile.pronEs} · ` : ''}
                        {tile.glossEs}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={placedTileUids.length === 0 || builderChecked}
                  onClick={handleCheckBuilder}
                >
                  Comprobar oración
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  disabled={placedTileUids.length === 0 || builderChecked}
                  onClick={() => {
                    setPlacedTileUids([]);
                    stopDialogueAndAudio();
                  }}
                >
                  Limpiar
                </button>
              </div>

              {builderChecked && (
                <div className={`notice ${builderPassed ? 'notice-ok' : 'notice-danger'}`}>
                  <strong>
                    {builderPassed ? '¡Oración correcta!' : 'Revisa las piezas elegidas'}
                  </strong>
                  <span>
                    Frase objetivo: <strong lang="ru">{activeChallenge.targetRu}</strong>
                    {showPhonetics && (
                      <>
                        {' '}
                        · <span className="pron-guide">{activeChallenge.pronEs}</span>
                      </>
                    )}
                  </span>
                  <span>{activeChallenge.tipEs}</span>
                  <div className="row-wrap">
                    {!builderPassed && (
                      <button
                        type="button"
                        className="btn btn-compact"
                        onClick={resetBuilderState}
                      >
                        Reintentar
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-compact"
                      onClick={() => {
                        stopDialogueAndAudio();
                        setBuilderIdx((prev) => prev + 1);
                        resetBuilderState();
                      }}
                    >
                      Siguiente reto
                    </button>
                  </div>

                  {builderPassed && (
                    <div className="mt-sm">
                      <PronunciationRecorder
                        key={`builder-rec-${activeChallenge.id}`}
                        targetTextRu={activeChallenge.targetRu}
                        targetAudioUrl={activeChallenge.audioUrl}
                        onEvaluated={() =>
                          void onLogStrand('output', 1, `Voz constructor ${activeChallenge.id}`)
                        }
                      />
                    </div>
                  )}
                </div>
              )}
            </article>
          </div>

          <div
            role="tabpanel"
            id={`${tabBaseId}-panel-listen`}
            aria-labelledby={`${tabBaseId}-tab-listen`}
            hidden={modeTab !== 'listen'}
          >
            <div className="stack">
              <article className="surface-card">
                <div className="row-between">
                  <h3>
                    Intercambio {(listenIdx % activeUnit.listenRespond.length) + 1} de{' '}
                    {activeUnit.listenRespond.length}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-compact"
                    onClick={() => {
                      stopDialogueAndAudio();
                      setListenIdx((prev) => prev + 1);
                    }}
                  >
                    Siguiente intercambio
                  </button>
                </div>

                <p>{activeTurn.promptEs}</p>

                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn btn-primary btn-compact"
                    onClick={() =>
                      void playClip(activeTurn.promptAudioUrl, activeTurn.promptRu, 1)
                    }
                  >
                    <SpeakerIcon /> 1. Escuchar pregunta
                  </button>
                  <button
                    type="button"
                    className="btn btn-compact"
                    aria-label="Escuchar pregunta despacio (0.85x)"
                    title="Escuchar despacio (0.85x)"
                    onClick={() =>
                      void playClip(activeTurn.promptAudioUrl, activeTurn.promptRu, 0.85)
                    }
                  >
                    0.85x
                  </button>
                </div>

                <details key={activeTurn.id} className="disclosure">
                  <summary>Ver transcripción y pista de respuesta</summary>
                  <div className="stack mt-sm">
                    <p className="ru-display" lang="ru">
                      {activeTurn.promptRu}
                    </p>
                    {showPhonetics && <p className="pron-guide">{activeTurn.promptPronEs}</p>}
                    <p className="muted">{activeTurn.hintEs}</p>
                  </div>
                </details>

                <PronunciationRecorder
                  key={`lr-rec-${activeTurn.id}`}
                  targetLabel="Referencia esperada:"
                  targetTextRu={activeTurn.modelReplyRu}
                  targetAudioUrl={activeTurn.modelReplyAudioUrl}
                  onEvaluated={() => {
                    setRespondedTurnIds((prev) => ({ ...prev, [activeTurn.id]: true }));
                    void onLogStrand('output', 1, `Escucha-Responde ${activeTurn.id}`);
                  }}
                />
              </article>

              <details
                key={`model-${activeTurn.id}`}
                data-speaker={activeTurn.modelReplySpeaker}
                className="disclosure disclosure-model"
              >
                <summary>
                  Respuesta modelo{respondedTurnIds[activeTurn.id] ? ' · Evaluado ✓' : ''}
                </summary>
                <div className="stack mt-sm">
                  <div className="row-wrap">
                    <button
                      type="button"
                      className="btn btn-compact"
                      aria-label="Escuchar respuesta modelo (1.0x)"
                      title="Escuchar respuesta modelo (1.0x)"
                      onClick={() =>
                        void playClip(activeTurn.modelReplyAudioUrl, activeTurn.modelReplyRu, 1)
                      }
                    >
                      <SpeakerIcon /> Escuchar modelo (1.0x)
                    </button>
                    <button
                      type="button"
                      className="btn btn-compact"
                      aria-label="Escuchar respuesta modelo despacio (0.85x)"
                      title="Escuchar despacio (0.85x)"
                      onClick={() =>
                        void playClip(
                          activeTurn.modelReplyAudioUrl,
                          activeTurn.modelReplyRu,
                          0.85,
                        )
                      }
                    >
                      0.85x
                    </button>
                  </div>
                  <p className="ru-display" lang="ru">
                    {activeTurn.modelReplyRu}
                  </p>
                  {showPhonetics && <p className="pron-guide">{activeTurn.modelReplyPronEs}</p>}
                  <p>{activeTurn.modelReplyEs}</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
