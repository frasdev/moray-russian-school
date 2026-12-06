import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Rating, State } from 'ts-fsrs';
import {
  CONVERSATION_COMBINATOR,
  CONVERSATION_UNITS,
  PRONUNCIATION_GUIDE_ES,
} from '../src/data/conversations';
import {
  getPronunciationHealth,
  resolveSafeTargetAudioPath,
  validatePronunciationPayload,
} from '../server/pronunciationProxy';
import {
  computeCoverage,
  formatWordForMode,
  stripStress,
  toF5TtsStress,
  toLocalDateKey,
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
import {
  CYRILLIC_GROUPS,
  CYRILLIC_RECOGNITION_DRILL,
  CYRILLIC_WORD_AUDIO_MAP,
} from '../src/data/cyrillic';
import { HVPT_TRIALS } from '../src/data/hvpt';
import { PI_DRILLS } from '../src/data/piDrills';
import { SRS_SEED_CARDS } from '../src/data/srsSeeds';
import { STORIES } from '../src/data/stories';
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

  it('formats local calendar dates across midnight boundaries via toLocalDateKey', () => {
    const beforeMidnight = new Date(2026, 11, 1, 23, 59, 0);
    const afterMidnight = new Date(2026, 11, 2, 0, 1, 0);
    expect(toLocalDateKey(beforeMidnight)).toBe('2026-12-01');
    expect(toLocalDateKey(afterMidnight)).toBe('2026-12-02');
    expect(toLocalDateKey(afterMidnight.toISOString())).toBe('2026-12-02');
    expect(toLocalDateKey('not-a-date')).toBe('');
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

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          version: 1,
          exportedAt: '2026-12-01T00:00:00Z',
          settings: { pace: '15m', visitedCyrillicGroups: ['invalid_group'] },
          lemmaStates: [],
          srsCards: [],
          revlogs: [],
          piResults: [],
          hvptResults: [],
          strandLogs: [],
          fluencyResults: [],
        }),
      ),
    ).toThrow(/Bloques de cirílico/);

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          version: 1,
          exportedAt: '2026-12-01T00:00:00Z',
          settings: { pace: '15m', showPhonetics: 'yes' },
          lemmaStates: [],
          srsCards: [],
          revlogs: [],
          piResults: [],
          hvptResults: [],
          strandLogs: [],
          fluencyResults: [],
        }),
      ),
    ).toThrow(/pronunciación fácil/);

    const withPhonetics = parseAndValidateBackup(
      JSON.stringify({
        version: 1,
        exportedAt: '2026-12-01T00:00:00Z',
        settings: { pace: '15m', showPhonetics: false },
        lemmaStates: [],
        srsCards: [],
        revlogs: [],
        piResults: [],
        hvptResults: [],
        strandLogs: [],
        fluencyResults: [],
      }),
    );
    expect(withPhonetics.settings.showPhonetics).toBe(false);

    const legacyBackup = parseAndValidateBackup(
      JSON.stringify({
        version: 1,
        exportedAt: '2026-12-01T00:00:00Z',
        settings: { pace: '15m' },
        lemmaStates: [],
        srsCards: [],
        revlogs: [],
        piResults: [],
        hvptResults: [],
        strandLogs: [],
        fluencyResults: [],
      }),
    );
    expect(legacyBackup.version).toBe(1);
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

  it('handles non-JSON HTML 502 upstream responses gracefully without crashing', async () => {
    const mockHtml502Fetch: typeof fetch = async () =>
      new Response('<html><body><h1>502 Bad Gateway</h1></body></html>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' },
      });

    const res = await handleTutorRequest(
      { userInput: 'Привет!' },
      { MINIMAX_API_KEY: 'test-key' },
      mockHtml502Fetch,
    );

    expect(res.status).toBe(502);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe('upstream_invalid_json');
    expect(String(res.body.message)).toContain('502');
  });
});

