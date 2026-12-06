import { stripStress } from './text';

export type PlaybackSource = 'cached_f5_tts' | 'webspeech_fallback' | 'unavailable' | 'aborted';

export interface PlayAudioResult {
  source: PlaybackSource;
  noteEs: string;
}

let activeAudio: HTMLAudioElement | null = null;
let activeCancelWaiter: (() => void) | null = null;
let playbackToken = 0;

export function stopActiveAudio(): void {
  playbackToken += 1;
  if (activeCancelWaiter) {
    const cancel = activeCancelWaiter;
    activeCancelWaiter = null;
    cancel();
  }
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
  const token = playbackToken;

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    try {
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      audio.loop = loop;
      activeAudio = audio;
      await audio.play();
      if (token !== playbackToken) {
        audio.pause();
        return { source: 'aborted', noteEs: '' };
      }
      return {
        source: 'cached_f5_tts',
        noteEs: 'Audio local F5-TTS-Russian',
      };
    } catch (err) {
      if (token !== playbackToken || (err instanceof DOMException && err.name === 'AbortError')) {
        return { source: 'aborted', noteEs: '' };
      }
      if (activeAudio === audio) {
        activeAudio = null;
      }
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

export async function playRussianClipAndWait(
  audioUrl: string | undefined,
  fallbackTextRu: string,
  rate: 0.85 | 1 | 1.15 = 1,
): Promise<PlayAudioResult> {
  stopActiveAudio();
  const token = playbackToken;

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    try {
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      activeAudio = audio;

      const endedPromise = new Promise<PlayAudioResult>((resolve) => {
        const cleanup = () => {
          audio.removeEventListener('ended', onEnded);
          audio.removeEventListener('error', onError);
          if (activeCancelWaiter === onAbort) {
            activeCancelWaiter = null;
          }
        };
        const onEnded = () => {
          cleanup();
          if (activeAudio === audio) activeAudio = null;
          resolve(
            token === playbackToken
              ? { source: 'cached_f5_tts', noteEs: 'Audio local F5-TTS-Russian' }
              : { source: 'aborted', noteEs: '' },
          );
        };
        const onError = () => {
          cleanup();
          if (activeAudio === audio) activeAudio = null;
          resolve({ source: 'unavailable', noteEs: '' });
        };
        const onAbort = () => {
          cleanup();
          audio.pause();
          resolve({ source: 'aborted', noteEs: '' });
        };

        activeCancelWaiter = onAbort;
        audio.addEventListener('ended', onEnded);
        audio.addEventListener('error', onError);
      });

      await audio.play();
      if (token !== playbackToken) {
        audio.pause();
        return { source: 'aborted', noteEs: '' };
      }
      const res = await endedPromise;
      if (res.source !== 'unavailable') {
        return res;
      }
    } catch (err) {
      if (activeCancelWaiter) {
        activeCancelWaiter = null;
      }
      if (token !== playbackToken || (err instanceof DOMException && err.name === 'AbortError')) {
        return { source: 'aborted', noteEs: '' };
      }
      if (activeAudio === audio) {
        activeAudio = null;
      }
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
      return new Promise<PlayAudioResult>((resolve) => {
        const done = (source: PlaybackSource) => {
          if (activeCancelWaiter === onAbort) activeCancelWaiter = null;
          resolve({
            source,
            noteEs:
              source === 'webspeech_fallback'
                ? 'Clip F5-TTS aún no generado: usando voz temporal del navegador.'
                : '',
          });
        };
        const onAbort = () => done('aborted');
        activeCancelWaiter = onAbort;
        utterance.onend = () => done('webspeech_fallback');
        utterance.onerror = () => done('unavailable');
        window.speechSynthesis.speak(utterance);
      });
    }
  }

  return {
    source: 'unavailable',
    noteEs: 'Audio aún no generado.',
  };
}
