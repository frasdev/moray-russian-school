import Dexie, { type Table } from 'dexie';
import type {
  FluencyResultRecord,
  HvptResultRecord,
  LemmaStatus,
  PiResultRecord,
  RevlogRecord,
  SrsCardRecord,
  SrsCardSeed,
  StrandLogRecord,
  UserSettings,
} from '../types';
import { buildCardRecordFromSeed, getScheduler } from './fsrs';
import { normalizeLemma } from './text';

export interface LemmaStateRow {
  lemma: string;
  status: LemmaStatus;
  updatedAt: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'default',
  pace: '15m',
  stressMode: 'always',
  dailyNewLimit: 6,
  desiredRetention: 0.9,
  phase0Completed: false,
  visitedCyrillicGroups: ['true_friends'],
  showPhonetics: true,
};

const VALID_CYRILLIC_GROUP_IDS = new Set([
  'true_friends',
  'false_friends',
  'new_and_sibilants',
  'paired_vowels_signs',
]);

const VALID_STRESS_MODES = new Set(['always', 'learning', 'hidden']);
const VALID_STRANDS = new Set(['input', 'output', 'language_focused', 'fluency']);
const VALID_LEMMA_STATUSES = new Set(['unknown', 'learning', 'known']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isNonNegFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

class MorayDatabase extends Dexie {
  lemmaStates!: Table<LemmaStateRow, string>;
  srsCards!: Table<SrsCardRecord, string>;
  revlogs!: Table<RevlogRecord, number>;
  piResults!: Table<PiResultRecord, number>;
  hvptResults!: Table<HvptResultRecord, number>;
  strandLogs!: Table<StrandLogRecord, number>;
  fluencyResults!: Table<FluencyResultRecord, number>;
  settings!: Table<UserSettings, string>;

  constructor() {
    super('moray_ru_v1');
    this.version(1).stores({
      lemmaStates: 'lemma, status, updatedAt',
      srsCards: 'id, state, dueAt, category, lemma',
      revlogs: '++id, cardId, reviewedAt',
      piResults: '++id, drillId, category, answeredAt',
      hvptResults: '++id, trialId, contrastId, answeredAt',
      strandLogs: '++id, strand, loggedAt',
      fluencyResults: '++id, storyId, recordedAt',
      settings: 'id',
    });
  }
}

export const db = new MorayDatabase();

export async function ensureSeeded(seeds: SrsCardSeed[]): Promise<void> {
  const existingSettings = await db.settings.get('default');
  if (!existingSettings) {
    await db.settings.put(DEFAULT_SETTINGS);
  }

  const cardCount = await db.srsCards.count();
  if (cardCount === 0 && seeds.length > 0) {
    const scheduler = await getScheduler(existingSettings?.desiredRetention ?? 0.9);
    const now = new Date();
    const initialCards = seeds.map((seed, idx) =>
      buildCardRecordFromSeed(scheduler, seed, new Date(now.getTime() + idx)),
    );
    await db.srsCards.bulkPut(initialCards);
  }
}

export async function setLemmaStatus(lemma: string, status: LemmaStatus): Promise<void> {
  const key = normalizeLemma(lemma);
  if (!key) return;
  await db.lemmaStates.put({
    lemma: key,
    status,
    updatedAt: new Date().toISOString(),
  });
}

export interface MorayBackupPayload {
  version: 1;
  exportedAt: string;
  settings: UserSettings;
  lemmaStates: LemmaStateRow[];
  srsCards: SrsCardRecord[];
  revlogs: RevlogRecord[];
  piResults: PiResultRecord[];
  hvptResults: HvptResultRecord[];
  strandLogs: StrandLogRecord[];
  fluencyResults: FluencyResultRecord[];
}

export function parseAndValidateBackup(rawText: string): MorayBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('El archivo no contiene un JSON válido.');
  }

  if (!isPlainObject(parsed)) {
    throw new Error('Estructura de respaldo inválida.');
  }

  if (parsed.version !== 1) {
    throw new Error('Versión de respaldo no compatible (se esperaba version: 1).');
  }

  const requiredArrays = [
    'lemmaStates',
    'srsCards',
    'revlogs',
    'piResults',
    'hvptResults',
    'strandLogs',
    'fluencyResults',
  ] as const;

  for (const key of requiredArrays) {
    if (!Array.isArray(parsed[key])) {
      throw new Error(`El respaldo no contiene la lista válida "${key}".`);
    }
  }

  const s = parsed.settings;
  if (!isPlainObject(s) || (s.pace !== '15m' && s.pace !== '30m')) {
    throw new Error('Configuración de usuario ausente o corrupta en el respaldo.');
  }
  if (
    s.visitedCyrillicGroups !== undefined &&
    (!Array.isArray(s.visitedCyrillicGroups) ||
      s.visitedCyrillicGroups.some((g) => typeof g !== 'string' || !VALID_CYRILLIC_GROUP_IDS.has(g)))
  ) {
    throw new Error('Bloques de cirílico inválidos dentro de la configuración del respaldo.');
  }
  if (s.showPhonetics !== undefined && typeof s.showPhonetics !== 'boolean') {
    throw new Error('Preferencia de pronunciación fácil inválida dentro del respaldo.');
  }
  if (
    s.desiredRetention !== undefined &&
    (typeof s.desiredRetention !== 'number' ||
      !Number.isFinite(s.desiredRetention) ||
      s.desiredRetention < 0.75 ||
      s.desiredRetention > 0.97)
  ) {
    throw new Error('Retención deseada inválida dentro de la configuración del respaldo.');
  }
  if (s.dailyNewLimit !== undefined && !isIntInRange(s.dailyNewLimit, 1, 12)) {
    throw new Error('Límite diario de tarjetas nuevas inválido dentro del respaldo.');
  }
  if (
    s.stressMode !== undefined &&
    (typeof s.stressMode !== 'string' || !VALID_STRESS_MODES.has(s.stressMode))
  ) {
    throw new Error('Modo de acentos inválido dentro de la configuración del respaldo.');
  }
  if (s.phase0Completed !== undefined && typeof s.phase0Completed !== 'boolean') {
    throw new Error('Estado de Fase 0 inválido dentro del respaldo.');
  }

  for (const card of parsed.srsCards as unknown[]) {
    if (
      !isPlainObject(card) ||
      !isNonEmptyString(card.id) ||
      !isValidDateString(card.dueAt) ||
      !isValidDateString(card.createdAt) ||
      typeof card.category !== 'string' ||
      typeof card.lemma !== 'string' ||
      !isNonNegFinite(card.stability) ||
      !isNonNegFinite(card.stabilityFast) ||
      typeof card.difficulty !== 'number' ||
      !Number.isFinite(card.difficulty) ||
      !isNonNegFinite(card.reps) ||
      !isNonNegFinite(card.lapses) ||
      !isNonNegFinite(card.scheduledDays) ||
      !isIntInRange(card.state, 0, 3) ||
      (card.learningStep !== null && !isNonNegFinite(card.learningStep)) ||
      typeof card.scheduleStatus !== 'string'
    ) {
      throw new Error('Tarjeta SRS inválida dentro del respaldo.');
    }
  }

  for (const row of parsed.strandLogs as unknown[]) {
    if (
      !isPlainObject(row) ||
      typeof row.strand !== 'string' ||
      !VALID_STRANDS.has(row.strand) ||
      !isNonNegFinite(row.minutes) ||
      !isValidDateString(row.loggedAt)
    ) {
      throw new Error('Registro de equilibrio Four Strands inválido dentro del respaldo.');
    }
  }

  for (const row of parsed.piResults as unknown[]) {
    if (
      !isPlainObject(row) ||
      typeof row.nonPositional !== 'boolean' ||
      typeof row.correct !== 'boolean' ||
      typeof row.category !== 'string' ||
      !isValidDateString(row.answeredAt)
    ) {
      throw new Error('Registro PI inválido dentro del respaldo.');
    }
  }

  for (const row of parsed.lemmaStates as unknown[]) {
    if (
      !isPlainObject(row) ||
      !isNonEmptyString(row.lemma) ||
      typeof row.status !== 'string' ||
      !VALID_LEMMA_STATUSES.has(row.status) ||
      !isValidDateString(row.updatedAt)
    ) {
      throw new Error('Estado de lema inválido dentro del respaldo.');
    }
  }

  for (const row of parsed.revlogs as unknown[]) {
    if (
      !isPlainObject(row) ||
      !isNonEmptyString(row.cardId) ||
      !isIntInRange(row.rating, 1, 4) ||
      !isIntInRange(row.stateBefore, 0, 3) ||
      !isNonNegFinite(row.scheduledDays) ||
      !isValidDateString(row.reviewedAt)
    ) {
      throw new Error('Registro de repaso inválido dentro del respaldo.');
    }
  }

  for (const row of parsed.hvptResults as unknown[]) {
    if (
      !isPlainObject(row) ||
      !isNonEmptyString(row.trialId) ||
      !isNonEmptyString(row.contrastId) ||
      typeof row.correct !== 'boolean' ||
      !isValidDateString(row.answeredAt)
    ) {
      throw new Error('Registro HVPT inválido dentro del respaldo.');
    }
  }

  for (const row of parsed.fluencyResults as unknown[]) {
    if (
      !isPlainObject(row) ||
      !isNonEmptyString(row.storyId) ||
      !isNonNegFinite(row.wpm) ||
      typeof row.comprehensionPct !== 'number' ||
      !Number.isFinite(row.comprehensionPct) ||
      row.comprehensionPct < 0 ||
      row.comprehensionPct > 100 ||
      typeof row.counted !== 'boolean' ||
      !isValidDateString(row.recordedAt)
    ) {
      throw new Error('Registro de fluidez inválido dentro del respaldo.');
    }
  }

  return parsed as unknown as MorayBackupPayload;
}