describe('Local pronunciation evaluator proxy', () => {
  it('resolves only safe /audio/* paths strictly inside public/audio', () => {
    const publicAudioRoot = path.resolve('public', 'audio');
    const okPath = resolveSafeTargetAudioPath('/audio/corpus/story-01-s1.mp3', publicAudioRoot);
    expect(okPath).toBe(path.join(publicAudioRoot, 'corpus', 'story-01-s1.mp3'));

    expect(resolveSafeTargetAudioPath('/audio/../../etc/passwd.mp3', publicAudioRoot)).toBeNull();
    expect(resolveSafeTargetAudioPath('C:\\Windows\\system32\\test.wav', publicAudioRoot)).toBeNull();
    expect(resolveSafeTargetAudioPath('/etc/passwd', publicAudioRoot)).toBeNull();
    expect(resolveSafeTargetAudioPath('/audio/corpus/script.exe', publicAudioRoot)).toBeNull();
    expect(resolveSafeTargetAudioPath('https://evil.example/a.mp3', publicAudioRoot)).toBeNull();
  });

  it('validates pronunciation payload fields and enforces 6 MB decoded audio limit', () => {
    const missing = validatePronunciationPayload({});
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.status).toBe(400);

    const noTargetText = validatePronunciationPayload({
      audioBase64: Buffer.from('abc').toString('base64'),
      targetTextRu: '   ',
    });
    expect(noTargetText.ok).toBe(false);
    if (!noTargetText.ok) expect(noTargetText.status).toBe(400);

    const oversized = validatePronunciationPayload({
      audioBase64: Buffer.alloc(6 * 1024 * 1024 + 1).toString('base64'),
      targetTextRu: 'Приве́т',
    });
    expect(oversized.ok).toBe(false);
    if (!oversized.ok) expect(oversized.status).toBe(413);

    const valid = validatePronunciationPayload({
      audioBase64: `data:audio/webm;base64,${Buffer.from('webm-data').toString('base64')}`,
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
      targetAudioUrl: '/audio/corpus/cyr-mama.mp3',
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.ext).toBe('.webm');
      expect(valid.data.audioBuffer.toString()).toBe('webm-data');
    }
  });

  it('returns structured health metadata for the local pronunciation endpoint', () => {
    const health = getPronunciationHealth({ ffmpegAvailable: true });
    expect(health.ok).toBe(true);
    expect(typeof health.ready).toBe('boolean');
    expect(typeof health.loading).toBe('boolean');
    expect(typeof health.pythonAvailable).toBe('boolean');
    expect(health.ffmpegAvailable).toBe(true);
    expect(typeof health.modelCached).toBe('boolean');
    expect(health.messageEs.length).toBeGreaterThan(0);
  });

  it('handles Windows drive-letter casing in resolveSafeTargetAudioPath and rejects oversized base64 pre-decode', () => {
    const publicAudioRoot = path.resolve('public', 'audio');
    if (process.platform === 'win32') {
      const toggledDriveRoot =
        publicAudioRoot[0] === publicAudioRoot[0].toUpperCase()
          ? publicAudioRoot[0].toLowerCase() + publicAudioRoot.slice(1)
          : publicAudioRoot[0].toUpperCase() + publicAudioRoot.slice(1);
      const res = resolveSafeTargetAudioPath('/audio/corpus/conv-u1-d1.mp3', toggledDriveRoot);
      expect(res?.toLowerCase()).toBe(path.join(publicAudioRoot, 'corpus', 'conv-u1-d1.mp3').toLowerCase());
    }

    const hugeFakeBase64 = 'A'.repeat(8 * 1024 * 1024 + 100);
    const rejected = validatePronunciationPayload({
      audioBase64: hugeFakeBase64,
      targetTextRu: 'Приве́т',
    });
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) expect(rejected.status).toBe(413);
  });
});

