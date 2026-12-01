import { describe, expect, it } from 'vitest';
import { Rating, State } from 'ts-fsrs';
import {
  computeCoverage,
  formatWordForMode,
  stripStress,
  toF5TtsStress,
} from '../src/lib/text';
import {
  applyCardReview,
  buildCardRecordFromSeed,
  getQueueHealth,
  getScheduler,
  interleaveByCategory,
  previewCardRatings,
  selectDailyQueue,
} from '../src/lib/fsrs';
import { parseAndValidateBackup } from '../src/lib/db';
import { computeRealMetrics } from '../src/lib/metrics';
import {
  getTutorHealth,
  handleTutorRequest,
  validateTutorPayload,
} from '../server/tutorProxy';
import type { SrsCardSeed, StoryToken } from '../src/types';

describe('text utilities & F5-TTS stress conversion', () => {
  it('strips combining acute stress while preserving ё', () => {
    expect(stripStress('молоко́ и всё ещё')).toBe('молоко и всё ещё');
  });

  it('toggles stress marks based on user lemma status', () => {
    expect(formatWordForMode('кни́гу', 'known', 'always')).toBe('кни́гу');
    expect(formatWordForMode('кни́гу', 'known', 'learning')).toBe('книгу');
    expect(formatWordForMode('кни́гу', 'learning', 'learning')).toBe('кни́гу');
    expect(formatWordForMode('кни́гу', 'unknown', 'hidden')).toBe('книгу');
  });

  it('converts U+0301 acute accents into F5-TTS-Russian +vowel syntax', () => {
    expect(toF5TtsStress('У́тром я пью ко́фе с молоко́м.')).toBe('+Утром я пью к+офе с молок+ом.');
    expect(toF5TtsStress('Ста́рый за́мок и большо́й замо́к.')).toBe('Ст+арый з+амок и больш+ой зам+ок.');
    expect(toF5TtsStress('Всё идёт хорошо́.')).toBe('Всё идёт хорош+о.');
  });

  it('computes lexical coverage across unique lemmas', () => {
    const tokens: StoryToken[] = [
      {
        surface: 'Брат',
        lemma: 'брат',
        pos: 'noun',
        morphLabelEs: 'Nom sg',
        glossEs: 'hermano',
        ipa: '[brat]',
      },
      {
        surface: 'чита́ет',
        lemma: 'чита́ть',
        pos: 'verb',
        morphLabelEs: 'Pres 3sg',
        glossEs: 'lee',
        ipa: '[tɕɪˈtaɪt]',
      },
      {
        surface: 'кни́гу',
        lemma: 'кни́га',
        pos: 'noun',
        morphLabelEs: 'Acus sg',
        glossEs: 'libro',
        ipa: '[ˈknʲigu]',
      },
      {
        surface: 'бра́та',
        lemma: 'брат',
        pos: 'noun',
        morphLabelEs: 'Gen sg',
        glossEs: 'del hermano',
        ipa: '[ˈbratə]',
      },
    ];
    const coverage = computeCoverage(tokens, {
      брат: 'known',
      читать: 'known',
      книга: 'learning',
    });
    expect(coverage.totalUniqueLemmas).toBe(3);
    expect(coverage.knownCount).toBe(2);
    expect(coverage.learningCount).toBe(1);
    expect(coverage.coveragePct).toBe(67);
  });
});

describe('FSRS v6 scheduling, interleaving & anti-debt', () => {
  const sampleSeed = (id: string, category: string): SrsCardSeed => ({
    id,
    template: 'cloze',
    category,
    lemma: `lemma_${id}`,
    promptEs: 'Completa el caso',
    sentenceRu: 'Я чита́ю [___].',
    answerRu: 'кни́гу',
    translationEs: 'Leo un libro.',
    explanationEs: 'Acusativo femenino singular.',
  });

  it('schedules reviews via ts-fsrs v6 DefaultScheduler and returns non-mutating previews', async () => {
    const scheduler = await getScheduler(0.9);
    const now = new Date('2026-12-01T10:00:00Z');
    const card = buildCardRecordFromSeed(scheduler, sampleSeed('c1', 'Acusativo'), now);
    expect(card.state).toBe(State.New);

    const previews = previewCardRatings(scheduler, card, now);
    expect(previews).toHaveLength(4);
    expect(card.reps).toBe(0);

    const reviewed = applyCardReview(scheduler, card, Rating.Good, now);
    expect(reviewed.stateBefore).toBe(State.New);
    expect(reviewed.updatedCard.reps).toBe(1);
    expect(reviewed.updatedCard.stability).toBeGreaterThan(0);
    expect(Date.parse(reviewed.updatedCard.dueAt)).toBeGreaterThan(now.getTime());
  });

  it('interleaves categories and enforces daily new-card cap', async () => {
    const scheduler = await getScheduler(0.9);
    const now = new Date('2026-12-01T10:00:00Z');
    const raw = [
      buildCardRecordFromSeed(scheduler, sampleSeed('1', 'Acusativo'), now),
      buildCardRecordFromSeed(scheduler, sampleSeed('2', 'Acusativo'), now),
      buildCardRecordFromSeed(scheduler, sampleSeed('3', 'Genitivo'), now),
      buildCardRecordFromSeed(scheduler, sampleSeed('4', 'Aspecto'), now),
    ];

    const interleaved = interleaveByCategory(raw);
    expect(interleaved.map((c) => c.category)).toEqual([
      'Acusativo',
      'Genitivo',
      'Acusativo',
      'Aspecto',
    ]);

    const selection = selectDailyQueue(raw, now, 3, 1);
    expect(selection.dueReviews).toHaveLength(0);
    expect(selection.newAllowed).toHaveLength(2);
    expect(selection.queue).toHaveLength(2);
  });

  it('triggers anti-debt warning when backlog exceeds 15m/30m threshold', () => {
    const calm = getQueueHealth(8, '15m');
    expect(calm.overBudget).toBe(false);

    const heavy = getQueueHealth(22, '15m');
    expect(heavy.overBudget).toBe(true);
    expect(heavy.shouldPauseNewCards).toBe(true);
    expect(heavy.messageEs).toContain('22 repasos');
  });
});

