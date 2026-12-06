import { TRKI_A1_TARGET_LEMMAS, type RealMetricsSummary } from '../lib/metrics';
import type { StrandType } from '../types';

interface MetricsViewProps {
  summary: RealMetricsSummary;
}

const STRAND_LABELS: Record<StrandType, string> = {
  input: 'Input comprensible',
  output: 'Output significativo',
  language_focused: 'Foco en forma / FSRS',
  fluency: 'Fluidez (textos conocidos)',
};

export function MetricsView({ summary }: MetricsViewProps) {
  return (
    <section aria-labelledby="metrics-heading" className="view-stack">
      <div>
        <h1 id="metrics-heading">Métricas reales de adquisición (sin rachas ni XP)</h1>
        <p className="muted">
          Indicadores validados por SLA: vocabulario consolidado a largo plazo, procesamiento morfológico sin pistas de orden, velocidad con comprensión real y equilibrio de los Cuatro Pilares.
        </p>
      </div>

      <div className="grid-4">
        <article className="surface-card">
          <span className="muted">Lemas consolidados (FSRS S ≥ 21 d)</span>
          <div className="metric-number">{summary.consolidated21d}</div>
          <p className="muted">
            Estables ≥ 90 d: <strong>{summary.consolidated90d}</strong> · Conocidos en lector: <strong>{summary.knownManualCount}</strong> · Avance sobre TRKI A1 ({TRKI_A1_TARGET_LEMMAS}): <strong>{summary.trkiA1CoveragePct}%</strong>
          </p>
        </article>

        <article className="surface-card">
          <span className="muted">Procesamiento morfológico (PI sin pista posicional)</span>
          <div className="metric-number">
            {summary.piNonPositional.accuracyPct !== null
              ? `${summary.piNonPositional.accuracyPct}%`
              : '—'}
          </div>
          <p className="muted">
            Aciertos en OVS/OV y contraste de caso/aspecto: <strong>{summary.piNonPositional.correct}/{summary.piNonPositional.total}</strong>.
          </p>
        </article>

        <article className="surface-card">
          <span className="muted">Fluidez lectora (comprensión ≥ 80%)</span>
          <div className="metric-number">
            {summary.fluency.latestWpm !== null ? `${summary.fluency.latestWpm} PPM` : '—'}
          </div>
          <p className="muted">
            Sesiones válidas: <strong>{summary.fluency.validSessions}</strong>
            {summary.fluency.rejectedLowComprehension > 0 &&
              ` · Descartadas (<80%): ${summary.fluency.rejectedLowComprehension}`}
            {' · '}HVPT: <strong>{summary.hvpt.accuracyPct !== null ? `${summary.hvpt.accuracyPct}%` : '—'}</strong>
          </p>
        </article>

        <article className="surface-card">
          <span className="muted">Retención observada FSRS</span>
          <div className="metric-number">
            {summary.observedRetentionPct !== null ? `${summary.observedRetentionPct}%` : '—'}
          </div>
          <p className="muted">
            Minutos totales últimos 7 días: <strong>{summary.fourStrands7d.totalMinutes} min</strong>.
          </p>
        </article>
      </div>

      {summary.fourStrands7d.languageFocusedOverBudget && (
        <div className="notice notice-warn">
          <strong>Desequilibrio detectado hacia "Foco en forma"</strong>
          <span>
            En los últimos 7 días superaste el 35 % de tiempo en FSRS/drills ({summary.fourStrands7d.byStrand.language_focused.pct}%). Aumenta lectura/escucha y micro-output para acercarte al equilibrio de Nation.
          </span>
        </div>
      )}

      <div className="grid-2">
        <article className="surface-card">
          <h2>Balance de Four Strands (últimos 7 días)</h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">Distribución de minutos de estudio por pilar</caption>
              <thead>
                <tr>
                  <th scope="col">Pilar (Nation)</th>
                  <th scope="col">Minutos</th>
                  <th scope="col">Proporción</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(STRAND_LABELS) as StrandType[]).map((strand) => (
                  <tr key={strand}>
                    <td>{STRAND_LABELS[strand]}</td>
                    <td>{summary.fourStrands7d.byStrand[strand].minutes} min</td>
                    <td>{summary.fourStrands7d.byStrand[strand].pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="surface-card">
          <h2>Precisión PI por categoría morfológica</h2>
          {summary.piNonPositional.byCategory.length === 0 ? (
            <p className="muted">
              Aún no hay ítems PI referenciales registrados. Completa al menos 5 ejercicios en la pestaña «Casos (PI)».
            </p>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <caption className="visually-hidden">Desglose de precisión PI sin pistas de orden</caption>
                <thead>
                  <tr>
                    <th scope="col">Categoría</th>
                    <th scope="col">Aciertos</th>
                    <th scope="col">Precisión</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.piNonPositional.byCategory.map((cat) => (
                    <tr key={cat.category}>
                      <td>{cat.category}</td>
                      <td>{cat.correct}/{cat.total}</td>
                      <td>{cat.accuracyPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
