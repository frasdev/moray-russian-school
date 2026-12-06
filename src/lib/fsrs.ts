import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs';
import type { PaceMode, SrsCardRecord, SrsCardSeed } from '../types';

export type MorayScheduler = Awaited<ReturnType<typeof DefaultScheduler>>;

const schedulerCache = new Map<number, Promise<MorayScheduler>>();

export function getScheduler(desiredRetention = 0.9): Promise<MorayScheduler> {
  const safe =
    typeof desiredRetention === 'number' && Number.isFinite(desiredRetention)
      ? desiredRetention
      : 0.9;
  const clamped = Math.min(0.97, Math.max(0.75, Number(safe.toFixed(2))));
  let existing = schedulerCache.get(clamped);
  if (!existing) {
    existing = DefaultScheduler({
      desiredRetention: clamped,
      enableFuzz: true,
    }).catch((err) => {
      schedulerCache.delete(clamped);
      throw err;
    });
    schedulerCache.set(clamped, existing);
  }
  return existing;
}

export function buildCardRecordFromSeed(
  scheduler: MorayScheduler,
  seed: SrsCardSeed,
  now: Date = new Date(),
): SrsCardRecord {
  const base = scheduler.newCard({ now });
  const stabilityFast = (base as { stabilityFast?: number }).stabilityFast ?? base.stability;
  return {
    ...seed,
    stability: base.stability,
    stabilityFast,
    difficulty: base.difficulty,
    state: base.state,
    scheduleStatus: base.scheduleStatus,
    dueAt: base.dueAt.toISOString(),
    lastReviewAt: base.lastReviewAt ? base.lastReviewAt.toISOString() : null,
    reps: base.reps,
    lapses: base.lapses,
    scheduledDays: base.scheduledDays,
    learningStep: base.learningStep,
    createdAt: now.toISOString(),
  };
}

function toSchedulerCardInput(record: SrsCardRecord) {
  return {
    cardId: record.id,
    stability: record.stability,
    stabilityFast: record.stabilityFast,
    difficulty: record.difficulty,
    state: record.state as State,
    scheduleStatus: record.scheduleStatus,
    dueAt: new Date(record.dueAt),
    lastReviewAt: record.lastReviewAt ? new Date(record.lastReviewAt) : null,
    reps: record.reps,
    lapses: record.lapses,
    scheduledDays: record.scheduledDays,
    learningStep: record.learningStep,
  };
}

export function previewCardRatings(
  scheduler: MorayScheduler,
  record: SrsCardRecord,
  now: Date = new Date(),
): Array<{ grade: Grade; labelEs: string; scheduledDays: number; nextDueLabelEs: string }> {
  const labels: Record<Grade, string> = {
    [Rating.Again]: 'Otra vez',
    [Rating.Hard]: 'Difícil',
    [Rating.Good]: 'Bien',
    [Rating.Easy]: 'Fácil',
  };

  const results: Array<{ grade: Grade; labelEs: string; scheduledDays: number; nextDueLabelEs: string }> = [];
  for (const item of scheduler.preview({ card: toSchedulerCardInput(record), now })) {
    const diffMs = Math.max(0, item.card.dueAt.getTime() - now.getTime());
    const mins = Math.round(diffMs / 60000);
    let nextDueLabelEs = `${mins} min`;
    if (mins >= 60 * 24) {
      const days = Math.max(1, Math.round(mins / (60 * 24)));
      nextDueLabelEs = days === 1 ? '1 día' : `${days} días`;
    } else if (mins >= 60) {
      const hrs = Math.round(mins / 60);
      nextDueLabelEs = `${hrs} h`;
    }
    results.push({
      grade: item.grade,
      labelEs: labels[item.grade],
      scheduledDays: item.card.scheduledDays,
      nextDueLabelEs,
    });
  }
  return results;
}

export function applyCardReview(
  scheduler: MorayScheduler,
  record: SrsCardRecord,
  grade: Grade,
  now: Date = new Date(),
): { updatedCard: SrsCardRecord; stateBefore: number; scheduledDays: number } {
  const stateBefore = record.state;
  const { card } = scheduler.review({
    card: toSchedulerCardInput(record),
    grade,
    now,
  });
  const stabilityFast = (card as { stabilityFast?: number }).stabilityFast ?? card.stability;

  return {
    stateBefore,
    scheduledDays: card.scheduledDays,
    updatedCard: {
      ...record,
      stability: card.stability,
      stabilityFast,
      difficulty: card.difficulty,
      state: card.state,
      scheduleStatus: card.scheduleStatus,
      dueAt: card.dueAt.toISOString(),
      lastReviewAt: card.lastReviewAt ? card.lastReviewAt.toISOString() : now.toISOString(),
      reps: card.reps,
      lapses: card.lapses,
      scheduledDays: card.scheduledDays,
      learningStep: card.learningStep,
    },
  };
}

/**
 * Intercala tarjetas por categoría morfológica (caso/aspecto) para evitar
 * bloques repetitivos consecutivos mientras mantiene la prioridad temporal.
 */
export function interleaveByCategory<T extends { category: string }>(items: T[]): T[] {
  if (items.length <= 2) return [...items];
  const remaining = [...items];
  const result: T[] = [];

  while (remaining.length > 0) {
    const prevCategory = result.length > 0 ? result[result.length - 1].category : null;
    const nextIdx = remaining.findIndex((item) => item.category !== prevCategory);
    const chosenIdx = nextIdx >= 0 ? nextIdx : 0;
    result.push(remaining.splice(chosenIdx, 1)[0]);
  }
  return result;
}

export function selectDailyQueue(
  cards: SrsCardRecord[],
  now: Date,
  dailyNewLimit: number,
  newIntroducedToday: number,
): { dueReviews: SrsCardRecord[]; newAllowed: SrsCardRecord[]; queue: SrsCardRecord[] } {
  const nowMs = now.getTime();
  const dueRaw = cards
    .filter((c) => c.state !== State.New && Date.parse(c.dueAt) <= nowMs)
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));

  const dueReviews = interleaveByCategory(dueRaw);
  const safeLimit = Number.isFinite(dailyNewLimit) ? Math.max(0, Math.floor(dailyNewLimit)) : 0;
  const safeIntro = Number.isFinite(newIntroducedToday) ? Math.max(0, Math.floor(newIntroducedToday)) : 0;
  const remainingQuota = Math.max(0, safeLimit - safeIntro);
  const newRaw = cards
    .filter((c) => c.state === State.New)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

  const newAllowed = interleaveByCategory(newRaw).slice(0, remainingQuota);
  return {
    dueReviews,
    newAllowed,
    queue: [...dueReviews, ...newAllowed],
  };
}

export interface QueueHealthStatus {
  dueCount: number;
  estimatedMinutes: number;
  overBudget: boolean;
  shouldPauseNewCards: boolean;
  messageEs: string | null;
}

export function getQueueHealth(dueCount: number, pace: PaceMode): QueueHealthStatus {
  const estimatedMinutes = Math.round(dueCount * 0.4 * 10) / 10;
  const thresholdMinutes = pace === '15m' ? 8 : 14;
  const overBudget = estimatedMinutes >= thresholdMinutes;
  const shouldPauseNewCards = dueCount >= (pace === '15m' ? 20 : 35);

  return {
    dueCount,
    estimatedMinutes,
    overBudget,
    shouldPauseNewCards,
    messageEs: overBudget
      ? `Tienes ${dueCount} repasos pendientes (~${estimatedMinutes} min). Prioriza vaciar repasos y leer antes de minar frases nuevas.`
      : null,
  };
}

export { Rating, State };
