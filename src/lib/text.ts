import type { LemmaStatus, StoryToken, StressMode } from '../types';

const COMBINING_ACUTE = /\u0301/g;
const STRESSED_VOWEL_RE = /([аеиоуыэюяАЕИОУЫЭЮЯ])\u0301/g;

export function stripStress(text: string): string {
  return text.replace(COMBINING_ACUTE, '');
}

export function formatWordForMode(
  surface: string,
  status: LemmaStatus | undefined,
  mode: StressMode,
): string {
  if (mode === 'always') return surface;
  if (mode === 'hidden') return stripStress(surface);
  return status === 'known' ? stripStress(surface) : surface;
}

/**
 * Convierte el acento agudo combinante (U+0301 después de la vocal, p. ej. молоко́)
 * a la convención explícita de Misha24-10/F5-TTS_RUSSIAN (+ antes de la vocal: молок+о).
 * Respeta ё/Ё sin añadir marcas innecesarias y limpia acentos combinantes huérfanos.
 */
export function toF5TtsStress(textWithAcute: string): string {
  return textWithAcute
    .replace(STRESSED_VOWEL_RE, '+$1')
    .replace(COMBINING_ACUTE, '');
}

export function normalizeLemma(lemma: string): string {
  return stripStress(lemma).trim().toLowerCase();
}

export function toLocalDateKey(input: Date | string): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface LexicalCoverageResult {
  totalUniqueLemmas: number;
  knownCount: number;
  learningCount: number;
  unknownCount: number;
  coveragePct: number;
  newLemmas: string[];
}

export function computeCoverage(
  tokens: StoryToken[],
  lemmaStates: Record<string, LemmaStatus>,
): LexicalCoverageResult {
  const uniqueLemmas = new Set<string>();
  for (const token of tokens) {
    const key = normalizeLemma(token.lemma);
    if (key) uniqueLemmas.add(key);
  }

  let knownCount = 0;
  let learningCount = 0;
  const newLemmas: string[] = [];

  for (const lemma of uniqueLemmas) {
    const status = lemmaStates[lemma] ?? 'unknown';
    if (status === 'known') {
      knownCount += 1;
    } else if (status === 'learning') {
      learningCount += 1;
    } else {
      newLemmas.push(lemma);
    }
  }

  const totalUniqueLemmas = uniqueLemmas.size;
  const coveragePct =
    totalUniqueLemmas === 0 ? 100 : Math.round((knownCount / totalUniqueLemmas) * 100);

  return {
    totalUniqueLemmas,
    knownCount,
    learningCount,
    unknownCount: newLemmas.length,
    coveragePct,
    newLemmas,
  };
}
