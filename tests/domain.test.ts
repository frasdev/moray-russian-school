import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as fc from 'fast-check';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { Rating, State } from 'ts-fsrs';
import {
  CONVERSATION_COMBINATOR,
  CONVERSATION_UNITS,
  PRONUNCIATION_GUIDE_ES,
} from '../src/data/conversations';
import {
  DEFAULT_IDLE_TTL_MS,
  getPronunciationHealth,
  handlePronunciationRequest,
  isModelCached,
  resolveAsrBackend,
  resolveSafeTargetAudioPath,
  setPronunciationIdleTtlMs,
  shutdownPronunciationWorker,
  validatePronunciationPayload,
} from '../server/pronunciationProxy';
import {
  fetchPronunciationHealth,
  getPronunciationHealthSnapshot,
  markPronunciationWarm,
  resetPronunciationHealthStore,
  subscribePronunciationHealth,
  type PronunciationHealth,
} from '../src/lib/pronunciationHealth';
import {
  computeCoverage,
  formatWordForMode,
  normalizeLemma,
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
import {
  VOICE_RECORDING_CONSTRAINTS,
  acquireMicStream,
  releaseMicLease,
  releaseWarmMicStream,
} from '../src/lib/mic';
import { computeRealMetrics } from '../src/lib/metrics';
import {
  buildTutorSystemPrompt,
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
import type { LemmaStatus, SrsCardRecord, SrsCardSeed, StoryToken, StrandType } from '../src/types';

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

describe('Conversational curriculum integrity & 182 audio MP3s', () => {
  it('contains 4 units, 20 combinator phrases, 182 unique audio clips present on disk, and clean Cyrillic', () => {
    expect(PRONUNCIATION_GUIDE_ES).toHaveLength(8);
    expect(CONVERSATION_UNITS).toHaveLength(4);
    expect(CONVERSATION_COMBINATOR).toHaveLength(5);

    const seenAudioUrls = new Set<string>();
    const russianTexts: string[] = [];
    const tileUrls: string[] = [];
    let builderTileCount = 0;

    for (const unit of CONVERSATION_UNITS) {
      for (const line of unit.dialogue) {
        expect(line.speakerNameEs.trim().length).toBeGreaterThan(0);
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
        for (const tile of [...b.correctTiles, ...b.distractorTiles]) {
          builderTileCount += 1;
          seenAudioUrls.add(tile.audioUrl);
          tileUrls.push(tile.audioUrl);
          russianTexts.push(tile.textRu);
        }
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
    expect(builderTileCount).toBe(85);
    expect(seenAudioUrls.size).toBe(182);
    expect(new Set(tileUrls).size).toBe(77);
    for (const url of tileUrls) expect(url).not.toMatch(/\/audio\/corpus\/cyr-/);

    const manifest = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'scripts', 'tts', 'corpus_manifest.json'), 'utf-8'),
    ) as Array<{ id: string; text_ru: string; f5_text: string; voice?: string }>;
    for (const entry of manifest.filter((e) => e.id.startsWith('conv-tile-'))) {
      expect(['female_studio', 'male_studio']).toContain(entry.voice);
      expect(entry.f5_text).not.toMatch(/\+[ёЁ]/);
      russianTexts.push(entry.text_ru);
    }

    for (const text of russianTexts) {
      expect(text).not.toMatch(/[ёЁ]\u0301/);
      expect(text).not.toMatch(/[а-яА-ЯёЁ][áéíóúÁÉÍÓÚ]/);
    }

    for (const url of seenAudioUrls) {
      expect(url).toMatch(/^\/audio\/corpus\/conv-[a-z0-9-]+\.mp3$/);
      const diskPath = path.join(process.cwd(), 'public', url.slice(1));
      expect(fs.existsSync(diskPath), `Missing MP3 on disk: ${diskPath}`).toBe(true);
      expect(fs.statSync(diskPath).size, `Silent/empty MP3: ${diskPath}`).toBeGreaterThan(1000);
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

describe('Adversarial property-based & boundary regression tests (fast-check)', () => {
  const tempDirsToCleanup: string[] = [];

  afterAll(async () => {
    shutdownPronunciationWorker();
    await new Promise((r) => setTimeout(r, 60));
    for (const dir of tempDirsToCleanup) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  const makeCardArb = (nowMs: number) =>
    fc.record({
      id: fc.stringMatching(/^c-[a-z0-9]{1,8}$/),
      category: fc.constantFrom('Acusativo', 'Genitivo', 'Aspecto', 'Preposicional'),
      isNew: fc.boolean(),
      offsetDays: fc.integer({ min: -5, max: 5 }),
      createdOffsetMs: fc.integer({ min: 0, max: 10000 }),
    }).map(
      ({ id, category, isNew, offsetDays, createdOffsetMs }): SrsCardRecord => ({
        id,
        template: 'cloze',
        category,
        lemma: `lemma_${id}`,
        promptEs: 'Completa',
        sentenceRu: 'Я чита́ю кни́гу.',
        answerRu: 'кни́гу',
        translationEs: 'Leo un libro.',
        explanationEs: 'Acusativo.',
        stability: isNew ? 0 : 5,
        stabilityFast: isNew ? 0 : 5,
        difficulty: isNew ? 0 : 5,
        state: isNew ? State.New : State.Review,
        scheduleStatus: isNew ? 'new' : 'review',
        dueAt: new Date(nowMs + offsetDays * 86_400_000).toISOString(),
        lastReviewAt: isNew ? null : new Date(nowMs - 86_400_000).toISOString(),
        reps: isNew ? 0 : 2,
        lapses: 0,
        scheduledDays: isNew ? 0 : 3,
        learningStep: 0,
        createdAt: new Date(nowMs + createdOffsetMs).toISOString(),
      }),
    );

  it('1. resolveSafeTargetAudioPath strictly confines valid paths inside publicAudioRoot', () => {
    const publicAudioRoot = path.resolve('public', 'audio');
    const safeSegment = fc.stringMatching(/^[a-z0-9_-]{1,12}$/);
    const validLikeUrl = safeSegment.map((seg) => `/audio/corpus/${seg}.mp3`);
    const adversarialInputs = fc.constantFrom(
      '',
      '   ',
      '/audio/../../etc/passwd.mp3',
      '/audio/%2e%2e/secret.mp3',
      '/audio/foo\\bar.mp3',
      '/audio/a\0b.mp3',
      'C:\\Windows\\a.mp3',
      '/AUDIO/corpus/a.mp3',
      '/audiox/corpus/a.mp3',
      '/audio/corpus/a.mp3?x=1#y',
      '/audio/corpus/a.exe',
      null,
      123,
      {},
    );

    fc.assert(
      fc.property(fc.oneof(fc.string(), validLikeUrl, adversarialInputs), (raw) => {
        const res = resolveSafeTargetAudioPath(raw as string | undefined, publicAudioRoot);
        if (res === null) return true;
        const rel = path.relative(publicAudioRoot, res);
        expect(rel.length).toBeGreaterThan(0);
        expect(path.isAbsolute(rel)).toBe(false);
        expect(rel.startsWith('..')).toBe(false);
        return true;
      }),
      { numRuns: 150 },
    );
  });

  it('2. selectDailyQueue preserves due-review invariants and enforces sanitized daily caps', () => {
    const now = new Date('2026-12-06T12:00:00Z');
    const nowMs = now.getTime();
    const limitArb = fc.oneof(fc.integer({ min: -5, max: 50 }), fc.constant(Number.NaN));

    fc.assert(
      fc.property(fc.array(makeCardArb(nowMs), { maxLength: 30 }), limitArb, limitArb, (cards, limit, intro) => {
        const { dueReviews, newAllowed, queue } = selectDailyQueue(cards, now, limit, intro);

        const expectedDue = cards.filter((c) => c.state !== State.New && Date.parse(c.dueAt) <= nowMs);
        expect(dueReviews).toHaveLength(expectedDue.length);
        for (const c of dueReviews) {
          expect(c.state).not.toBe(State.New);
          expect(Date.parse(c.dueAt)).toBeLessThanOrEqual(nowMs);
        }

        // Within each category, dueAt stays non-decreasing after interleaving
        const lastDueByCat = new Map<string, number>();
        for (const c of dueReviews) {
          const t = Date.parse(c.dueAt);
          const prev = lastDueByCat.get(c.category);
          if (prev !== undefined) expect(t).toBeGreaterThanOrEqual(prev);
          lastDueByCat.set(c.category, t);
        }

        const newCount = cards.filter((c) => c.state === State.New).length;
        const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0;
        const safeIntro = Number.isFinite(intro) ? Math.max(0, Math.floor(intro)) : 0;
        const expectedNewCount = Math.max(0, Math.min(newCount, Math.max(0, safeLimit - safeIntro)));

        expect(newAllowed).toHaveLength(expectedNewCount);
        for (const c of newAllowed) expect(c.state).toBe(State.New);
        expect(queue).toEqual([...dueReviews, ...newAllowed]);
      }),
      { numRuns: 120 },
    );
  });

  it('3. getQueueHealth maintains threshold coherence and monotonicity across 15m/30m', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.constantFrom<'15m' | '30m'>('15m', '30m'),
        (dueCount, pace) => {
          const cur = getQueueHealth(dueCount, pace);
          const next = getQueueHealth(dueCount + 1, pace);
          const minThreshold = pace === '15m' ? 8 : 14;
          const cardThreshold = pace === '15m' ? 20 : 35;

          expect(cur.overBudget).toBe(cur.estimatedMinutes >= minThreshold);
          expect(cur.shouldPauseNewCards).toBe(dueCount >= cardThreshold);
          expect(Boolean(cur.messageEs)).toBe(cur.overBudget);
          expect(next.estimatedMinutes).toBeGreaterThanOrEqual(cur.estimatedMinutes);
          if (cur.overBudget) expect(next.overBudget).toBe(true);
          if (cur.shouldPauseNewCards) expect(next.shouldPauseNewCards).toBe(true);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('4. getScheduler is total across invalid/extreme inputs and maintains cache identity', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.double({ min: -10, max: 10, noNaN: false }),
          fc.constantFrom(null, undefined, 'high', Infinity, -Infinity),
        ),
        async (input) => {
          const p1 = getScheduler(input as number);
          const scheduler = await p1;
          expect(typeof scheduler.newCard).toBe('function');

          const safe = typeof input === 'number' && Number.isFinite(input) ? input : 0.9;
          const expectedKey = Number(safe.toFixed(2));
          expect(getScheduler(input as number)).toBe(getScheduler(expectedKey));
        },
      ),
      { numRuns: 100 },
    );
  });

  it('5. interleaveByCategory returns a non-mutating permutation and preserves length <= 2', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({ id: fc.integer(), category: fc.constantFrom('A', 'B', 'C', 'D') }),
          { maxLength: 30 },
        ),
        (items) => {
          const snapshot = items.map((x) => ({ ...x }));
          const out = interleaveByCategory(items);

          expect(items).toEqual(snapshot);
          expect(out).toHaveLength(items.length);
          expect(out.map((x) => x.id).sort((a, b) => a - b)).toEqual(
            items.map((x) => x.id).sort((a, b) => a - b),
          );
          if (items.length <= 2) {
            expect(out).toEqual(items);
          }
        },
      ),
      { numRuns: 120 },
    );
  });

  it('6. parseAndValidateBackup preserves legacy minimal backups, rejects C1/M9/M11 abuses, and round-trips valid backups', async () => {
    const baseValid = () => ({
      version: 1 as const,
      exportedAt: '2026-12-06T00:00:00Z',
      settings: { pace: '15m' as const },
      lemmaStates: [] as unknown[],
      srsCards: [] as unknown[],
      revlogs: [] as unknown[],
      piResults: [] as unknown[],
      hvptResults: [] as unknown[],
      strandLogs: [] as unknown[],
      fluencyResults: [] as unknown[],
    });

    // Legacy minimal backup still succeeds
    expect(parseAndValidateBackup(JSON.stringify(baseValid())).version).toBe(1);

    // Explicit C1/M9/M11 rejections
    const badPayloads: unknown[] = [
      [],
      { ...baseValid(), settings: { pace: '15m', desiredRetention: null } },
      { ...baseValid(), settings: { pace: '15m', desiredRetention: 'high' } },
      { ...baseValid(), settings: { pace: '15m', desiredRetention: 0.5 } },
      { ...baseValid(), settings: { pace: '15m', dailyNewLimit: 100000 } },
      { ...baseValid(), settings: { pace: '15m', dailyNewLimit: null } },
      { ...baseValid(), settings: { pace: '15m', dailyNewLimit: 3.5 } },
      { ...baseValid(), settings: { pace: '15m', stressMode: 'broken' } },
      { ...baseValid(), settings: { pace: '15m', phase0Completed: 'yes' } },
      {
        ...baseValid(),
        srsCards: [
          {
            id: 'bad-1',
            dueAt: '2026-12-06T00:00:00Z',
            createdAt: '2026-12-06T00:00:00Z',
            category: 'Acusativo',
            lemma: 'кни́га',
            stability: 'not-a-num',
            stabilityFast: 1,
            difficulty: 5,
            state: 0,
            scheduleStatus: 'new',
            reps: 0,
            lapses: 0,
            scheduledDays: 0,
            learningStep: 0,
          },
        ],
      },
      {
        ...baseValid(),
        srsCards: [
          {
            id: 'bad-2',
            dueAt: '2026-12-06T00:00:00Z',
            createdAt: '2026-12-06T00:00:00Z',
            category: 'Acusativo',
            lemma: 'кни́га',
            stability: 1,
            difficulty: 5,
            state: 0,
            scheduleStatus: 'new',
            reps: 0,
            lapses: 0,
            scheduledDays: 0,
            learningStep: 0,
          },
        ],
      },
      {
        ...baseValid(),
        strandLogs: [{ strand: 'language-focused', minutes: 10, loggedAt: '2026-12-06T00:00:00Z' }],
      },
      {
        ...baseValid(),
        piResults: [{ drillId: 'p1', category: 'Acusativo', nonPositional: 'true', correct: true, answeredAt: '2026-12-06T00:00:00Z' }],
      },
      {
        ...baseValid(),
        lemmaStates: [{ lemma: 'дом', status: 'mastered', updatedAt: '2026-12-06T00:00:00Z' }],
      },
      {
        ...baseValid(),
        revlogs: [{ cardId: 'c1', rating: 5, stateBefore: 0, scheduledDays: 1, reviewedAt: '2026-12-06T00:00:00Z' }],
      },
      {
        ...baseValid(),
        hvptResults: [{ trialId: 'h1', contrastId: 'y_vs_i', correct: 1, answeredAt: '2026-12-06T00:00:00Z' }],
      },
      {
        ...baseValid(),
        fluencyResults: [{ storyId: 's1', wpm: 70, comprehensionPct: 120, counted: true, recordedAt: '2026-12-06T00:00:00Z' }],
      },
    ];
    for (const bad of badPayloads) {
      expect(() => parseAndValidateBackup(JSON.stringify(bad))).toThrow();
    }

    // Property-based soundness over generated valid backups
    const now = new Date('2026-12-06T12:00:00Z');
    const validStrands = new Set<StrandType>(['input', 'output', 'language_focused', 'fluency']);
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<'15m' | '30m'>('15m', '30m'),
        fc.double({ min: 0.75, max: 0.97, noNaN: true }).map((n) => Number(n.toFixed(2))),
        fc.integer({ min: 1, max: 12 }),
        fc.array(makeCardArb(now.getTime()), { minLength: 1, maxLength: 5 }),
        fc.array(
          fc.record({
            strand: fc.constantFrom<StrandType>('input', 'output', 'language_focused', 'fluency'),
            minutes: fc.integer({ min: 0, max: 120 }),
            loggedAt: fc.constant('2026-12-06T10:00:00Z'),
          }),
          { maxLength: 6 },
        ),
        async (pace, desiredRetention, dailyNewLimit, srsCards, strandLogs) => {
          const payload = {
            ...baseValid(),
            settings: {
              id: 'default',
              pace,
              stressMode: 'always',
              dailyNewLimit,
              desiredRetention,
              phase0Completed: false,
            },
            srsCards,
            strandLogs,
          };
          const parsed = parseAndValidateBackup(JSON.stringify(payload));
          for (const log of parsed.strandLogs) {
            expect(validStrands.has(log.strand)).toBe(true);
          }
          const scheduler = await getScheduler(parsed.settings.desiredRetention);
          const { queue } = selectDailyQueue(parsed.srsCards, now, parsed.settings.dailyNewLimit, 0);
          if (queue.length > 0) {
            expect(previewCardRatings(scheduler, queue[0], now)).toHaveLength(4);
          }
        },
      ),
      { numRuns: 60 },
    );
  });

  it('7. text utilities preserve ё distinct from е and computeCoverage accounts for every unique lemma', () => {
    expect(normalizeLemma('всё')).not.toBe(normalizeLemma('все'));

    const cyrillicWithStressArb = fc.array(
      fc.constantFrom('а', 'о', 'у', 'е', 'ё', 'и', 'к', 'м', 'т', '\u0301', ' '),
      { maxLength: 30 },
    ).map((chars) => chars.join(''));

    fc.assert(
      fc.property(fc.oneof(fc.string(), cyrillicWithStressArb), (s) => {
        const stripped = stripStress(s);
        expect(stripStress(stripped)).toBe(stripped);
        expect(stripped.includes('\u0301')).toBe(false);
        expect(toF5TtsStress(s).includes('\u0301')).toBe(false);
      }),
      { numRuns: 150 },
    );

    const lemmaArb = fc.constantFrom('брат', 'кни́га', 'чита́ть', 'до́м', 'ко́фе', 'окно́');
    fc.assert(
      fc.property(
        fc.array(
          lemmaArb.map((lemma): StoryToken => ({
            surface: lemma,
            lemma,
            pos: 'noun',
            morphLabelEs: 'Nom',
            glossEs: 'x',
            ipa: '[x]',
          })),
          { maxLength: 20 },
        ),
        fc.dictionary(
          fc.constantFrom('брат', 'книга', 'читать', 'дом', 'кофе', 'окно'),
          fc.constantFrom<LemmaStatus>('unknown', 'learning', 'known'),
        ),
        (tokens, lemmaStates) => {
          const cov = computeCoverage(tokens, lemmaStates);
          expect(cov.knownCount + cov.learningCount + cov.unknownCount).toBe(cov.totalUniqueLemmas);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('8. proxy boundaries enforce caps, sanitize errors, pass AbortSignal, and recover from stale worker crashes (C2)', async () => {
    // M8 & L13/L17: pronunciation payload validation
    const tooLong = validatePronunciationPayload({
      audioBase64: Buffer.from('abc').toString('base64'),
      targetTextRu: 'а'.repeat(501),
    });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) {
      expect(tooLong.status).toBe(400);
      expect(tooLong.code).toBe('target_text_too_long');
    }

    const emptyB64 = validatePronunciationPayload({
      audioBase64: '!!!',
      targetTextRu: 'Приве́т',
    });
    expect(emptyB64.ok).toBe(false);
    if (!emptyB64.ok) expect(emptyB64.code).toBe('empty_audio');

    for (const [mime, ext] of [
      ['audio/ogg', '.ogg'],
      ['audio/wav', '.wav'],
      ['audio/mp4', '.m4a'],
      ['audio/mpeg', '.mp3'],
      ['audio/webm', '.webm'],
    ] as const) {
      const ok = validatePronunciationPayload({
        audioBase64: Buffer.from('abc').toString('base64'),
        mimeType: mime,
        targetTextRu: 'Приве́т',
      });
      expect(ok.ok).toBe(true);
      if (ok.ok) expect(ok.data.ext).toBe(ext);
    }

    const badRootHealth = getPronunciationHealth({
      repoRoot: path.join(os.tmpdir(), 'nonexistent-moray-root'),
      ffmpegAvailable: true,
    });
    expect(badRootHealth.ready).toBe(false);
    expect(badRootHealth.pythonAvailable).toBe(false);

    // M7/L14: tutorProxy AbortSignal, malformed content, non-leaking upstream error, input_too_long, system prompt rules
    expect(validateTutorPayload({ userInput: 'а'.repeat(1001) })).toMatchObject({
      ok: false,
      status: 400,
      code: 'input_too_long',
    });
    const sysPrompt = buildTutorSystemPrompt();
    expect(sysPrompt).toContain('ж, ш, ц');
    expect(sysPrompt).toContain('NO distinguen género');
    expect(sysPrompt).toContain('aspecto imperfectivo');

    let capturedSignal: AbortSignal | undefined;
    const stringContentFetch: typeof fetch = async (_url, init) => {
      capturedSignal = init?.signal ?? undefined;
      return new Response(JSON.stringify({ content: 'hola' }), { status: 200 });
    };
    const badShapeRes = await handleTutorRequest(
      { userInput: 'Приве́т' },
      { MINIMAX_API_KEY: 'test-key' },
      stringContentFetch,
    );
    expect(capturedSignal).toBeInstanceOf(AbortSignal);
    expect(badShapeRes.status).toBe(502);
    expect(badShapeRes.body.code).toBe('upstream_invalid_json');

    const nullBlockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ content: [null] }), { status: 200 });
    const nullBlockRes = await handleTutorRequest(
      { userInput: 'Приве́т' },
      { MINIMAX_API_KEY: 'test-key' },
      nullBlockFetch,
    );
    expect(nullBlockRes.status).toBe(502);
    expect(nullBlockRes.body.code).toBe('empty_upstream_reply');

    const errorLeakFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ error: { message: 'sk-secret-leak-token' } }), { status: 401 });
    const errRes = await handleTutorRequest(
      { userInput: 'Приве́т' },
      { MINIMAX_API_KEY: 'test-key' },
      errorLeakFetch,
    );
    expect(errRes.status).toBe(401);
    expect(String(errRes.body.message)).not.toContain('sk-secret-leak-token');

    // C2: fast stale-worker crash recovery without clobbering queued request #2
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'moray-c2-'));
    tempDirsToCleanup.push(tmpRoot);
    const pyBinDir =
      process.platform === 'win32'
        ? path.join(tmpRoot, 'scripts', 'tts', '.venv', 'Scripts')
        : path.join(tmpRoot, 'scripts', 'tts', '.venv', 'bin');
    fs.mkdirSync(pyBinDir, { recursive: true });
    const fakePyExe = path.join(pyBinDir, process.platform === 'win32' ? 'python.exe' : 'python');
    try {
      fs.linkSync(process.execPath, fakePyExe);
    } catch {
      fs.copyFileSync(process.execPath, fakePyExe);
    }

    const fakeScriptPath = path.join(tmpRoot, 'scripts', 'tts', 'eval_pronunciation.py');
    const countFile = path.join(tmpRoot, 'count.txt');
    fs.writeFileSync(
      fakeScriptPath,
      `
const fs = require('node:fs');
const readline = require('node:readline');
const countFile = ${JSON.stringify(countFile)};
const n = fs.existsSync(countFile) ? Number(fs.readFileSync(countFile, 'utf8')) + 1 : 1;
fs.writeFileSync(countFile, String(n));
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', () => {
  if (n === 1) {
    setTimeout(() => process.exit(1), 25);
  } else {
    setTimeout(() => {
      process.stdout.write(JSON.stringify({
        ok: true,
        scorePct: 95,
        asrScorePct: 95,
        heardRu: 'привет',
        targetRu: 'Привет',
        wordFeedback: [],
        verdictEs: 'Bien',
        tipEs: 'OK',
        userVoicedSec: 0.8
      }) + '\\n');
    }, 15);
  }
});
`,
      'utf8',
    );

    const payload = {
      audioBase64: Buffer.from('fake-webm-bytes').toString('base64'),
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
    };
    const [res1, res2] = await Promise.all([
      handlePronunciationRequest(payload, tmpRoot),
      handlePronunciationRequest(payload, tmpRoot),
    ]);
    expect(res1.status).toBe(502);
    expect(res2.status).toBe(200);
    expect(res2.body.ok).toBe(true);

    const burst = await Promise.all(
      Array.from({ length: 9 }, () => handlePronunciationRequest(payload, tmpRoot)),
    );
    expect(burst.some((r) => r.status === 429 && r.body.code === 'pronunciation_busy')).toBe(true);
    expect(burst.filter((r) => r.status === 200)).toHaveLength(8);
  });
});

