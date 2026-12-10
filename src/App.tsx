import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Grade } from 'ts-fsrs';
import type { TutorContextPayload } from '../server/tutorProxy';
import { SRS_SEED_CARDS } from './data/srsSeeds';
import { DEFAULT_SETTINGS, db, ensureSeeded, setLemmaStatus } from './lib/db';
import { applyCardReview, buildCardRecordFromSeed, getScheduler } from './lib/fsrs';
import { computeRealMetrics } from './lib/metrics';
import { normalizeLemma, toLocalDateKey } from './lib/text';
import { stopActiveAudio } from './lib/audio';
import type {
  CyrillicGroup,
  FluencyResultRecord,
  HvptResultRecord,
  LemmaStatus,
  PaceMode,
  PiDrillItem,
  PiResultRecord,
  RevlogRecord,
  SrsCardRecord,
  StorySentence,
  StoryToken,
  StrandLogRecord,
  StrandType,
  StressMode,
  UserSettings,
} from './types';
import { MetricsView } from './components/MetricsView';
import { ConversationalView } from './components/ConversationalView';
import { Phase0Lab } from './components/Phase0Lab';
import { PiTrainerView } from './components/PiTrainerView';
import { ReaderView } from './components/ReaderView';
import { ReferenceDialog, type DialogTab } from './components/ReferenceDialog';
import { SrsQueueView } from './components/SrsQueueView';
import { TodayDashboard, type AppSection } from './components/TodayDashboard';
import { TutorDrawer } from './components/TutorDrawer';

type TopSection = 'conversational' | 'grammar';

const GRAMMAR_SECTION_META: Array<{ id: AppSection; label: string; title: string }> = [
  { id: 'today', label: 'Resumen (Hoy)', title: 'Resumen (Hoy)' },
  { id: 'phase0', label: 'Fase 0 · Cirílico y HVPT', title: 'Fase 0: Cirílico y HVPT' },
  { id: 'reader', label: 'Lector graduado', title: 'Lector graduado' },
  { id: 'srs', label: 'Cola FSRS', title: 'Cola FSRS' },
  { id: 'pi', label: 'Casos (PI)', title: 'Processing Instruction' },
  { id: 'metrics', label: 'Métricas', title: 'Métricas reales' },
];

