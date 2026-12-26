import { useEffect, useMemo, useState } from 'react';
import type { AppView } from './types/amc8';
import { BAND_META, getTopicMeta } from './data/curriculum';
import { buildDailyChallenge, buildTopicDrill } from './engine/sessionBuilder';
import { getTodayKey, useProgress } from './state/useProgress';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
import { PracticeView } from './components/PracticeView';
import { DiagnosticView } from './components/DiagnosticView';
import { MockExamHub, MockExamRunner } from './components/MockExamView';
import { MistakeNotebookView } from './components/MistakeNotebookView';
import { ParentDashboardView } from './components/ParentDashboardView';
import { SyncModal } from './components/SyncModal';

export default function App() {
  const {
    progress,
    recordAnswer,
    completeLesson,
    completeDailyChallenge,
    saveDiagnostic,
    skipDiagnostic,
    recordExamAttempt,
    toggleSound,
    updateParentPin,
    updateStudentName,
    toggleAssignedTopic,
    importProgress,
    resetProgress,
  } = useProgress();

  const [view, setView] = useState<AppView>({ kind: 'home' });
  const [syncOpen, setSyncOpen] = useState(false);
  const [sessionNonce, setSessionNonce] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  const activeMistakeProblems = useMemo(
    () =>
      Object.values(progress.mistakes)
        .filter((m) => !m.mastered)
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
        .map((m) => m.problem),
    [progress.mistakes]
  );

  const drillProblems = useMemo(() => {
    if (view.kind !== 'drill') return [];
    const band = view.band ?? progress.topics[view.topicId].currentBand;
    return buildTopicDrill(view.topicId, band, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, sessionNonce]);

  const dailyProblems = useMemo(() => {
    if (view.kind !== 'daily') return [];
    return buildDailyChallenge(getTodayKey());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, sessionNonce]);

  return (
    <div className="app-shell">
      <Navbar
        view={view}
        progress={progress}
        dueMistakesCount={activeMistakeProblems.length}
        onNavigate={(next) => {
          setView(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleSound={toggleSound}
        onOpenSync={() => setSyncOpen(true)}
      />

      <main className="main-container">
        {view.kind === 'home' && (
          <HomeView
            progress={progress}
            dueMistakesCount={activeMistakeProblems.length}
            onNavigate={(next) => {
              setView(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSkipDiagnostic={skipDiagnostic}
          />
        )}

        {view.kind === 'diagnostic' && (
          <DiagnosticView
            soundEnabled={progress.soundEnabled}
            onComplete={saveDiagnostic}
            onSkip={() => {
              skipDiagnostic();
              setView({ kind: 'home' });
            }}
            onStartTopic={(topicId) => setView({ kind: 'lesson', topicId })}
          />
        )}

        {view.kind === 'lesson' && (
          <LessonView
            topicId={view.topicId}
            soundEnabled={progress.soundEnabled}
            onCompleteLesson={completeLesson}
            onStartDrill={(topicId) => setView({ kind: 'drill', topicId })}
            onBack={() => setView({ kind: 'home' })}
          />
        )}

        {view.kind === 'drill' && (
          <PracticeView
            key={`drill-${view.topicId}-${sessionNonce}`}
            title={getTopicMeta(view.topicId).name}
            subtitle={`Adaptive Drill · Starting at ${BAND_META[view.band ?? progress.topics[view.topicId].currentBand].label}`}
            problems={drillProblems}
            soundEnabled={progress.soundEnabled}
            onRecordAnswer={recordAnswer}
            onExit={() => setView({ kind: 'home' })}
            onReplay={() => setSessionNonce((n) => n + 1)}
          />
        )}

        {view.kind === 'daily' && (
          <PracticeView
            key={`daily-${sessionNonce}`}
            title="Daily 5 Challenge"
            subtitle={`Today's set (${getTodayKey()}) · +50 Bonus XP`}
            problems={dailyProblems}
            soundEnabled={progress.soundEnabled}
            onRecordAnswer={recordAnswer}
            onSessionComplete={() => completeDailyChallenge()}
            onExit={() => setView({ kind: 'home' })}
            onReplay={() => setSessionNonce((n) => n + 1)}
          />
        )}

        {view.kind === 'mock-hub' && (
          <MockExamHub
            examHistory={progress.examHistory}
            onStartExam={(mode) => setView({ kind: 'mock-run', mode })}
          />
        )}

        {view.kind === 'mock-run' && (
          <MockExamRunner
            key={`mock-${view.mode}-${sessionNonce}`}
            mode={view.mode}
            soundEnabled={progress.soundEnabled}
            onFinishExam={recordExamAttempt}
            onExit={() => setView({ kind: 'mock-hub' })}
          />
        )}

        {view.kind === 'mistakes' && (
          <MistakeNotebookView
            mistakes={progress.mistakes}
            onStartReview={() => setView({ kind: 'mistake-review' })}
          />
        )}

        {view.kind === 'mistake-review' && (
          <PracticeView
            key={`mistake-rev-${sessionNonce}`}
            title="Mistake Notebook Review"
            subtitle="Solve each problem twice across reviews to master it"
            problems={activeMistakeProblems.slice(0, 8)}
            soundEnabled={progress.soundEnabled}
            onRecordAnswer={recordAnswer}
            onExit={() => setView({ kind: 'mistakes' })}
          />
        )}

        {view.kind === 'parent' && (
          <ParentDashboardView
            progress={progress}
            onUpdatePin={updateParentPin}
            onUpdateStudentName={updateStudentName}
            onToggleAssignTopic={toggleAssignedTopic}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      {syncOpen && (
        <SyncModal
          progress={progress}
          onImport={importProgress}
          onClose={() => setSyncOpen(false)}
        />
      )}
    </div>
  );
}