function createMockMediaStream() {
  const trackState = {
    readyState: 'live' as 'live' | 'ended',
    stopped: 0,
    listeners: new Map<string, Array<() => void>>(),
  };
  const track = {
    get readyState() {
      return trackState.readyState;
    },
    set readyState(val: 'live' | 'ended') {
      trackState.readyState = val;
    },
    stop: vi.fn(() => {
      trackState.stopped += 1;
      trackState.readyState = 'ended';
    }),
    addEventListener: vi.fn((event: string, cb: () => void) => {
      const list = trackState.listeners.get(event) ?? [];
      list.push(cb);
      trackState.listeners.set(event, list);
    }),
    emitEnded: () => {
      trackState.readyState = 'ended';
      for (const cb of trackState.listeners.get('ended') ?? []) cb();
    },
  };
  const streamState = { active: true };
  const stream = {
    get active() {
      return streamState.active;
    },
    set active(val: boolean) {
      streamState.active = val;
    },
    getAudioTracks: () => [track],
    getTracks: () => [track],
  };
  return {
    stream: stream as unknown as MediaStream,
    track,
    setActive: (active: boolean) => {
      streamState.active = active;
    },
  };
}

describe('Warm mic stream manager (src/lib/mic.ts)', () => {
  afterEach(() => {
    vi.useRealTimers();
    releaseWarmMicStream();
  });

  it('disables WebRTC DSP filters and forces mono in VOICE_RECORDING_CONSTRAINTS', () => {
    expect(VOICE_RECORDING_CONSTRAINTS).toEqual({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    });
  });

  it('reuses the live warm MediaStream across consecutive sessions', async () => {
    const mock1 = createMockMediaStream();
    const mockGetUserMedia = vi.fn(async () => mock1.stream);

    const first = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    releaseMicLease(10_000);
    const second = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    releaseMicLease(10_000);

    expect(first).toBe(mock1.stream);
    expect(second).toBe(mock1.stream);
    expect(mockGetUserMedia).toHaveBeenCalledTimes(1);
    expect(mockGetUserMedia).toHaveBeenCalledWith(VOICE_RECORDING_CONSTRAINTS);
    expect(mock1.track.stop).not.toHaveBeenCalled();
  });

  it('stops tracks and clears warm stream once the idle timeout expires', async () => {
    vi.useFakeTimers();
    const mock1 = createMockMediaStream();
    const mock2 = createMockMediaStream();
    const mockGetUserMedia = vi
      .fn<() => Promise<MediaStream>>()
      .mockResolvedValueOnce(mock1.stream)
      .mockResolvedValueOnce(mock2.stream);

    await acquireMicStream({ getUserMedia: mockGetUserMedia });
    releaseMicLease(25);

    expect(mock1.track.stop).not.toHaveBeenCalled();
    vi.advanceTimersByTime(25);
    expect(mock1.track.stop).toHaveBeenCalledTimes(1);

    const reacquired = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    expect(reacquired).toBe(mock2.stream);
    expect(mockGetUserMedia).toHaveBeenCalledTimes(2);
  });

  it('acquires a fresh stream when the cached track ended or stream became inactive', async () => {
    const mock1 = createMockMediaStream();
    const mock2 = createMockMediaStream();
    const mock3 = createMockMediaStream();
    const mockGetUserMedia = vi
      .fn<() => Promise<MediaStream>>()
      .mockResolvedValueOnce(mock1.stream)
      .mockResolvedValueOnce(mock2.stream)
      .mockResolvedValueOnce(mock3.stream);

    await acquireMicStream({ getUserMedia: mockGetUserMedia });
    releaseMicLease(10_000);

    mock1.track.emitEnded();
    const afterEnded = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    expect(afterEnded).toBe(mock2.stream);
    releaseMicLease(10_000);

    mock2.setActive(false);
    const afterInactive = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    expect(afterInactive).toBe(mock3.stream);
    expect(mockGetUserMedia).toHaveBeenCalledTimes(3);
  });

  it('falls back once to { audio: true } when OverconstrainedError is thrown', async () => {
    const mock1 = createMockMediaStream();
    const overconstrained = new Error('Unsupported constraints');
    overconstrained.name = 'OverconstrainedError';
    const mockGetUserMedia = vi
      .fn<(constraints: MediaStreamConstraints) => Promise<MediaStream>>()
      .mockRejectedValueOnce(overconstrained)
      .mockResolvedValueOnce(mock1.stream);

    const stream = await acquireMicStream({ getUserMedia: mockGetUserMedia });
    expect(stream).toBe(mock1.stream);
    expect(mockGetUserMedia).toHaveBeenNthCalledWith(1, VOICE_RECORDING_CONSTRAINTS);
    expect(mockGetUserMedia).toHaveBeenNthCalledWith(2, { audio: true });
  });
});

