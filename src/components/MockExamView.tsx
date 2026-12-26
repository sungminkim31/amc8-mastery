import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  Slash,
  XCircle,
} from 'lucide-react';
import type { DifficultyBand, ExamAttempt, ExamQuestionResult, Problem } from '../types/amc8';
import { BAND_META, PILLARS, getPillarMeta, getTopicMeta } from '../data/curriculum';
import { buildMockExam } from '../engine/sessionBuilder';
import { MathText } from './MathText';
import { GeometryDiagram } from './GeometryDiagram';
import { playTone } from '../utils/sound';

interface MockExamHubProps {
  examHistory: ExamAttempt[];
  onStartExam: (mode: 'full' | 'half') => void;
}

export function MockExamHub({ examHistory, onStartExam }: MockExamHubProps) {
  return (
    <div>
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: 28 }}>Timed AMC 8 Mock Exams</h1>
          <p>
            Simulate real competition conditions with a countdown timer, flag-for-review navigator,
            and post-exam pacing analysis by difficulty band.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <span className="tag" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              Official Format
            </span>
            <h2 style={{ fontSize: 22, marginTop: 10 }}>Full AMC 8 Mock</h2>
            <p style={{ color: 'var(--ink-secondary)', fontSize: 14, marginTop: 6 }}>
              <strong>25 questions · 40 minutes</strong> — 10 Foundation (#1–10), 8 Intermediate
              (#11–18), and 7 Challenge (#19–25) balanced across all 4 pillars.
            </p>
          </div>
          <button
            id="start-full-mock"
            className="btn btn-primary btn-lg"
            onClick={() => onStartExam('full')}
          >
            <Play size={16} /> Start Full Mock (40 min)
          </button>
        </div>

        <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <span className="tag" style={{ background: '#ecfdf5', color: '#059669' }}>
              Quick Sprint
            </span>
            <h2 style={{ fontSize: 22, marginTop: 10 }}>Half Mock Sprint</h2>
            <p style={{ color: 'var(--ink-secondary)', fontSize: 14, marginTop: 6 }}>
              <strong>12 questions · 20 minutes</strong> — Perfect for weeknights. Same difficulty
              ramp (5 Foundation, 4 Intermediate, 3 Challenge) with full analytics.
            </p>
          </div>
          <button
            id="start-half-mock"
            className="btn btn-secondary btn-lg"
            onClick={() => onStartExam('half')}
          >
            <Play size={16} /> Start Half Mock (20 min)
          </button>
        </div>
      </div>

      {examHistory.length > 0 && (
        <section className="card card-padded" style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: 18, marginBottom: 12 }}>Past Mock Exam History</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Format</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Time Used</th>
                </tr>
              </thead>
              <tbody>
                {examHistory.map((ex) => {
                  const pct = Math.round((ex.score / ex.total) * 100);
                  return (
                    <tr key={ex.id}>
                      <td>{new Date(ex.completedAt).toLocaleDateString()}</td>
                      <td>{ex.mode === 'full' ? 'Full (25 Q)' : 'Half (12 Q)'}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        {ex.score} / {ex.total}
                      </td>
                      <td>{pct}%</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {Math.floor(ex.durationSec / 60)}m {ex.durationSec % 60}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

interface MockExamRunnerProps {
  mode: 'full' | 'half';
  soundEnabled: boolean;
  onFinishExam: (attempt: ExamAttempt, missedProblems: Problem[]) => void;
  onExit: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function MockExamRunner({
  mode,
  soundEnabled,
  onFinishExam,
  onExit,
}: MockExamRunnerProps) {
  const problems = useMemo(() => buildMockExam(mode), [mode]);
  const timeLimitSec = mode === 'full' ? 40 * 60 : 20 * 60;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(problems.length).fill(null));
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [eliminatedMap, setEliminatedMap] = useState<Record<number, number[]>>({});
  const [remainingSec, setRemainingSec] = useState(timeLimitSec);
  const [submittedAttempt, setSubmittedAttempt] = useState<ExamAttempt | null>(null);
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);

  const timePerQRef = useRef<number[]>(Array(problems.length).fill(0));
  const lastTickRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);

  const finalizeExam = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const now = Date.now();
    const delta = Math.round((now - lastTickRef.current) / 1000);
    timePerQRef.current[index] += Math.max(0, delta);

    let score = 0;
    const missed: Problem[] = [];
    const results: ExamQuestionResult[] = problems.map((p, i) => {
      const sel = answers[i];
      const ok = sel === p.correctIndex;
      if (ok) score += 1;
      else missed.push(p);
      return {
        problemId: p.id,
        topicId: p.topicId,
        pillarId: p.pillarId,
        band: p.band,
        selectedIndex: sel,
        correctIndex: p.correctIndex,
        timeSpentSec: timePerQRef.current[i],
        flagged: flagged.has(i),
      };
    });

    const attempt: ExamAttempt = {
      id: `exam-${Date.now()}`,
      mode,
      completedAt: Date.now(),
      score,
      total: problems.length,
      durationSec: Math.max(1, timeLimitSec - remainingSec),
      timeLimitSec,
      results,
    };

    setSubmittedAttempt(attempt);
    playTone('complete', soundEnabled);
    onFinishExam(attempt, missed);
  };

  useEffect(() => {
    if (submittedAttempt) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [submittedAttempt]);

  useEffect(() => {
    if (remainingSec === 0 && !submittedAttempt) {
      finalizeExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec]);

  const jumpTo = (nextIndex: number) => {
    const now = Date.now();
    const delta = Math.round((now - lastTickRef.current) / 1000);
    timePerQRef.current[index] += Math.max(0, delta);
    lastTickRef.current = now;
    setIndex(nextIndex);
  };

  if (submittedAttempt) {
    const pct = Math.round((submittedAttempt.score / submittedAttempt.total) * 100);
    const tier =
      pct >= 80
        ? 'Distinguished Honor Roll Pace (Top ~1%)'
        : pct >= 60
          ? 'Honor Roll Pace (Top ~5%)'
          : 'Building Competition Speed';

    const bands: DifficultyBand[] = [1, 2, 3];

    return (
      <div className="workspace-wrap" style={{ maxWidth: 940 }}>
        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div className="hero-kicker">
                {mode === 'full' ? 'Full AMC 8 Mock Results' : 'Half Mock Results'}
              </div>
              <h1 style={{ fontSize: 32, marginTop: 4 }}>
                {submittedAttempt.score} / {submittedAttempt.total} ({pct}%)
              </h1>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6, color: 'var(--brand-primary)', fontWeight: 700, fontSize: 14 }}>
                <Award size={16} /> {tier}
              </div>
            </div>
            <button id="mock-results-exit" className="btn btn-primary" onClick={onExit}>
              Back to Mock Exams
            </button>
          </div>

          {/* Breakdown by Difficulty Band */}
          <h3 style={{ fontSize: 17, marginTop: 24, marginBottom: 10 }}>
            Accuracy & Pacing by Difficulty Band
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {bands.map((b) => {
              const items = submittedAttempt.results.filter((r) => r.band === b);
              const ok = items.filter((r) => r.selectedIndex === r.correctIndex).length;
              const avgSec = Math.round(
                items.reduce((s, r) => s + r.timeSpentSec, 0) / Math.max(1, items.length)
              );
              return (
                <div key={b} className="metric-box">
                  <div className="metric-label">
                    {BAND_META[b].label} ({BAND_META[b].range})
                  </div>
                  <div className="metric-value">
                    {ok} / {items.length}
                  </div>
                  <div className="metric-note">Avg {avgSec}s / question</div>
                </div>
              );
            })}
          </div>

          {/* Pillar Breakdown */}
          <h3 style={{ fontSize: 17, marginTop: 22, marginBottom: 10 }}>Breakdown by Pillar</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {PILLARS.map((pil) => {
              const items = submittedAttempt.results.filter((r) => r.pillarId === pil.id);
              const ok = items.filter((r) => r.selectedIndex === r.correctIndex).length;
              return (
                <div key={pil.id} className="metric-box">
                  <div style={{ fontSize: 12, fontWeight: 700, color: pil.accentColor }}>
                    {pil.shortName}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                    {ok}/{items.length}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Question-by-Question Review */}
          <h3 style={{ fontSize: 17, marginTop: 26, marginBottom: 10 }}>
            Question-by-Question Solution Review
          </h3>
          <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 0 }}>
            Click any question number to inspect the worked solution. Missed problems were
            automatically saved to your Mistake Notebook.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 18 }}>
            {submittedAttempt.results.map((r, i) => {
              const ok = r.selectedIndex === r.correctIndex;
              return (
                <button
                  key={r.problemId}
                  className="exam-q-btn"
                  style={{
                    width: 40,
                    background: ok ? 'var(--success-bg)' : 'var(--danger-bg)',
                    borderColor: ok ? 'var(--success)' : 'var(--danger)',
                    color: ok ? 'var(--success)' : 'var(--danger)',
                    outline: reviewIdx === i ? '2px solid var(--ink-primary)' : 'none',
                  }}
                  onClick={() => setReviewIdx(i)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {reviewIdx !== null && (() => {
            const prob = problems[reviewIdx];
            const res = submittedAttempt.results[reviewIdx];
            const ok = res.selectedIndex === res.correctIndex;
            return (
              <div className="solution-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong>
                    Question #{reviewIdx + 1} · {getTopicMeta(prob.topicId).name}
                  </strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: ok ? 'var(--success)' : 'var(--danger)' }}>
                    {ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    Your answer:{' '}
                    {res.selectedIndex === null ? 'Blank' : LETTERS[res.selectedIndex]} · Correct:{' '}
                    {LETTERS[res.correctIndex]}
                  </span>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <MathText text={prob.prompt} />
                </div>
                {prob.diagram && (
                  <div className="diagram-frame">
                    <GeometryDiagram spec={prob.diagram} />
                  </div>
                )}
                <div style={{ fontSize: 14.5 }}>
                  <strong>Solution: </strong>
                  <MathText text={prob.solution} />
                </div>
                <div className="amc-tip">
                  <strong>AMC 8 Tip: </strong>
                  <MathText text={prob.amcTip} />
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    );
  }

  const current = problems[index];
  const pillarMeta = getPillarMeta(current.pillarId);
  const bandMeta = BAND_META[current.band];
  const elimList = eliminatedMap[index] ?? [];
  const answeredCount = answers.filter((a) => a !== null).length;

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;

  return (
    <div className="exam-layout">
      <div className="card problem-card">
        <div className="problem-meta">
          <div className="meta-tags">
            <span className="tag" style={{ background: pillarMeta.accentBg, color: pillarMeta.accentColor }}>
              Question #{index + 1}
            </span>
            <span className="tag">{bandMeta.label}</span>
          </div>
          <button
            className={`btn btn-sm ${flagged.has(index) ? 'btn-accent' : 'btn-secondary'}`}
            onClick={() =>
              setFlagged((prev) => {
                const next = new Set(prev);
                if (next.has(index)) next.delete(index);
                else next.add(index);
                return next;
              })
            }
          >
            <Flag size={14} />
            {flagged.has(index) ? 'Flagged' : 'Flag for Review'}
          </button>
        </div>

        <div className="problem-prompt">
          <MathText text={current.prompt} />
        </div>

        {current.diagram && (
          <div className="diagram-frame">
            <GeometryDiagram spec={current.diagram} />
          </div>
        )}

        <div className="choices-list">
          {current.choices.map((choice, cIdx) => {
            const isElim = elimList.includes(cIdx);
            return (
              <div key={cIdx} className="choice-row">
                <button
                  className={`choice-btn ${answers[index] === cIdx ? 'selected' : ''} ${isElim ? 'eliminated' : ''}`}
                  onClick={() => {
                    setAnswers((prev) => {
                      const copy = [...prev];
                      copy[index] = copy[index] === cIdx ? null : cIdx;
                      return copy;
                    });
                  }}
                >
                  <span className="choice-letter">{LETTERS[cIdx]}</span>
                  <MathText text={choice} />
                </button>
                <button
                  className={`elim-btn ${isElim ? 'active' : ''}`}
                  title="Cross out choice"
                  onClick={() =>
                    setEliminatedMap((prev) => {
                      const list = prev[index] ?? [];
                      const next = list.includes(cIdx)
                        ? list.filter((x) => x !== cIdx)
                        : [...list, cIdx];
                      return { ...prev, [index]: next };
                    })
                  }
                >
                  <Slash size={15} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="workspace-actions">
          <button
            className="btn btn-secondary"
            disabled={index === 0}
            onClick={() => jumpTo(index - 1)}
          >
            <ArrowLeft size={15} /> Previous
          </button>
          {index + 1 < problems.length ? (
            <button className="btn btn-primary" onClick={() => jumpTo(index + 1)}>
              Next <ArrowRight size={15} />
            </button>
          ) : (
            <button id="mock-submit-exam" className="btn btn-accent" onClick={finalizeExam}>
              Submit Exam ({answeredCount}/{problems.length})
            </button>
          )}
        </div>
      </div>

      {/* Right Navigator */}
      <aside className="card exam-nav-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
            Time Left
          </span>
          <span className={`timer-pill ${remainingSec < 300 ? 'urgent' : ''}`}>
            <Clock size={14} />
            {mins}:{String(secs).padStart(2, '0')}
          </span>
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 10 }}>
          Answered: <strong>{answeredCount}</strong> / {problems.length} · Flagged:{' '}
          <strong>{flagged.size}</strong>
        </div>

        <div className="exam-grid">
          {problems.map((p, i) => (
            <button
              key={p.id}
              className={`exam-q-btn ${i === index ? 'current' : ''} ${answers[i] !== null ? 'answered' : ''} ${flagged.has(i) ? 'flagged' : ''}`}
              onClick={() => jumpTo(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <button
          id="mock-sidebar-submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={finalizeExam}
        >
          Finish & Grade Exam
        </button>
        <button
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', marginTop: 6 }}
          onClick={onExit}
        >
          Abandon Exam
        </button>
      </aside>
    </div>
  );
}