describe('Conversational curriculum integrity & 108 audio MP3s', () => {
  it('contains 4 units, 20 combinator phrases, 108 unique audio clips present on disk, and clean Cyrillic', () => {
    expect(PRONUNCIATION_GUIDE_ES).toHaveLength(8);
    expect(CONVERSATION_UNITS).toHaveLength(4);
    expect(CONVERSATION_COMBINATOR).toHaveLength(5);

    const seenAudioUrls = new Set<string>();
    const russianTexts: string[] = [];

    for (const unit of CONVERSATION_UNITS) {
      for (const line of unit.dialogue) {
        seenAudioUrls.add(line.audioUrl);
        russianTexts.push(line.textRu);
      }
      for (const chunk of unit.chunks) {
        seenAudioUrls.add(chunk.audioUrl);
        russianTexts.push(chunk.textRu);
      }
      for (const b of unit.builderChallenges) {
        seenAudioUrls.add(b.audioUrl);
        russianTexts.push(b.targetRu, b.tipEs);
        expect(b.correctTiles.map((t) => t.textRu).join(' ')).toBe(b.targetRu);
      }
      for (const lr of unit.listenRespond) {
        seenAudioUrls.add(lr.promptAudioUrl);
        seenAudioUrls.add(lr.modelReplyAudioUrl);
        expect(lr.promptSpeaker).not.toBe(lr.modelReplySpeaker);
        russianTexts.push(lr.promptRu, lr.modelReplyRu);
      }
    }

    let combinatorCount = 0;
    for (const stem of CONVERSATION_COMBINATOR) {
      for (const ending of stem.endings) {
        combinatorCount += 1;
        seenAudioUrls.add(ending.audioUrl);
        russianTexts.push(ending.fullTextRu);
      }
    }

    expect(combinatorCount).toBe(20);
    expect(seenAudioUrls.size).toBe(108);

    for (const text of russianTexts) {
      expect(text).not.toMatch(/[ёЁ]\u0301/);
      expect(text).not.toMatch(/[а-яА-ЯёЁ][áéíóúÁÉÍÓÚ]/);
    }

    for (const url of seenAudioUrls) {
      expect(url).toMatch(/^\/audio\/corpus\/conv-[a-z0-9-]+\.mp3$/);
      const diskPath = path.join(process.cwd(), 'public', url.slice(1));
      expect(fs.existsSync(diskPath), `Missing MP3 on disk: ${diskPath}`).toBe(true);
    }
  });
});

describe('Cyrillic local audio coverage', () => {
  it('maps every Cyrillic example and drill word to an /audio/corpus/*.mp3 clip with prerequisites and hints', () => {
    const validGroupIds = new Set(CYRILLIC_GROUPS.map((g) => g.id));
    for (const group of CYRILLIC_GROUPS) {
      for (const letter of group.letters) {
        for (const example of letter.examples) {
          expect(CYRILLIC_WORD_AUDIO_MAP[example.word], `Missing audio for ${example.word}`).toMatch(
            /^\/audio\/corpus\/[a-z0-9-]+\.mp3$/,
          );
        }
      }
    }
    for (const drill of CYRILLIC_RECOGNITION_DRILL) {
      expect(CYRILLIC_WORD_AUDIO_MAP[drill.word], `Missing drill audio for ${drill.word}`).toMatch(
        /^\/audio\/corpus\/[a-z0-9-]+\.mp3$/,
      );
      expect(drill.requiredGroupIds.length).toBeGreaterThan(0);
      for (const gid of drill.requiredGroupIds) {
        expect(validGroupIds.has(gid), `Unknown requiredGroupId ${gid} in ${drill.id}`).toBe(true);
      }
      expect(drill.soundHintEs.trim().length).toBeGreaterThan(0);
      expect(drill.contextClueEs.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps story wordCount aligned with Russian words and audioUrls valid across datasets', () => {
    for (const story of STORIES) {
      const actualWords = story.sentences.reduce(
        (sum, s) => sum + s.textRu.split(/\s+/).filter((w) => /[а-яА-ЯёЁ]/.test(w)).length,
        0,
      );
      expect(story.wordCount, `Word count mismatch for ${story.id}`).toBe(actualWords);
      for (const s of story.sentences) {
        expect(s.audioUrl).toMatch(/^\/audio\/corpus\/[a-z0-9-]+\.mp3$/);
      }
    }

    const seedListen1 = SRS_SEED_CARDS.find((c) => c.id === 'seed-listen-1');
    expect(seedListen1?.audioUrl).toBe('/audio/corpus/seed-listen-1.mp3');

    for (const item of [...HVPT_TRIALS, ...PI_DRILLS, ...SRS_SEED_CARDS]) {
      expect(item.audioUrl).toMatch(/^\/audio\/(corpus|samples)\/[a-z0-9-]+\.mp3$/);
    }
  });
});