function createFakePronunciationRoot(options?: {
  venvName?: '.venv' | '.venv-eval';
  cacheDirs?: string[];
  delayMs?: number;
  crashFirst?: boolean;
  crashAfterFirstReplyMs?: number;
}) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'moray-h1-b1-'));
  const venvName = options?.venvName ?? '.venv-eval';
  const pyBinDir =
    process.platform === 'win32'
      ? path.join(tmpRoot, 'scripts', 'tts', venvName, 'Scripts')
      : path.join(tmpRoot, 'scripts', 'tts', venvName, 'bin');
  fs.mkdirSync(pyBinDir, { recursive: true });
  const fakePyExe = path.join(pyBinDir, process.platform === 'win32' ? 'python.exe' : 'python');
  try {
    fs.linkSync(process.execPath, fakePyExe);
  } catch {
    fs.copyFileSync(process.execPath, fakePyExe);
  }

  for (const dirName of options?.cacheDirs ?? []) {
    fs.mkdirSync(path.join(tmpRoot, 'scripts', 'tts', 'models', 'hf_cache', dirName), {
      recursive: true,
    });
  }

  const countFile = path.join(tmpRoot, 'spawn-count.txt');
  const scriptPath = path.join(tmpRoot, 'scripts', 'tts', 'eval_pronunciation.py');
  fs.writeFileSync(
    scriptPath,
    `
const fs = require('node:fs');
const readline = require('node:readline');
const countFile = ${JSON.stringify(countFile)};
const n = fs.existsSync(countFile) ? Number(fs.readFileSync(countFile, 'utf8')) + 1 : 1;
fs.writeFileSync(countFile, String(n));
const delayMs = ${options?.delayMs ?? 10};
const crashFirst = ${Boolean(options?.crashFirst)};
const crashAfterFirstReplyMs = ${options?.crashAfterFirstReplyMs ?? 0};
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', () => {
  if (crashFirst && n === 1) {
    setTimeout(() => process.exit(1), 20);
    return;
  }
  const replyDelay = n === 1 && crashAfterFirstReplyMs > 0 ? 5 : delayMs;
  setTimeout(() => {
    process.stdout.write(JSON.stringify({
      ok: true,
      scorePct: 92,
      asrScorePct: 92,
      heardRu: 'привет',
      targetRu: 'Привет',
      wordFeedback: [],
      verdictEs: 'Bien',
      tipEs: 'OK',
      userVoicedSec: 0.7,
      seenAsrBackend: process.env.MORAY_ASR_BACKEND ?? null,
      seenAsrQuantization: process.env.MORAY_ASR_QUANTIZATION ?? null
    }) + '\\n');
    if (n === 1 && crashAfterFirstReplyMs > 0) {
      setTimeout(() => process.exit(1), crashAfterFirstReplyMs);
    }
  }, replyDelay);
});
rl.on('close', () => {
  process.exit(0);
});
`,
    'utf8',
  );

  return { tmpRoot, countFile };
}

