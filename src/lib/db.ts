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

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Estructura de respaldo inválida.');
  }

  const data = parsed as Record<string, unknown>;
  if (data.version !== 1) {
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
    if (!Array.isArray(data[key])) {
      throw new Error(`El respaldo no contiene la lista válida "${key}".`);
    }
  }

  const s = data.settings as Record<string, unknown> | undefined;
  if (!s || typeof s !== 'object' || (s.pace !== '15m' && s.pace !== '30m')) {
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

  for (const card of data.srsCards as Array<Record<string, unknown>>) {
    if (typeof card.id !== 'string' || typeof card.dueAt !== 'string' || Number.isNaN(Date.parse(card.dueAt))) {
      throw new Error('Tarjeta SRS inválida dentro del respaldo.');
    }
  }

  return data as unknown as MorayBackupPayload;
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
