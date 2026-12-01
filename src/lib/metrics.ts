import { Rating, State } from 'ts-fsrs';
import type {
  FluencyResultRecord,
  HvptResultRecord,
  LemmaStatus,
  PiResultRecord,
  RevlogRecord,
  SrsCardRecord,
  StrandLogRecord,
  StrandType,
} from '../types';
import { normalizeLemma } from './text';

export const TRKI_A1_TARGET_LEMMAS = 780;

export interface MetricsInput {
  srsCards: SrsCardRecord[];
  revlogs: RevlogRecord[];
  piResults: PiResultRecord[];
  hvptResults: HvptResultRecord[];
  strandLogs: StrandLogRecord[];
  fluencyResults: FluencyResultRecord[];
  lemmaStates: Record<string, LemmaStatus>;
  phase0Completed: boolean;
  now?: Date;
}

export interface RealMetricsSummary {
  consolidated21d: number;
  consolidated90d: number;
  knownManualCount: number;
  trkiA1CoveragePct: number;
  piNonPositional: {
    total: number;
    correct: number;
    accuracyPct: number | null;
    byCategory: Array<{ category: string; correct: number; total: number; accuracyPct: number }>;
  };
  hvpt: {
    total: number;
    correct: number;
    accuracyPct: number | null;
  };
  fluency: {
    validSessions: number;
    rejectedLowComprehension: number;
    averageWpm: number | null;
    latestWpm: number | null;
  };
  fourStrands7d: {
    totalMinutes: number;
    byStrand: Record<StrandType, { minutes: number; pct: number }>;
    languageFocusedOverBudget: boolean;
  };
  observedRetentionPct: number | null;
}

export function computeRealMetrics(input: MetricsInput): RealMetricsSummary {
  const now = input.now ?? new Date();
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  const consolidated21Lemmas = new Set<string>();
  const consolidated90Lemmas = new Set<string>();
  for (const card of input.srsCards) {
    const key = normalizeLemma(card.lemma);
    if (!key) continue;
    if (card.stability >= 21) consolidated21Lemmas.add(key);
    if (card.stability >= 90) consolidated90Lemmas.add(key);
  }

  const knownManualLemmas = Object.entries(input.lemmaStates)
    .filter(([, status]) => status === 'known')
    .map(([lemma]) => lemma);
  const combinedKnown = new Set([...consolidated21Lemmas, ...knownManualLemmas]);
  const trkiA1CoveragePct = Math.min(
    100,
    Math.round((combinedKnown.size / TRKI_A1_TARGET_LEMMAS) * 1000) / 10,
  );

  const nonPositionalItems = input.piResults.filter((r) => r.nonPositional);
  const piCorrect = nonPositionalItems.filter((r) => r.correct).length;
  const catMap = new Map<string, { correct: number; total: number }>();
  for (const item of nonPositionalItems) {
    const bucket = catMap.get(item.category) ?? { correct: 0, total: 0 };
    bucket.total += 1;
    if (item.correct) bucket.correct += 1;
    catMap.set(item.category, bucket);
  }

  const byCategory = Array.from(catMap.entries()).map(([category, stats]) => ({
    category,
    correct: stats.correct,
    total: stats.total,
    accuracyPct: Math.round((stats.correct / stats.total) * 100),
  }));

  const hvptCorrect = input.hvptResults.filter((r) => r.correct).length;

  const validFluency = input.fluencyResults.filter((r) => r.comprehensionPct >= 80 && r.counted);
  const rejectedLowComprehension = input.fluencyResults.filter((r) => r.comprehensionPct < 80).length;
  const averageWpm =
    validFluency.length > 0
      ? Math.round(validFluency.reduce((acc, item) => acc + item.wpm, 0) / validFluency.length)
      : null;
  const latestWpm = validFluency.length > 0 ? validFluency[validFluency.length - 1].wpm : null;

  const strandMinutes: Record<StrandType, number> = {
    input: 0,
    output: 0,
    language_focused: 0,
    fluency: 0,
  };
  for (const log of input.strandLogs) {
    if (Date.parse(log.loggedAt) >= sevenDaysAgoMs) {
      strandMinutes[log.strand] += Math.max(0, log.minutes);
    }
  }
  const totalMinutes = Object.values(strandMinutes).reduce((a, b) => a + b, 0);
  const byStrand = {
    input: {
      minutes: strandMinutes.input,
      pct: totalMinutes > 0 ? Math.round((strandMinutes.input / totalMinutes) * 100) : 0,
    },
    output: {
      minutes: strandMinutes.output,
      pct: totalMinutes > 0 ? Math.round((strandMinutes.output / totalMinutes) * 100) : 0,
    },
    language_focused: {
      minutes: strandMinutes.language_focused,
      pct: totalMinutes > 0 ? Math.round((strandMinutes.language_focused / totalMinutes) * 100) : 0,
    },
    fluency: {
      minutes: strandMinutes.fluency,
      pct: totalMinutes > 0 ? Math.round((strandMinutes.fluency / totalMinutes) * 100) : 0,
    },
  };

  const matureReviews = input.revlogs.filter((r) => r.stateBefore !== State.New);
  const passedMature = matureReviews.filter((r) => r.rating !== Rating.Again).length;
  const observedRetentionPct =
    matureReviews.length > 0 ? Math.round((passedMature / matureReviews.length) * 100) : null;

  return {
    consolidated21d: consolidated21Lemmas.size,
    consolidated90d: consolidated90Lemmas.size,
    knownManualCount: knownManualLemmas.length,
    trkiA1CoveragePct,
    piNonPositional: {
      total: nonPositionalItems.length,
      correct: piCorrect,
      accuracyPct:
        nonPositionalItems.length > 0
          ? Math.round((piCorrect / nonPositionalItems.length) * 100)
          : null,
      byCategory,
    },
    hvpt: {
      total: input.hvptResults.length,
      correct: hvptCorrect,
      accuracyPct:
        input.hvptResults.length > 0
          ? Math.round((hvptCorrect / input.hvptResults.length) * 100)
          : null,
    },
    fluency: {
      validSessions: validFluency.length,
      rejectedLowComprehension,
      averageWpm,
      latestWpm,
    },
    fourStrands7d: {
      totalMinutes,
      byStrand,
      languageFocusedOverBudget:
        input.phase0Completed && totalMinutes >= 30 && byStrand.language_focused.pct > 35,
    },
    observedRetentionPct,
  };
}