describe('Pronunciation worker idle TTL (H1) & B1 backend/cache detection', () => {
  const tempDirs: string[] = [];
  const origBackendEnv = process.env.MORAY_ASR_BACKEND;
  const origQuantEnv = process.env.MORAY_ASR_QUANTIZATION;

  afterEach(async () => {
    setPronunciationIdleTtlMs(DEFAULT_IDLE_TTL_MS);
    shutdownPronunciationWorker();
    await new Promise((r) => setTimeout(r, 60));
    if (origBackendEnv === undefined) {
      delete process.env.MORAY_ASR_BACKEND;
    } else {
      process.env.MORAY_ASR_BACKEND = origBackendEnv;
    }
    if (origQuantEnv === undefined) {
      delete process.env.MORAY_ASR_QUANTIZATION;
    } else {
      process.env.MORAY_ASR_QUANTIZATION = origQuantEnv;
    }
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('validates setPronunciationIdleTtlMs, clamps 32-bit overflow, expires idle worker after TTL, and recovers cold', async () => {
    expect(() => setPronunciationIdleTtlMs(0)).toThrow(RangeError);
    expect(() => setPronunciationIdleTtlMs(-50)).toThrow(RangeError);
    expect(() => setPronunciationIdleTtlMs(Number.NaN)).toThrow(RangeError);
    expect(() => setPronunciationIdleTtlMs(Number.POSITIVE_INFINITY)).toThrow(RangeError);

    const { tmpRoot, countFile } = createFakePronunciationRoot({
      venvName: '.venv-eval',
      cacheDirs: ['models--onnx-community--whisper-small'],
      delayMs: 10,
    });
    tempDirs.push(tmpRoot);

    const payload = {
      audioBase64: Buffer.from('fake-webm-bytes').toString('base64'),
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
    };

    // Values > 2^31 - 1 must clamp cleanly instead of overflowing setTimeout to 1 ms
    setPronunciationIdleTtlMs(2_147_483_648);
    setPronunciationIdleTtlMs(Number.MAX_SAFE_INTEGER);
    const overflowRes = await handlePronunciationRequest(payload, tmpRoot);
    expect(overflowRes.status).toBe(200);
    await new Promise((r) => setTimeout(r, 50));
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(true);

    shutdownPronunciationWorker();
    await new Promise((r) => setTimeout(r, 40));

    setPronunciationIdleTtlMs(120);
    const res1 = await handlePronunciationRequest(payload, tmpRoot);
    expect(res1.status).toBe(200);
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(true);

    await new Promise((r) => setTimeout(r, 200));
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(false);

    const res2 = await handlePronunciationRequest(payload, tmpRoot);
    expect(res2.status).toBe(200);
    expect(Number(fs.readFileSync(countFile, 'utf8'))).toBe(3);
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(true);
  });

  it('does not let procA idle timer kill replacement procB across worker generations (I1.3)', async () => {
    const { tmpRoot, countFile } = createFakePronunciationRoot({
      venvName: '.venv-eval',
      delayMs: 40,
      crashAfterFirstReplyMs: 25,
    });
    tempDirs.push(tmpRoot);

    setPronunciationIdleTtlMs(200);
    const payload = {
      audioBase64: Buffer.from('fake-webm-bytes').toString('base64'),
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
    };

    const resA = await handlePronunciationRequest(payload, tmpRoot);
    expect(resA.status).toBe(200);
    const tProcAArmed = Date.now();
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(true);

    // Wait for procA to crash ~25 ms after replying, then spawn procB (~40 ms completion)
    await new Promise((r) => setTimeout(r, 45));
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(false);

    const resB = await handlePronunciationRequest(payload, tmpRoot);
    expect(resB.status).toBe(200);
    expect(Number(fs.readFileSync(countFile, 'utf8'))).toBe(2);
    const tProcBArmed = Date.now();

    // Wait until past procA's 200 ms deadline while safely before procB's 200 ms deadline
    const waitToMidWindow = Math.max(0, tProcAArmed + 225 - Date.now());
    if (waitToMidWindow > 0) {
      await new Promise((r) => setTimeout(r, waitToMidWindow));
    }
    expect(Date.now()).toBeLessThan(tProcBArmed + 185);
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(true);

    // Confirm procB's own idle timer eventually terminates procB
    const waitPastProcB = Math.max(40, tProcBArmed + 260 - Date.now());
    await new Promise((r) => setTimeout(r, waitPastProcB));
    expect(getPronunciationHealth({ repoRoot: tmpRoot, ffmpegAvailable: true }).ready).toBe(false);
  });

  it('strips invalid MORAY_ASR_QUANTIZATION and omits unrequested MORAY_ASR_BACKEND override', async () => {
    const { tmpRoot } = createFakePronunciationRoot({
      venvName: '.venv-eval',
      delayMs: 5,
    });
    tempDirs.push(tmpRoot);

    delete process.env.MORAY_ASR_BACKEND;
    process.env.MORAY_ASR_QUANTIZATION = 'fp16';

    const payload = {
      audioBase64: Buffer.from('fake-webm-bytes').toString('base64'),
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
    };

    const res = await handlePronunciationRequest(payload, tmpRoot);
    expect(res.status).toBe(200);
    expect(res.body.seenAsrBackend).toBeNull();
    expect(res.body.seenAsrQuantization).toBeNull();
  });

  it('never kills a busy worker mid-flight and respects expectedProc on stale crash (C2 + H1)', async () => {
    const { tmpRoot, countFile } = createFakePronunciationRoot({
      venvName: '.venv-eval',
      delayMs: 200,
    });
    tempDirs.push(tmpRoot);

    setPronunciationIdleTtlMs(60);
    const payload = {
      audioBase64: Buffer.from('fake-webm-bytes').toString('base64'),
      mimeType: 'audio/webm',
      targetTextRu: 'Приве́т',
    };

    const slowRes = await handlePronunciationRequest(payload, tmpRoot);
    expect(slowRes.status).toBe(200);
    expect(Number(fs.readFileSync(countFile, 'utf8'))).toBe(1);

    // Wait for idle TTL to close proc 1, then verify C2 stale crash with short TTL does not cross-kill replacement
    await new Promise((r) => setTimeout(r, 120));
    shutdownPronunciationWorker();
    await new Promise((r) => setTimeout(r, 40));

    const { tmpRoot: c2Root } = createFakePronunciationRoot({
      venvName: '.venv',
      delayMs: 30,
      crashFirst: true,
    });
    tempDirs.push(c2Root);
    setPronunciationIdleTtlMs(80);

    const [r1, r2] = await Promise.all([
      handlePronunciationRequest(payload, c2Root),
      handlePronunciationRequest(payload, c2Root),
    ]);
    expect(r1.status).toBe(502);
    expect(r2.status).toBe(200);
  });

  it('resolves ASR backend, cache directories, and health labels for whisper-onnx vs whisper-transformers', () => {
    const onnxRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'moray-b1-onnx-'));
    const tfRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'moray-b1-tf-'));
    tempDirs.push(onnxRoot, tfRoot);

    fs.mkdirSync(path.join(onnxRoot, 'scripts', 'tts', 'models', 'hf_cache', 'models--onnx-community--whisper-small'), {
      recursive: true,
    });
    fs.mkdirSync(path.join(onnxRoot, 'scripts', 'tts', 'models', 'hf_cache', 'models--openai--whisper-small'), {
      recursive: true,
    });
    fs.mkdirSync(path.join(tfRoot, 'scripts', 'tts', 'models', 'hf_cache', 'models--openai--whisper-small'), {
      recursive: true,
    });

    delete process.env.MORAY_ASR_BACKEND;
    expect(resolveAsrBackend(onnxRoot)).toBe('whisper-onnx');
    expect(resolveAsrBackend(tfRoot)).toBe('whisper-transformers');

    expect(isModelCached(onnxRoot, 'whisper-onnx')).toBe(true);
    expect(isModelCached(tfRoot, 'whisper-onnx')).toBe(false);
    expect(isModelCached(tfRoot, 'whisper-transformers')).toBe(true);
    expect(isModelCached(onnxRoot, 'whisper-transformers')).toBe(true);

    // Ensure whisper-transformers cache check ignores onnx-community folder when openai folder is absent
    const onnxOnlyRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'moray-b1-onnx-only-'));
    tempDirs.push(onnxOnlyRoot);
    fs.mkdirSync(path.join(onnxOnlyRoot, 'scripts', 'tts', 'models', 'hf_cache', 'models--onnx-community--whisper-small'), {
      recursive: true,
    });
    expect(isModelCached(onnxOnlyRoot, 'whisper-onnx')).toBe(true);
    expect(isModelCached(onnxOnlyRoot, 'whisper-transformers')).toBe(false);

    const onnxHealth = getPronunciationHealth({ repoRoot: onnxOnlyRoot, ffmpegAvailable: true });
    expect(onnxHealth.backend).toBe('whisper-onnx');
    expect(onnxHealth.modelLabel).toBe('Whisper ONNX local');
    expect(onnxHealth.messageEs).not.toContain('openai/whisper-small');

    process.env.MORAY_ASR_BACKEND = 'whisper-transformers';
    expect(resolveAsrBackend(onnxRoot)).toBe('whisper-transformers');
    const tfHealth = getPronunciationHealth({ repoRoot: tfRoot, ffmpegAvailable: true });
    expect(tfHealth.backend).toBe('whisper-transformers');
    expect(tfHealth.modelLabel).toBe('Whisper local');
  });
});

