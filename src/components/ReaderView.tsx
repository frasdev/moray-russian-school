import { useMemo, useState } from 'react';
import { STORIES } from '../data/stories';
import { playRussianClip, stopActiveAudio } from '../lib/audio';
import { computeCoverage, formatWordForMode, normalizeLemma, stripStress } from '../lib/text';
import type { LemmaStatus, StorySentence, StoryToken, StressMode } from '../types';
import { SpeakerIcon, StopIcon } from './Icons';

interface ReaderViewProps {
  stressMode: StressMode;
  lemmaStates: Record<string, LemmaStatus>;
  minedSentenceIds: Set<string>;
  onChangeStressMode: (mode: StressMode) => Promise<void>;
  onSetLemmaStatus: (lemma: string, status: LemmaStatus) => Promise<void>;
  onMineSentence: (storyTitle: string, sentence: StorySentence, focusToken: StoryToken) => Promise<void>;
  onRecordFluency: (storyId: string, wpm: number, comprehensionPct: number) => Promise<void>;
  onOpenTutorWithContext: (ctx: {
    lessonTitle: string;
    russianSentence: string;
    tokenSummary: string;
  }) => void;
  onAnnounce: (msg: string) => void;
}

export function ReaderView({
  stressMode,
  lemmaStates,
  minedSentenceIds,
  onChangeStressMode,
  onSetLemmaStatus,
  onMineSentence,
  onRecordFluency,
  onOpenTutorWithContext,
  onAnnounce,
}: ReaderViewProps) {
  const [storyIdx, setStoryIdx] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1 | 1.15>(1);
  const [loopSentence, setLoopSentence] = useState(false);
  const [selectedWord, setSelectedWord] = useState<{
    sentence: StorySentence;
    token: StoryToken;
  } | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const [fluencyStartMs, setFluencyStartMs] = useState<number | null>(null);
  const [measuredWpm, setMeasuredWpm] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const story = STORIES[storyIdx];

  const allTokens = useMemo(
    () => story.sentences.flatMap((s) => s.tokens),
    [story],
  );
  const coverage = useMemo(
    () => computeCoverage(allTokens, lemmaStates),
    [allTokens, lemmaStates],
  );

  const effectiveMode: StressMode = fluencyStartMs !== null ? 'hidden' : stressMode;

  const handlePlaySentence = async (sentence: StorySentence) => {
    const res = await playRussianClip(sentence.audioUrl, sentence.textRu, playbackRate, loopSentence);
    if (res.noteEs) setAudioNote(res.noteEs);
  };

  const handleStartFluency = () => {
    stopActiveAudio();
    setSelectedWord(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setMeasuredWpm(null);
    setFluencyStartMs(Date.now());
    onAnnounce('Modo fluidez iniciado con acentos ocultos.');
  };

  const handleStopFluency = () => {
    if (fluencyStartMs === null) return;
    const elapsedMin = Math.max(0.1, (Date.now() - fluencyStartMs) / 60000);
    const wpm = Math.round(story.wordCount / elapsedMin);
    setMeasuredWpm(wpm);
    setFluencyStartMs(null);
  };

  const handleSubmitQuiz = async () => {
    if (quizSubmitted) return;
    const correctCount = story.questions.filter(
      (q) => quizAnswers[q.id] === q.correctIndex,
    ).length;
    const comprehensionPct = Math.round((correctCount / story.questions.length) * 100);
    setQuizSubmitted(true);
    if (measuredWpm !== null) {
      await onRecordFluency(story.id, measuredWpm, comprehensionPct);
      onAnnounce(
        comprehensionPct >= 80
          ? `Fluidez registrada: ${measuredWpm} PPM con ${comprehensionPct}% de comprensión.`
          : `Comprensión ${comprehensionPct}% (<80%): velocidad descartada.`,
      );
    }
  };

  const selectedLemmaKey = selectedWord ? normalizeLemma(selectedWord.token.lemma) : '';
  const selectedStatus: LemmaStatus = selectedLemmaKey
    ? lemmaStates[selectedLemmaKey] ?? 'unknown'
    : 'unknown';

  return (
    <section aria-labelledby="reader-heading" className="view-stack">
      <div className="row-between">
        <div>
          <h1 id="reader-heading">Lector de input graduado e inspector morfológico</h1>
          <p className="muted">
            Toca cualquier palabra rusa para ver su caso/aspecto, ajustar si ya la conoces o minar la frase a FSRS.
          </p>
        </div>

        <div className="row-wrap">
          <div className="field">
            <label htmlFor="story-select">Historia graduada</label>
            <select
              id="story-select"
              className="select select-inline"
              value={story.id}
              onChange={(e) => {
                const nextIdx = STORIES.findIndex((s) => s.id === e.target.value);
                stopActiveAudio();
                setAudioNote(null);
                setStoryIdx(nextIdx >= 0 ? nextIdx : 0);
                setSelectedWord(null);
                setFluencyStartMs(null);
                setMeasuredWpm(null);
                setQuizSubmitted(false);
                setQuizAnswers({});
              }}
            >
              {STORIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.order}. {s.titleEs} ({s.phase})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="row-between surface-subtle">
        <div className="row-wrap">
          <span className="badge">{story.phase}</span>
          <span className="badge">{story.caseFocus}</span>
          <span className={`badge ${coverage.coveragePct >= 90 ? 'badge-ok' : 'badge-warn'}`}>
            Cobertura conocida: {coverage.coveragePct}% ({coverage.unknownCount} nuevas)
          </span>
        </div>

        <div className="row-wrap">
          <label htmlFor="stress-select" className="muted">Acentos:</label>
          <select
            id="stress-select"
            className="select select-inline"
            disabled={fluencyStartMs !== null}
            value={effectiveMode}
            onChange={(e) => void onChangeStressMode(e.target.value as StressMode)}
          >
            <option value="always">Siempre visibles</option>
            <option value="learning">Solo en nuevas/aprendiendo</option>
            <option value="hidden">Ocultos (fluidez)</option>
          </select>

          <label htmlFor="rate-select" className="muted">Velocidad:</label>
          <select
            id="rate-select"
            className="select select-inline"
            value={String(playbackRate)}
            onChange={(e) => setPlaybackRate(Number(e.target.value) as 0.85 | 1 | 1.15)}
          >
            <option value="0.85">0.85x</option>
            <option value="1">1.0x</option>
            <option value="1.15">1.15x</option>
          </select>

          <button
            type="button"
            aria-pressed={loopSentence}
            className={`btn btn-compact btn-choice ${loopSentence ? 'is-selected' : ''}`}
            onClick={() => setLoopSentence((v) => !v)}
          >
            Bucle {loopSentence ? 'activo' : 'off'}
          </button>
        </div>
      </div>

      {audioNote && (
        <div className="notice">
          <span>{audioNote}</span>
        </div>
      )}

      <div className="reader-layout">
        <article className="surface-card reader-sheet">
          <div className="reader-sheet-head">
            <div className="row-between">
              <h2 className="reader-story-title" lang="ru">
                {effectiveMode === 'hidden' ? stripStress(story.titleRu) : story.titleRu}
              </h2>
              {fluencyStartMs === null ? (
                <button type="button" className="btn btn-compact" onClick={handleStartFluency}>
                  Medir fluidez (sin acentos)
                </button>
              ) : (
                <button type="button" className="btn btn-primary btn-compact" onClick={handleStopFluency}>
                  Terminé de leer → evaluar comprensión
                </button>
              )}
            </div>
            <p className="muted">{story.targetNoteEs}</p>
          </div>

          <div className="reader-sentences">
            {story.sentences.map((sentence, idx) => (
              <div className="reader-sentence-row" key={sentence.id}>
                <span className="reader-sentence-index" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="reader-sentence-content">
                  <div className="ru-display reader-sentence-text">
                    {sentence.tokens.map((tok, i) => {
                      const status = lemmaStates[normalizeLemma(tok.lemma)] ?? 'unknown';
                      const isSelected =
                        selectedWord?.sentence.id === sentence.id &&
                        selectedWord?.token === tok;
                      return (
                        <button
                          key={`${sentence.id}-${i}`}
                          type="button"
                          lang="ru"
                          data-status={status}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="ru-token"
                          onClick={() => setSelectedWord({ sentence, token: tok })}
                        >
                          {formatWordForMode(tok.surface, status, effectiveMode)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="reader-translation">{sentence.translationEs}</p>
                </div>
                <div className="reader-sentence-actions">
                  <button
                    type="button"
                    className="btn btn-icon btn-utility"
                    aria-label={`Escuchar frase ${idx + 1}`}
                    title={`Escuchar frase ${idx + 1}`}
                    onClick={() => void handlePlaySentence(sentence)}
                  >
                    <SpeakerIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-utility"
                    aria-label={`Detener frase ${idx + 1}`}
                    title={`Detener frase ${idx + 1}`}
                    onClick={stopActiveAudio}
                  >
                    <StopIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>

        <aside aria-label="Inspector morfológico" className="surface-card reader-inspector">
          <h2>Inspector morfológico</h2>
          {!selectedWord ? (
            <p className="muted">
              Haz clic en cualquier palabra del texto en ruso para inspeccionar su lema, caso o aspecto, alerta de falso amigo y minado contextual.
            </p>
          ) : (
            <div className="stack">
              <div className="row-between">
                <span className="ru-display" lang="ru">
                  <strong>{selectedWord.token.surface}</strong>
                </span>
                <span className="badge">{selectedWord.token.ipa}</span>
              </div>

              <div>
                <strong>Lema:</strong> <span lang="ru">{selectedWord.token.lemma}</span>
                {selectedWord.token.caseTag && (
                  <>
                    {' · '}
                    <span className="badge">{selectedWord.token.caseTag}</span>
                  </>
                )}
              </div>

              <p>
                <strong>Función:</strong> {selectedWord.token.morphLabelEs}
              </p>
              <p>
                <strong>Significado en español:</strong> {selectedWord.token.glossEs}
              </p>

              {selectedWord.token.aspectPair && (
                <p>
                  <strong>Par aspectual:</strong> <span lang="ru">{selectedWord.token.aspectPair}</span>
                </p>
              )}

              {selectedWord.token.falseFriendNote && (
                <div className="notice notice-danger">
                  <strong>Alerta de falso amigo</strong>
                  <span>{selectedWord.token.falseFriendNote}</span>
                </div>
              )}

              <div className="field">
                <span className="muted">Estado en tu léxico (recalcula cobertura):</span>
                <div className="row-wrap">
                  {(['unknown', 'learning', 'known'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-compact ${selectedStatus === st ? 'btn-active' : ''}`}
                      onClick={() => void onSetLemmaStatus(selectedWord.token.lemma, st)}
                    >
                      {st === 'unknown' ? 'Nueva' : st === 'learning' ? 'Aprendiendo' : 'Conocida'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="row-wrap">
                <button
                  type="button"
                  disabled={minedSentenceIds.has(selectedWord.sentence.id)}
                  className="btn btn-primary btn-compact"
                  onClick={() =>
                    void onMineSentence(story.titleEs, selectedWord.sentence, selectedWord.token)
                  }
                >
                  {minedSentenceIds.has(selectedWord.sentence.id)
                    ? 'Frase ya minada en FSRS ✓'
                    : 'Minar frase a FSRS (N+1)'}
                </button>

                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() =>
                    onOpenTutorWithContext({
                      lessonTitle: `${story.phase} · ${story.titleEs}`,
                      russianSentence: selectedWord.sentence.textRu,
                      tokenSummary: `${selectedWord.token.surface} (lema: ${selectedWord.token.lemma}, ${selectedWord.token.morphLabelEs}, glosa: ${selectedWord.token.glossEs})`,
                    })
                  }
                >
                  Consultar al Tutor
                </button>
              </div>
            </div>
          )}

          <section className="inspector-quiz" aria-labelledby="reader-quiz-heading">
            <h3 id="reader-quiz-heading">Chequeo de comprensión real</h3>
            {measuredWpm !== null && (
              <p className="muted">
                Lectura medida: <strong>{measuredWpm} PPM</strong>. Responde al menos con 80 % de acierto para validar la velocidad.
              </p>
            )}
            {story.questions.map((q) => (
              <div className="stack" key={q.id}>
                <p><strong>{q.questionEs}</strong></p>
                {q.optionsEs.map((opt, idx) => (
                  <label key={opt} className="radio-option">
                    <input
                      type="radio"
                      name={q.id}
                      checked={quizAnswers[q.id] === idx}
                      onChange={() =>
                        setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                      }
                    />
                    <span>{opt}</span>
                  </label>
                ))}
                {quizSubmitted && (
                  <p className="muted">
                    {quizAnswers[q.id] === q.correctIndex ? '✓ ' : '✗ '}
                    {q.explanationEs}
                  </p>
                )}
              </div>
            ))}
            <button
              type="button"
              className="btn btn-compact"
              disabled={quizSubmitted || Object.keys(quizAnswers).length < story.questions.length}
              onClick={() => void handleSubmitQuiz()}
            >
              Comprobar comprensión
            </button>
          </section>
        </aside>
      </div>
    </section>
  );
}