export default function App() {
  const [topSection, setTopSection] = useState<TopSection>('conversational');
  const [grammarSection, setGrammarSection] = useState<AppSection>('today');
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [lemmaStates, setLemmaStates] = useState<Record<string, LemmaStatus>>({});
  const [srsCards, setSrsCards] = useState<SrsCardRecord[]>([]);
  const [revlogs, setRevlogs] = useState<RevlogRecord[]>([]);
  const [piResults, setPiResults] = useState<PiResultRecord[]>([]);
  const [hvptResults, setHvptResults] = useState<HvptResultRecord[]>([]);
  const [strandLogs, setStrandLogs] = useState<StrandLogRecord[]>([]);
  const [fluencyResults, setFluencyResults] = useState<FluencyResultRecord[]>([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState<DialogTab>('cases');
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorCtx, setTutorCtx] = useState<TutorContextPayload | null>(null);
  const [tutorDraft, setTutorDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const [phase0SubTab, setPhase0SubTab] = useState<'cyrillic' | 'hvpt'>('cyrillic');
  const [phase0GroupIdx, setPhase0GroupIdx] = useState(0);
  const [phase0DrillIdx, setPhase0DrillIdx] = useState(0);
  const [phase0HvptIdx, setPhase0HvptIdx] = useState(0);

  const reloadAll = useCallback(async () => {
    await ensureSeeded(SRS_SEED_CARDS);
    const [cfg, lemmas, cards, revs, pis, hvpts, strands, fluencies] = await Promise.all([
      db.settings.get('default'),
      db.lemmaStates.toArray(),
      db.srsCards.toArray(),
      db.revlogs.toArray(),
      db.piResults.toArray(),
      db.hvptResults.toArray(),
      db.strandLogs.toArray(),
      db.fluencyResults.toArray(),
    ]);

    const lemmaMap: Record<string, LemmaStatus> = {};
    for (const row of lemmas) {
      lemmaMap[row.lemma] = row.status;
    }

    setSettings(cfg ? { ...DEFAULT_SETTINGS, ...cfg } : DEFAULT_SETTINGS);
    setLemmaStates(lemmaMap);
    setSrsCards(cards);
    setRevlogs(revs);
    setPiResults(pis);
    setHvptResults(hvpts);
    setStrandLogs(strands);
    setFluencyResults(fluencies);
  }, []);

  useEffect(() => {
    void reloadAll().then(() => setReady(true));
  }, [reloadAll]);

  useEffect(() => {
    stopActiveAudio();
    if (topSection === 'conversational') {
      document.title = 'Ruso conversacional · moray';
      return;
    }
    const active = GRAMMAR_SECTION_META.find((m) => m.id === grammarSection);
    document.title = active ? `${active.title} · Gramática · moray` : 'Gramática · moray';
  }, [topSection, grammarSection]);

  const handleSaveSettings = async (patch: Partial<UserSettings>) => {
    const updated = { ...DEFAULT_SETTINGS, ...settings, ...patch, id: 'default' as const };
    await db.settings.put(updated);
    setSettings(updated);
  };

  const handleMarkCyrillicGroupVisited = async (groupId: CyrillicGroup['id']) => {
    const current = settings.visitedCyrillicGroups ?? DEFAULT_SETTINGS.visitedCyrillicGroups ?? ['true_friends'];
    if (current.includes(groupId)) return;
    await handleSaveSettings({ visitedCyrillicGroups: [...current, groupId] });
  };

  const logStrand = async (strand: StrandType, minutes: number, note?: string) => {
    const entry: StrandLogRecord = {
      strand,
      minutes,
      loggedAt: new Date().toISOString(),
      note,
    };
    const id = await db.strandLogs.add(entry);
    setStrandLogs((prev) => [...prev, { ...entry, id }]);
  };

  const handleSetLemmaStatus = async (lemma: string, status: LemmaStatus) => {
    await setLemmaStatus(lemma, status);
    const key = normalizeLemma(lemma);
    setLemmaStates((prev) => ({ ...prev, [key]: status }));
    setAnnouncement(`Palabra marcada como ${status}.`);
  };

  const handleMineSentence = async (
    storyTitle: string,
    sentence: StorySentence,
    focusToken: StoryToken,
  ) => {
    const cardId = `mined-${sentence.id}`;
    const exists = srsCards.some((c) => c.id === cardId);
    if (exists) return;

    const scheduler = await getScheduler(settings.desiredRetention);
    const newCard = buildCardRecordFromSeed(
      scheduler,
      {
        id: cardId,
        template: 'listening_mined',
        category: focusToken.caseTag ? `Caso ${focusToken.caseTag}` : 'Frase minada',
        lemma: focusToken.lemma,
        promptEs: `Escucha y recupera el sentido de "${focusToken.surface}" en contexto (${storyTitle}):`,
        sentenceRu: sentence.textRu,
        answerRu: `${focusToken.surface} → ${focusToken.glossEs}`,
        translationEs: sentence.translationEs,
        explanationEs: `${focusToken.morphLabelEs}. ${focusToken.falseFriendNote ?? ''}`.trim(),
        audioUrl: sentence.audioUrl,
      },
      new Date(),
    );

    await db.srsCards.put(newCard);
    setSrsCards((prev) => [...prev, newCard]);
    setAnnouncement('Frase minada y añadida a la cola FSRS.');
  };

  const handleReviewCard = async (card: SrsCardRecord, grade: Grade) => {
    const scheduler = await getScheduler(settings.desiredRetention);
    const now = new Date();
    const { updatedCard, stateBefore, scheduledDays } = applyCardReview(
      scheduler,
      card,
      grade,
      now,
    );
    const revlog: RevlogRecord = {
      cardId: card.id,
      rating: grade,
      stateBefore,
      reviewedAt: now.toISOString(),
      scheduledDays,
    };

    await db.transaction('rw', [db.srsCards, db.revlogs], async () => {
      await db.srsCards.put(updatedCard);
      await db.revlogs.add(revlog);
    });

    setSrsCards((prev) => prev.map((c) => (c.id === updatedCard.id ? updatedCard : c)));
    setRevlogs((prev) => [...prev, revlog]);
    await logStrand('language_focused', 1, 'Repaso FSRS');
  };

  const handleRecordPi = async (item: PiDrillItem, correct: boolean) => {
    const rec: PiResultRecord = {
      drillId: item.id,
      category: item.category,
      nonPositional: item.nonPositional,
      correct,
      answeredAt: new Date().toISOString(),
    };
    const id = await db.piResults.add(rec);
    setPiResults((prev) => [...prev, { ...rec, id }]);
    await logStrand('language_focused', 1, item.category);
  };

  const handleRecordHvpt = async (trialId: string, contrastId: string, correct: boolean) => {
    const rec: HvptResultRecord = {
      trialId,
      contrastId,
      correct,
      answeredAt: new Date().toISOString(),
    };
    const id = await db.hvptResults.add(rec);
    setHvptResults((prev) => [...prev, { ...rec, id }]);
    await logStrand('language_focused', 1, `HVPT ${contrastId}`);
  };

  const handleRecordFluency = async (
    storyId: string,
    wpm: number,
    comprehensionPct: number,
  ) => {
    const rec: FluencyResultRecord = {
      storyId,
      wpm,
      comprehensionPct,
      counted: comprehensionPct >= 80,
      recordedAt: new Date().toISOString(),
    };
    const id = await db.fluencyResults.add(rec);
    setFluencyResults((prev) => [...prev, { ...rec, id }]);
    await logStrand('fluency', 4, `Lectura ${storyId}`);
  };

  const metricsSummary = useMemo(
    () =>
      computeRealMetrics({
        srsCards,
        revlogs,
        piResults,
        hvptResults,
        strandLogs,
        fluencyResults,
        lemmaStates,
        phase0Completed: settings.phase0Completed,
      }),
    [
      srsCards,
      revlogs,
      piResults,
      hvptResults,
      strandLogs,
      fluencyResults,
      lemmaStates,
      settings.phase0Completed,
    ],
  );

  const dueCount = useMemo(() => {
    const nowMs = Date.now();
    return srsCards.filter((c) => c.state !== 0 && Date.parse(c.dueAt) <= nowMs).length;
  }, [srsCards]);

  const newAvailableCount = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    const introducedToday = revlogs.filter(
      (r) => r.stateBefore === 0 && toLocalDateKey(r.reviewedAt) === todayKey,
    ).length;
    const totalNewCards = srsCards.filter((c) => c.state === 0).length;
    return Math.min(totalNewCards, Math.max(0, settings.dailyNewLimit - introducedToday));
  }, [srsCards, revlogs, settings.dailyNewLimit]);

  const todayMinutes = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    return strandLogs
      .filter((s) => toLocalDateKey(s.loggedAt) === todayKey)
      .reduce((acc, s) => acc + s.minutes, 0);
  }, [strandLogs]);

  const minedSentenceIds = useMemo(
    () =>
      new Set(
        srsCards.filter((c) => c.id.startsWith('mined-')).map((c) => c.id.replace('mined-', '')),
      ),
    [srsCards],
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Saltar al contenido principal
      </a>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-main">
            <div className="brand">
              <span className="brand-name">moray</span>
            </div>

            <nav aria-label="Secciones principales" className="section-switcher">
              <button
                type="button"
                aria-current={topSection === 'conversational' ? 'page' : undefined}
                className="nav-pill"
                onClick={() => setTopSection('conversational')}
              >
                Ruso conversacional
              </button>
              <button
                type="button"
                aria-current={topSection === 'grammar' ? 'page' : undefined}
                className="nav-pill"
                onClick={() => setTopSection('grammar')}
              >
                Gramática
              </button>
            </nav>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-compact btn-utility"
              aria-label="Tabla de casos"
              title="Tabla de casos"
              onClick={() => {
                setDialogTab('cases');
                setDialogOpen(true);
              }}
            >
              Casos
            </button>
            <button
              type="button"
              className="btn btn-compact btn-utility"
              aria-label="Ajustes y respaldo"
              title="Ajustes y respaldo"
              onClick={() => {
                setDialogTab('settings');
                setDialogOpen(true);
              }}
            >
              Ajustes
            </button>
            <button
              type="button"
              className={`btn btn-compact ${tutorOpen ? 'btn-active' : 'btn-primary'}`}
              aria-expanded={tutorOpen}
              aria-label={tutorOpen ? 'Ocultar Tutor MiniMax' : 'Abrir Tutor MiniMax'}
              onClick={() => setTutorOpen((v) => !v)}
            >
              {tutorOpen ? 'Ocultar tutor' : 'Tutor'}
            </button>
          </div>
        </div>
      </header>

      <div className="app-body">
        {topSection === 'grammar' && (
          <nav aria-label="Módulos de gramática" className="subnav-strip rail-scroll">
            {GRAMMAR_SECTION_META.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={grammarSection === item.id ? 'page' : undefined}
                className="nav-pill"
                onClick={() => setGrammarSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        <div className={`workspace-grid ${tutorOpen ? 'with-tutor' : ''}`}>
        <main id="main-content" tabIndex={-1}>
          {!ready ? (
            <div className="surface-card">
              <p className="muted">Cargando base de estudio local...</p>
            </div>
          ) : topSection === 'conversational' ? (
            <ConversationalView
              showPhonetics={settings.showPhonetics ?? true}
              onChangeShowPhonetics={(show) => handleSaveSettings({ showPhonetics: show })}
              onOpenTutorWithContext={(ctx) => {
                setTutorCtx(ctx);
                setTutorOpen(true);
              }}
              onLogStrand={logStrand}
              onAnnounce={setAnnouncement}
            />
          ) : grammarSection === 'today' ? (
            <TodayDashboard
              settings={settings}
              dueCount={dueCount}
              newAvailableCount={newAvailableCount}
              todayMinutes={todayMinutes}
              onChangePace={(pace: PaceMode) => handleSaveSettings({ pace })}
              onNavigate={(target) => {
                setTopSection('grammar');
                setGrammarSection(target);
              }}
              onLogQuickStrand={(strand, minutes, note) => logStrand(strand, minutes, note)}
              onOpenTutorPrompt={(prompt) => {
                setTutorDraft(prompt);
                setTutorOpen(true);
              }}
            />
          ) : grammarSection === 'phase0' ? (
            <Phase0Lab
              phase0Completed={settings.phase0Completed}
              visitedGroupIds={settings.visitedCyrillicGroups ?? DEFAULT_SETTINGS.visitedCyrillicGroups ?? ['true_friends']}
              subTab={phase0SubTab}
              groupIdx={phase0GroupIdx}
              drillIdx={phase0DrillIdx}
              hvptIdx={phase0HvptIdx}
              onChangeSubTab={setPhase0SubTab}
              onChangeGroupIdx={setPhase0GroupIdx}
              onChangeDrillIdx={setPhase0DrillIdx}
              onChangeHvptIdx={setPhase0HvptIdx}
              onMarkGroupVisited={handleMarkCyrillicGroupVisited}
              onCompletePhase0={(completed) => handleSaveSettings({ phase0Completed: completed })}
              onRecordHvpt={handleRecordHvpt}
              onAnnounce={setAnnouncement}
            />
          ) : grammarSection === 'reader' ? (
            <ReaderView
              stressMode={settings.stressMode}
              lemmaStates={lemmaStates}
              minedSentenceIds={minedSentenceIds}
              onChangeStressMode={(stressMode: StressMode) => handleSaveSettings({ stressMode })}
              onSetLemmaStatus={handleSetLemmaStatus}
              onMineSentence={handleMineSentence}
              onRecordFluency={handleRecordFluency}
              onOpenTutorWithContext={(ctx) => {
                setTutorCtx(ctx);
                setTutorOpen(true);
              }}
              onAnnounce={setAnnouncement}
            />
          ) : grammarSection === 'srs' ? (
            <SrsQueueView
              cards={srsCards}
              revlogs={revlogs}
              dailyNewLimit={settings.dailyNewLimit}
              desiredRetention={settings.desiredRetention}
              pace={settings.pace}
              onReviewCard={handleReviewCard}
              onOpenReader={() => {
                setTopSection('grammar');
                setGrammarSection('reader');
              }}
            />
          ) : grammarSection === 'pi' ? (
            <PiTrainerView
              onRecordPi={handleRecordPi}
              onOpenCaseReference={() => {
                setDialogTab('cases');
                setDialogOpen(true);
              }}
              onOpenTutorWithContext={(ctx) => {
                setTutorCtx(ctx);
                setTutorOpen(true);
              }}
              onAnnounce={setAnnouncement}
            />
          ) : (
            <MetricsView summary={metricsSummary} />
          )}
        </main>

        <TutorDrawer
          open={tutorOpen}
          context={tutorCtx}
          draftPrompt={tutorDraft}
          onDraftChange={setTutorDraft}
          onClose={() => setTutorOpen(false)}
          onClearContext={() => setTutorCtx(null)}
          onOutputLogged={(minutes) => logStrand('output', minutes, 'Micro-output con Tutor MiniMax')}
        />
        </div>
      </div>

      <ReferenceDialog
        open={dialogOpen}
        initialTab={dialogTab}
        settings={settings}
        onClose={() => setDialogOpen(false)}
        onSaveSettings={handleSaveSettings}
        onBackupImported={reloadAll}
        onAnnounce={setAnnouncement}
      />
    </div>
  );
}
