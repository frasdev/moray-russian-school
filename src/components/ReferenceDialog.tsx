import { useEffect, useId, useRef, useState } from 'react';
import { CASE_REFERENCE_ROWS, VERB_RULES_SUMMARY } from '../data/referenceCases';
import { exportBackupJson, importBackupJson } from '../lib/db';
import { toLocalDateKey } from '../lib/text';
import type { PaceMode, StressMode, UserSettings } from '../types';

export type DialogTab = 'cases' | 'settings';

interface ReferenceDialogProps {
  open: boolean;
  initialTab: DialogTab;
  settings: UserSettings;
  onClose: () => void;
  onSaveSettings: (patch: Partial<UserSettings>) => Promise<void>;
  onBackupImported: () => Promise<void>;
  onAnnounce: (msg: string) => void;
}

export function ReferenceDialog({
  open,
  initialTab,
  settings,
  onClose,
  onSaveSettings,
  onBackupImported,
  onAnnounce,
}: ReferenceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [tab, setTab] = useState<DialogTab>(initialTab);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ kind: 'ok' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  // Fallback obligatorio de modern-web-guidance cuando el navegador no soporta <dialog closedby="any">
  useEffect(() => {
    const el = dialogRef.current;
    if (!el || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) el.close();
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointerup', onPointerUp);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleExport = async () => {
    const json = await exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moray-respaldo-${toLocalDateKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage({ kind: 'ok', text: 'Respaldo JSON descargado correctamente.' });
    onAnnounce('Respaldo JSON descargado.');
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      await importBackupJson(text);
      await onBackupImported();
      setBackupMessage({ kind: 'ok', text: 'Respaldo restaurado y validado correctamente.' });
      onAnnounce('Respaldo restaurado.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al validar el archivo JSON.';
      setBackupMessage({ kind: 'danger', text: msg });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={(e) => {
        e.currentTarget.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <div className="row-wrap">
          <h1 id={titleId} className="dialog-title">
            {tab === 'cases' ? 'Tabla de 6 casos (solo referencia)' : 'Ajustes de estudio y respaldo'}
          </h1>
          <div className="row-wrap" role="tablist" aria-label="Secciones de referencia y ajustes">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'cases'}
              className="nav-pill"
              onClick={() => setTab('cases')}
            >
              Casos y reglas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'settings'}
              className="nav-pill"
              onClick={() => setTab('settings')}
            >
              Ajustes y JSON
            </button>
          </div>
        </div>
        <form method="dialog">
          <button type="submit" className="btn btn-compact" autoFocus>
            Cerrar
          </button>
        </form>
      </div>

      <div className="dialog-body">
        {tab === 'cases' ? (
          <>
            <p className="muted">
              Consulta rápida en contexto. Nunca memorices esta tabla aislada: entrena la morfología en el Lector y en Processing Instruction.
            </p>
            <div className="data-table-wrap">
              <table className="data-table">
                <caption className="visually-hidden">Resumen funcional de los 6 casos del ruso</caption>
                <thead>
                  <tr>
                    <th scope="col">Caso</th>
                    <th scope="col">Pregunta</th>
                    <th scope="col">Uso principal</th>
                    <th scope="col">Ejemplo y plural</th>
                  </tr>
                </thead>
                <tbody>
                  {CASE_REFERENCE_ROWS.map((row) => (
                    <tr key={row.caseName}>
                      <td><strong>{row.caseName}</strong></td>
                      <td>{row.questionEs}</td>
                      <td>{row.functionEs}</td>
                      <td>
                        <div lang="ru">{row.sgExampleRu}</div>
                        <div className="muted">{row.plNoteEs}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid-2">
              {VERB_RULES_SUMMARY.map((rule) => (
                <div className="card-subtle" key={rule.title}>
                  <h2>{rule.title}</h2>
                  <p>{rule.ruleEs}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="grid-2">
            <div className="surface-card">
              <h2>Ritmo y motor FSRS</h2>
              <div className="field">
                <label htmlFor="cfg-pace">Sesión diaria objetivo</label>
                <select
                  id="cfg-pace"
                  className="select"
                  value={settings.pace}
                  onChange={(e) => onSaveSettings({ pace: e.target.value as PaceMode })}
                >
                  <option value="15m">15 min / día (Esencial: FSRS + Forma + Input)</option>
                  <option value="30m">30 min / día (Completo + Fluidez + Tutor)</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="cfg-stress">Marcas de acento en lectura</label>
                <select
                  id="cfg-stress"
                  className="select"
                  value={settings.stressMode}
                  onChange={(e) => onSaveSettings({ stressMode: e.target.value as StressMode })}
                >
                  <option value="always">Siempre visibles (recomendado Fase 0–A1)</option>
                  <option value="learning">Solo en palabras nuevas o en aprendizaje</option>
                  <option value="hidden">Ocultas (conserva ё)</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="cfg-new-limit">Tope diario de tarjetas nuevas (5–8)</label>
                <input
                  id="cfg-new-limit"
                  type="number"
                  min={3}
                  max={10}
                  className="input"
                  value={settings.dailyNewLimit}
                  onChange={(e) =>
                    onSaveSettings({
                      dailyNewLimit: Math.min(10, Math.max(3, Number(e.target.value) || 6)),
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-retention">Retención objetivo FSRS</label>
                <select
                  id="cfg-retention"
                  className="select"
                  value={String(settings.desiredRetention)}
                  onChange={(e) => onSaveSettings({ desiredRetention: Number(e.target.value) })}
                >
                  <option value="0.85">0.85 (menos repasos diarios)</option>
                  <option value="0.9">0.90 (equilibrio recomendado)</option>
                  <option value="0.92">0.92 (mayor exigencia)</option>
                </select>
              </div>
            </div>

            <div className="card-subtle">
              <h2>Respaldo local (IndexedDB → JSON)</h2>
              <p className="muted">
                Todos tus datos viven en tu navegador local. Exporta un archivo JSON periódico para no perder historial ni tarjetas FSRS.
              </p>
              <div className="row-wrap">
                <button type="button" className="btn btn-primary" onClick={handleExport}>
                  Exportar respaldo JSON
                </button>
              </div>
              <div className="field">
                <label htmlFor="cfg-import">Restaurar desde respaldo JSON</label>
                <div className="file-picker-row">
                  <input
                    id="cfg-import"
                    type="file"
                    accept="application/json,.json"
                    className="visually-hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setSelectedFileName(file ? file.name : null);
                      void handleImport(file);
                      e.currentTarget.value = '';
                    }}
                  />
                  <label htmlFor="cfg-import" className="btn btn-compact">
                    Elegir archivo JSON
                  </label>
                  <span className="muted">
                    {selectedFileName ?? 'Ningún archivo seleccionado'}
                  </span>
                </div>
              </div>
              {backupMessage && (
                <div className={`notice notice-${backupMessage.kind}`}>
                  <span>{backupMessage.text}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