describe('Real SLA metrics & backup validation', () => {
  it('computes PI non-positional accuracy and gates WPM at >=80% comprehension', async () => {
    const scheduler = await getScheduler(0.9);
    const now = new Date('2026-12-01T12:00:00Z');
    const matureCard = buildCardRecordFromSeed(
      scheduler,
      {
        id: 'm1',
        template: 'cloze',
        category: 'Acusativo',
        lemma: 'кни́га',
        promptEs: 'Completa',
        sentenceRu: 'Я чита́ю кни́гу.',
        answerRu: 'кни́гу',
        translationEs: 'Leo un libro.',
        explanationEs: 'Acusativo.',
      },
      now,
    );
    matureCard.stability = 25;

    const summary = computeRealMetrics({
      srsCards: [matureCard],
      revlogs: [
        {
          cardId: 'm1',
          rating: Rating.Good,
          stateBefore: State.Review,
          reviewedAt: now.toISOString(),
          scheduledDays: 10,
        },
        {
          cardId: 'm1',
          rating: Rating.Again,
          stateBefore: State.Review,
          reviewedAt: now.toISOString(),
          scheduledDays: 0,
        },
      ],
      piResults: [
        { drillId: 'p1', category: 'Acusativo OVS', nonPositional: true, correct: true, answeredAt: now.toISOString() },
        { drillId: 'p2', category: 'Acusativo OVS', nonPositional: true, correct: false, answeredAt: now.toISOString() },
        { drillId: 'p3', category: 'Afectivo', nonPositional: false, correct: true, answeredAt: now.toISOString() },
      ],
      hvptResults: [
        { trialId: 'h1', contrastId: 'y_vs_i', correct: true, answeredAt: now.toISOString() },
      ],
      strandLogs: [
        { strand: 'language_focused', minutes: 25, loggedAt: now.toISOString() },
        { strand: 'input', minutes: 15, loggedAt: now.toISOString() },
      ],
      fluencyResults: [
        { storyId: 's1', wpm: 130, comprehensionPct: 50, counted: false, recordedAt: now.toISOString() },
        { storyId: 's1', wpm: 72, comprehensionPct: 100, counted: true, recordedAt: now.toISOString() },
      ],
      lemmaStates: { брат: 'known' },
      phase0Completed: true,
      now,
    });

    expect(summary.consolidated21d).toBe(1);
    expect(summary.piNonPositional.total).toBe(2);
    expect(summary.piNonPositional.accuracyPct).toBe(50);
    expect(summary.fluency.validSessions).toBe(1);
    expect(summary.fluency.rejectedLowComprehension).toBe(1);
    expect(summary.fluency.latestWpm).toBe(72);
    expect(summary.fourStrands7d.languageFocusedOverBudget).toBe(true);
    expect(summary.observedRetentionPct).toBe(50);
  });

  it('rejects malformed backup JSON safely', () => {
    expect(() => parseAndValidateBackup('not-json')).toThrow();
    expect(() => parseAndValidateBackup('{"version":2}')).toThrow();
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          version: 1,
          exportedAt: '2026-12-01T00:00:00Z',
          settings: { pace: '15m' },
          lemmaStates: [],
          srsCards: [{ id: 'bad', dueAt: 'not-a-date' }],
          revlogs: [],
          piResults: [],
          hvptResults: [],
          strandLogs: [],
          fluencyResults: [],
        }),
      ),
    ).toThrow(/Tarjeta SRS inválida/);
  });
});

describe('MiniMax local tutor proxy', () => {
  it('reports health without exposing secrets and rejects missing key with 503', async () => {
    expect(getTutorHealth({})).toEqual({
      ok: true,
      tutorConfigured: false,
      provider: 'minimax',
      model: 'MiniMax-M3.1-Flash',
    });

    const res = await handleTutorRequest({ userInput: 'Я читал книга' }, {});
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('missing_api_key');
  });

  it('validates payloads and extracts only text blocks from MiniMax Anthropic response', async () => {
    expect(validateTutorPayload({ userInput: '   ' }).ok).toBe(false);

    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          model: 'MiniMax-M3.1-Flash',
          content: [
            { type: 'thinking', thinking: 'internal chain' },
            { type: 'text', text: '1. Corrección: Я чита́л кни́гу.' },
            { type: 'text', text: '2. Por qué: objeto directo en acusativo femenino (-у).' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const res = await handleTutorRequest(
      {
        userInput: 'Я читал книга',
        context: { lessonTitle: 'Fase 1 · Acusativo', russianSentence: 'Я чита́ю кни́гу.' },
      },
      { MINIMAX_API_KEY: 'test-key' },
      mockFetch,
    );

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.reply).toContain('Я чита́л кни́гу');
    expect(res.body.reply).not.toContain('internal chain');
  });
});