export async function exportBackupJson(): Promise<string> {
  const [settings, lemmaStates, srsCards, revlogs, piResults, hvptResults, strandLogs, fluencyResults] =
    await Promise.all([
      db.settings.get('default'),
      db.lemmaStates.toArray(),
      db.srsCards.toArray(),
      db.revlogs.toArray(),
      db.piResults.toArray(),
      db.hvptResults.toArray(),
      db.strandLogs.toArray(),
      db.fluencyResults.toArray(),
    ]);

  const payload: MorayBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS, ...(settings ?? {}) },
    lemmaStates,
    srsCards,
    revlogs,
    piResults,
    hvptResults,
    strandLogs,
    fluencyResults,
  };

  return JSON.stringify(payload, null, 2);
}

export async function importBackupJson(rawText: string): Promise<MorayBackupPayload> {
  const validated = parseAndValidateBackup(rawText);

  await db.transaction(
    'rw',
    [
      db.settings,
      db.lemmaStates,
      db.srsCards,
      db.revlogs,
      db.piResults,
      db.hvptResults,
      db.strandLogs,
      db.fluencyResults,
    ],
    async () => {
      await Promise.all([
        db.settings.clear(),
        db.lemmaStates.clear(),
        db.srsCards.clear(),
        db.revlogs.clear(),
        db.piResults.clear(),
        db.hvptResults.clear(),
        db.strandLogs.clear(),
        db.fluencyResults.clear(),
      ]);

      await db.settings.put({ ...DEFAULT_SETTINGS, ...validated.settings, id: 'default' });
      if (validated.lemmaStates.length) await db.lemmaStates.bulkPut(validated.lemmaStates);
      if (validated.srsCards.length) await db.srsCards.bulkPut(validated.srsCards);
      if (validated.revlogs.length) await db.revlogs.bulkPut(validated.revlogs);
      if (validated.piResults.length) await db.piResults.bulkPut(validated.piResults);
      if (validated.hvptResults.length) await db.hvptResults.bulkPut(validated.hvptResults);
      if (validated.strandLogs.length) await db.strandLogs.bulkPut(validated.strandLogs);
      if (validated.fluencyResults.length) await db.fluencyResults.bulkPut(validated.fluencyResults);
    },
  );

  return validated;
}
