import { F5_VOICE_SAMPLES } from '../data/hvpt';
import type { PaceMode, StrandType, UserSettings } from '../types';

export type AppSection = 'today' | 'phase0' | 'reader' | 'srs' | 'pi' | 'metrics';

interface TodayDashboardProps {
  settings: UserSettings;
  dueCount: number;
  newAvailableCount: number;
  todayMinutes: number;
  onChangePace: (pace: PaceMode) => Promise<void>;
  onNavigate: (section: AppSection) => void;
  onLogQuickStrand: (strand: StrandType, minutes: number, note: string) => Promise<void>;
  onOpenTutorPrompt: (prompt: string) => void;
}

export function TodayDashboard({
  settings,
  dueCount,
  newAvailableCount,
  todayMinutes,
  onChangePace,
  onNavigate,
  onLogQuickStrand,
  onOpenTutorPrompt,
}: TodayDashboardProps) {
  const is15m = settings.pace === '15m';

  const blocks = [
    {
      step: '01',
      title: 'Recuperación contextual FSRS',
      minutes: is15m ? '5 min' : '8 min',
      strand: 'language_focused' as StrandType,
      badge:
        dueCount > 0
          ? `${dueCount} repasos · ${newAvailableCount} nuevas`
          : newAvailableCount > 0
            ? `${newAvailableCount} nuevas hoy`
            : 'Al día',
      desc: 'Cloze morfológico, aspecto y frases minadas. Tope diario de nuevas para evitar deuda.',
      actionLabel: 'Abrir cola FSRS',
      target: 'srs' as AppSection,
    },
    {
      step: '02',
      title: settings.phase0Completed
        ? 'Processing Instruction (Casos y Aspecto)'
        : 'Fase 0 · Cirílico + Laboratorio HVPT',
      minutes: is15m ? '5 min' : '7 min',
      strand: 'language_focused' as StrandType,
      badge: settings.phase0Completed ? 'Fase 1 activa' : 'Tu punto de partida',
      desc: settings.phase0Completed
        ? 'Frases OVS/OV que obligan a leer terminaciones, nunca el orden de palabras.'
        : 'Domina falsos amigos visuales (В, Н, Р, С, У, Х) y entrena el oído con pares mínimos.',
      actionLabel: settings.phase0Completed ? 'Entrenar PI' : 'Ir a Fase 0',
      target: (settings.phase0Completed ? 'pi' : 'phase0') as AppSection,
    },
    {
      step: '03',
      title: 'Input graduado con acentos e inspector',
      minutes: is15m ? '5 min' : '10 min',
      strand: 'input' as StrandType,
      badge: 'Meaning-focused',
      desc: 'Microhistorias A0–A1 con acentos conmutables, glosa española al clic y alertas de falsos amigos.',
      actionLabel: 'Abrir lector',
      target: 'reader' as AppSection,
    },
    {
      step: '04',
      title: 'Fluidez y micro-output con Tutor MiniMax',
      minutes: is15m ? 'Opcional' : '5 min',
      strand: 'output' as StrandType,
      badge: 'Output / Fluidez',
      desc: 'Relectura cronometrada sin acentos + 1–2 frases tuyas corregidas por el Tutor MiniMax.',
      actionLabel: 'Escribir al Tutor',
      target: 'reader' as AppSection,
      isTutorAction: true,
    },
  ];

  return (
    <section aria-labelledby="today-heading" className="view-stack">
      <div className="row-between">
        <div>
          <h1 id="today-heading">Plan de estudio hoy · Nivel inicial (0 → A1)</h1>
          <p className="muted">
            Equilibrio inspirado en los Cuatro Pilares de Nation, sin rachas ni puntos artificiales. Hoy registrados: <strong className="tabular-nums">{todayMinutes} min</strong>.
          </p>
        </div>

        <div className="row-wrap" role="group" aria-label="Duración diaria objetivo">
          <button
            type="button"
            aria-pressed={is15m}
            className={`btn btn-compact btn-choice ${is15m ? 'is-selected' : ''}`}
            onClick={() => void onChangePace('15m')}
          >
            Sesión 15 min
          </button>
          <button
            type="button"
            aria-pressed={!is15m}
            className={`btn btn-compact btn-choice ${!is15m ? 'is-selected' : ''}`}
            onClick={() => void onChangePace('30m')}
          >
            Sesión 30 min
          </button>
        </div>
      </div>

      {!settings.phase0Completed && (
        <div className="notice">
          <strong>Punto de arranque recomendado (nivel cero):</strong>
          <span>
            Antes de leer historias largas, completa el bloque de <strong>Cirílico en contexto</strong> y 1–2 rondas del <strong>Laboratorio HVPT</strong> en Fase 0.
          </span>
        </div>
      )}

      <div className="grid-2">
        {blocks.map((block) => (
          <article className="surface-card step-card" key={block.step}>
            <div className="step-card-head">
              <div className="step-title-group">
                <span className="step-index" aria-hidden="true">
                  {block.step}
                </span>
                <h2>{block.title}</h2>
              </div>
              <span className="step-time">{block.minutes}</span>
            </div>
            <p className="muted">{block.desc}</p>
            <div className="chunk-card-footer row-between">
              <span className="step-meta">{block.badge}</span>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-compact"
                  aria-label={`+5 min en ${block.title}`}
                  onClick={() => void onLogQuickStrand(block.strand, 5, block.title)}
                >
                  +5 min
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-compact"
                  onClick={() => {
                    if (block.isTutorAction) {
                      onOpenTutorPrompt('Привет! Меня зовут... (escribe aquí 1 o 2 frases sobre ti para que las corrija)');
                    } else {
                      onNavigate(block.target);
                    }
                  }}
                >
                  {block.actionLabel}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <details className="disclosure disclosure-hairline" aria-labelledby="voice-preview-heading">
        <summary id="voice-preview-heading">
          Prueba de voz local · F5-TTS-Russian (273 clips y 3 muestras) · Local GPU
        </summary>
        <div className="stack mt-sm">
          <p className="muted">
            Voces de referencia locales en tu RTX 4060 Ti con marca explícita de acento (<code>+</code>). Todo el corpus (273 clips y 3 muestras) está pregenerado en caché local.
          </p>

          <div className="voice-sample-list">
            {F5_VOICE_SAMPLES.map((sample) => (
              <div className="voice-sample-row" key={sample.id}>
                <div className="row-between">
                  <h3>{sample.label}</h3>
                  <span className="step-meta">{sample.id}</span>
                </div>
                <p className="ru-display" lang="ru">{sample.textRu}</p>
                <p className="muted">
                  <strong>Traducción:</strong> {sample.translationEs} · <strong>Foco:</strong> {sample.focusEs}
                </p>
                <p className="muted">
                  <strong>Entrada F5-TTS:</strong> <code lang="ru">{sample.f5StressText}</code>
                </p>
                <audio controls preload="none" src={sample.audioUrl}>
                  Tu navegador no soporta audio HTML5.
                </audio>
              </div>
            ))}
          </div>
        </div>
      </details>
    </section>
  );
}