describe('Shared pronunciation health store (H4)', () => {
  afterEach(() => {
    resetPronunciationHealthStore();
  });

  it('deduplicates N concurrent fetchPronunciationHealth calls into 1 fetch and recovers from failure', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 12 }), async (n) => {
        resetPronunciationHealthStore();
        const payload: PronunciationHealth = {
          ready: false,
          loading: false,
          pythonAvailable: true,
          ffmpegAvailable: true,
          modelCached: true,
          backend: 'whisper-onnx',
          modelLabel: 'Whisper ONNX local',
          messageEs: 'Whisper ONNX local en caché local.',
        };
        const mockFetch = vi.fn(async () => {
          await new Promise((r) => setTimeout(r, 10));
          return new Response(JSON.stringify(payload), { status: 200 });
        });

        const results = await Promise.all(
          Array.from({ length: n }, () => fetchPronunciationHealth({ fetchImpl: mockFetch })),
        );
        expect(mockFetch).toHaveBeenCalledTimes(1);
        for (const r of results) {
          expect(r).toEqual(payload);
        }
        expect(getPronunciationHealthSnapshot()).toEqual(payload);
      }),
      { numRuns: 20 },
    );

    // Transient failure must not poison subsequent retry
    resetPronunciationHealthStore();
    const okPayload: PronunciationHealth = {
      ready: false,
      loading: false,
      pythonAvailable: true,
      ffmpegAvailable: true,
      modelCached: true,
      messageEs: 'OK',
    };
    const flakeyFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(new Response('bad', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(okPayload), { status: 200 }));

    expect(await fetchPronunciationHealth({ fetchImpl: flakeyFetch })).toBeNull();
    expect(await fetchPronunciationHealth({ fetchImpl: flakeyFetch })).toBeNull();
    expect(await fetchPronunciationHealth({ fetchImpl: flakeyFetch })).toEqual(okPayload);
    expect(flakeyFetch).toHaveBeenCalledTimes(3);
  });

  it('synchronizes listeners on markPronunciationWarm() and force refresh after TTL expiry', async () => {
    const initial: PronunciationHealth = {
      ready: false,
      loading: false,
      pythonAvailable: true,
      ffmpegAvailable: true,
      modelCached: true,
      backend: 'whisper-onnx',
      modelLabel: 'Whisper ONNX local',
      messageEs: 'En caché.',
    };
    const expired: PronunciationHealth = { ...initial, ready: false };

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(initial), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(expired), { status: 200 }));

    const seenA: Array<boolean | undefined> = [];
    const seenB: Array<boolean | undefined> = [];
    const unsubA = subscribePronunciationHealth((h) => seenA.push(h?.ready));
    const unsubB = subscribePronunciationHealth((h) => seenB.push(h?.ready));

    await fetchPronunciationHealth({ fetchImpl: mockFetch });
    expect(seenA).toEqual([false]);
    expect(seenB).toEqual([false]);

    markPronunciationWarm();
    expect(seenA).toEqual([false, true]);
    expect(seenB).toEqual([false, true]);
    expect(getPronunciationHealthSnapshot()?.ready).toBe(true);

    // Cached non-forced fetch keeps warm state without hitting network
    await fetchPronunciationHealth({ fetchImpl: mockFetch });
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Forced refresh overrides warm state after simulated TTL expiry
    await fetchPronunciationHealth({ force: true, fetchImpl: mockFetch });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(seenA).toEqual([false, true, false]);
    expect(seenB).toEqual([false, true, false]);

    unsubA();
    unsubB();
  });

  it('preserves initial fetch response if markPronunciationWarm() fires while snapshot is null', async () => {
    const initial: PronunciationHealth = {
      ready: false,
      loading: false,
      pythonAvailable: true,
      ffmpegAvailable: true,
      modelCached: true,
      backend: 'whisper-onnx',
      modelLabel: 'Whisper ONNX local',
      messageEs: 'En caché.',
    };
    let resolveFetch!: (res: Response) => void;
    const mockFetch = vi.fn<typeof fetch>(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const pending = fetchPronunciationHealth({ fetchImpl: mockFetch });
    markPronunciationWarm();
    resolveFetch(new Response(JSON.stringify(initial), { status: 200 }));

    const result = await pending;
    expect(result).toEqual(initial);
    expect(getPronunciationHealthSnapshot()).toEqual(initial);
  });

  it('ignores slower non-forced fetch when racing against newer force refresh', async () => {
    const stalePayload: PronunciationHealth = {
      ready: true,
      loading: false,
      pythonAvailable: true,
      ffmpegAvailable: true,
      modelCached: true,
      messageEs: 'Stale',
    };
    const freshPayload: PronunciationHealth = {
      ...stalePayload,
      ready: false,
      messageEs: 'Fresh',
    };
    let resolveSlow!: (res: Response) => void;
    let resolveFast!: (res: Response) => void;

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveSlow = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveFast = resolve;
          }),
      );

    const slowPromise = fetchPronunciationHealth({ fetchImpl: mockFetch });
    const fastPromise = fetchPronunciationHealth({ force: true, fetchImpl: mockFetch });

    resolveFast(new Response(JSON.stringify(freshPayload), { status: 200 }));
    expect(await fastPromise).toEqual(freshPayload);

    resolveSlow(new Response(JSON.stringify(stalePayload), { status: 200 }));
    expect(await slowPromise).toEqual(freshPayload);
    expect(getPronunciationHealthSnapshot()).toEqual(freshPayload);
  });

  it('settles forced fetch cleanly within timeoutMs even when fetchImpl ignores AbortSignal and retries later', async () => {
    const okPayload: PronunciationHealth = {
      ready: false,
      loading: false,
      pythonAvailable: true,
      ffmpegAvailable: true,
      modelCached: true,
      messageEs: 'Recovered',
    };
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockImplementationOnce(() => new Promise<Response>(() => {}))
      .mockResolvedValueOnce(new Response(JSON.stringify(okPayload), { status: 200 }));

    const startedAt = Date.now();
    const timedOutResult = await fetchPronunciationHealth({
      force: true,
      timeoutMs: 40,
      fetchImpl: mockFetch,
    });
    expect(timedOutResult).toBeNull();
    expect(Date.now() - startedAt).toBeLessThan(500);

    const retryResult = await fetchPronunciationHealth({ fetchImpl: mockFetch });
    expect(retryResult).toEqual(okPayload);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
