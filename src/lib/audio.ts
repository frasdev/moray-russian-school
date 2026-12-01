import { stripStress } from './text';

export type PlaybackSource = 'cached_f5_tts' | 'webspeech_fallback' | 'unavailable';

export interface PlayAudioResult {
  source: PlaybackSource;
  noteEs: string;
}

let activeAudio: HTMLAudioElement | null = null;

export function stopActiveAudio(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playRussianClip(
  audioUrl: string | undefined,
  fallbackTextRu: string,
  rate: 0.85 | 1 | 1.15 = 1,
  loop = false,
): Promise<PlayAudioResult> {
  stopActiveAudio();

  if (audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      audio.loop = loop;
      activeAudio = audio;
      await audio.play();
      return {
        source: 'cached_f5_tts',
        noteEs: 'Audio local F5-TTS-Russian',
      };
    } catch {
      activeAudio = null;
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const cleanText = stripStress(fallbackTextRu);
    const voices = window.speechSynthesis.getVoices();
    const ruVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
    if (ruVoice || voices.length === 0) {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ru-RU';
      if (ruVoice) utterance.voice = ruVoice;
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
      return {
        source: 'webspeech_fallback',
        noteEs: 'Clip F5-TTS aún no generado: usando voz temporal del navegador (genera el lote en scripts/tts).',
      };
    }
  }

  return {
    source: 'unavailable',
    noteEs: 'Audio aún no generado. Ejecuta scripts/tts/generate_corpus.py para generar los MP3 locales.',
  };
}
