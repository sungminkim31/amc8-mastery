import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Slash,
  XCircle,
} from 'lucide-react';
import type { Problem } from '../types/amc8';
import { BAND_META, getPillarMeta, getTopicMeta } from '../data/curriculum';
import { MathText } from './MathText';
import { GeometryDiagram } from './GeometryDiagram';
import { playTone } from '../utils/sound';

interface PracticeViewProps {
  title: string;
  subtitle: string;
  problems: Problem[];
  soundEnabled: boolean;
  onRecordAnswer: (
    problem: Problem,
    isCorrect: boolean,
    timeSec: number,
    usedHintsCount: number
  ) => void;
  onSessionComplete?: (correctCount: number, totalCount: number) => void;
  onExit: () => void;
  onReplay?: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function PracticeView({
  title,
  subtitle,
  problems,
  soundEnabled,
  onRecordAnswer,
  onSessionComplete,
  onExit,
  onReplay,
}: PracticeViewProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [hintsShown, setHintsShown] = useState(0); // 0, 1, or 2
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [results, setResults] = useState<{ correct: boolean; timeSec: number }[]>([]);
  const [done, setDone] = useState(false);

  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    if (submitted || done) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [submitted, done, index]);

  if (problems.length === 0) {
    return (
      <div className="workspace-wrap card card-padded" style={{ textAlign: 'center' }}>
        <h2>No problems in this queue</h2>
        <p style={{ color: 'var(--ink-secondary)' }}>Everything here is caught up!</p>
        <button className="btn btn-primary" onClick={onExit}>
          Back
        </button>
      </div>
    );
  }

  const problem = problems[index];
  const topicMeta = getTopicMeta(problem.topicId);
  const pillarMeta = getPillarMeta(problem.pillarId);
  const bandMeta = BAND_META[problem.band];

  const toggleEliminate = (choiceIdx: number) => {
    if (submitted) return;
    setEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(choiceIdx)) {
        next.delete(choiceIdx);
      } else {
        next.add(choiceIdx);
        if (selected === choiceIdx) setSelected(null);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    if (selected === null || submitted) return;
    const spent = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
    const isCorrect = selected === problem.correctIndex;
    setSubmitted(true);
    playTone(isCorrect ? 'correct' : 'wrong', soundEnabled);
    onRecordAnswer(problem, isCorrect, spent, hintsShown);
    setResults((prev) => [...prev, { correct: isCorrect, timeSec: spent }]);
  };

  const handleNext = () => {
    if (index + 1 >= problems.length) {
      const correctCount = results.filter((r) => r.correct).length;
      setDone(true);
      playTone('complete', soundEnabled);
      onSessionComplete?.(correctCount, problems.length);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setEliminated(new Set());
    setHintsShown(0);
    setSubmitted(false);
    setElapsedSec(0);
    startRef.current = Date.now();
  };

  if (done) {
    const correctCount = results.filter((r) => r.correct).length;
    const totalSec = results.reduce((s, r) => s + r.timeSec, 0);
    const avgSec = Math.round(totalSec / Math.max(1, results.length));
    const pct = Math.round((correctCount / problems.length) * 100);

    return (
      <div className="workspace-wrap">
        <div className="card card-padded" style={{ textAlign: 'center', padding: '36px 28px' }}>
          <div className="hero-kicker">Session Complete</div>
          <h1 style={{ fontSize: 30, marginTop: 6 }}>{title}</h1>
          <p style={{ color: 'var(--ink-secondary)', marginTop: 6 }}>
            {pct >= 80
              ? 'Outstanding precision — your AMC 8 instincts are getting sharp!'
              : pct >= 50
                ? 'Solid progress! Any missed problems were added to your Mistake Notebook.'
                : 'Great practice reps! Missed problems are now queued in your Mistake Notebook for spaced review.'}
          </p>

          <div
            className="metrics-strip"
            style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 24, marginBottom: 24 }}
          >
            <div className="metric-box">
              <div className="metric-label">Score</div>
              <div className="metric-value">
                {correctCount} / {problems.length}
              </div>
              <div className="metric-note">{pct}% accuracy</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Avg Pace</div>
              <div className="metric-value">{avgSec}s</div>
              <div className="metric-note">per problem</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Total Time</div>
              <div className="metric-value">
                {Math.floor(totalSec / 60)}m {totalSec % 60}s
              </div>
              <div className="metric-note">focused practice</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            {onReplay && (
              <button className="btn btn-secondary btn-lg" onClick={onReplay}>
                <RotateCcw size={16} /> Practice Fresh Set
              </button>
            )}
            <button id="practice-summary-done" className="btn btn-primary btn-lg" onClick={onExit}>
              Back to Skill Tree
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCorrect = submitted && selected === problem.correctIndex;
  const paceColor = elapsedSec > bandMeta.targetSec ? 'urgent' : '';

  return (
    <div className="workspace-wrap">
      <div className="workspace-topbar">
        <button id="practice-exit-btn" className="btn btn-ghost btn-sm" onClick={onExit}>
          <ArrowLeft size={16} /> Exit
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>
            {title}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{subtitle}</div>
        </div>
        <span className={`timer-pill ${paceColor}`} title={`Target pace: ~${bandMeta.targetSec}s`}>
          <Clock size={14} />
          {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${((index + (submitted ? 1 : 0)) / problems.length) * 100}%` }}
        />
      </div>

      <div className="card problem-card">
        <div className="problem-meta">
          <div className="meta-tags">
            <span
              className="tag"
              style={{ background: pillarMeta.accentBg, color: pillarMeta.accentColor }}
            >
              {topicMeta.name}
            </span>
            <span className="tag">
              {bandMeta.label} ({bandMeta.range})
            </span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)' }}>
            Problem {index + 1} of {problems.length}
          </span>
        </div>

        <div className="problem-prompt">
          <MathText text={problem.prompt} />
        </div>

        {problem.diagram && (
          <div className="diagram-frame">
            <GeometryDiagram spec={problem.diagram} />
          </div>
        )}

        <div className="choices-list">
          {problem.choices.map((choice, cIdx) => {
            const isElim = eliminated.has(cIdx);
            let cls = 'choice-btn';
            if (submitted) {
              if (cIdx === problem.correctIndex) cls += ' correct';
              else if (cIdx === selected) cls += ' wrong';
            } else {
              if (cIdx === selected) cls += ' selected';
              if (isElim) cls += ' eliminated';
            }

            return (
              <div key={cIdx} className="choice-row">
                <button
                  id={`choice-${LETTERS[cIdx]}`}
                  className={cls}
                  disabled={submitted}
                  onClick={() => {
                    if (isElim) toggleEliminate(cIdx);
                    setSelected(cIdx);
                  }}
                >
                  <span className="choice-letter">{LETTERS[cIdx]}</span>
                  <span>
                    <MathText text={choice} />
                  </span>
                </button>
                {!submitted && (
                  <button
                    className={`elim-btn ${isElim ? 'active' : ''}`}
                    title={isElim ? 'Restore choice' : 'Cross out choice'}
                    aria-label={`Cross out choice ${LETTERS[cIdx]}`}
                    onClick={() => toggleEliminate(cIdx)}
                  >
                    <Slash size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Progressive Hints */}
        {hintsShown > 0 && (
          <div className="hint-stack">
            <div className="hint-box">
              <div className="hint-title">Hint 1 · Nudge</div>
              <MathText text={problem.hints[0]} />
            </div>
            {hintsShown > 1 && (
              <div className="hint-box">
                <div className="hint-title">Hint 2 · Key Strategy</div>
                <MathText text={problem.hints[1]} />
              </div>
            )}
          </div>
        )}

        {/* Worked Solution after Submit */}
        {submitted && (
          <div className={`solution-box ${isCorrect ? 'correct-banner' : 'wrong-banner'}`}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 700,
                fontSize: 15,
                marginBottom: 8,
                color: isCorrect ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {isCorrect
                ? `Correct! (+${Math.max(5, bandMeta.xp - hintsShown * 5)} XP)`
                : `Not quite — the correct answer is (${LETTERS[problem.correctIndex]}). Added to Mistake Notebook.`}
            </div>
            <div style={{ fontSize: 14.5 }}>
              <strong>Worked Solution: </strong>
              <MathText text={problem.solution} />
            </div>
            <div className="amc-tip">
              <strong>AMC 8 Tip: </strong>
              <MathText text={problem.amcTip} />
            </div>
          </div>
        )}

        <div className="workspace-actions">
          <div>
            {!submitted && hintsShown < 2 && (
              <button
                id="practice-hint-btn"
                className="btn btn-secondary btn-sm"
                onClick={() => setHintsShown((h) => Math.min(2, h + 1))}
              >
                <Lightbulb size={15} />
                {hintsShown === 0 ? 'Show Hint 1 (Nudge)' : 'Show Hint 2 (Strategy)'}
              </button>
            )}
          </div>

          {!submitted ? (
            <button
              id="practice-submit-btn"
              className="btn btn-primary btn-lg"
              disabled={selected === null}
              onClick={handleSubmit}
            >
              Submit Answer
            </button>
          ) : (
            <button
              id="practice-next-btn"
              className="btn btn-accent btn-lg"
              onClick={handleNext}
            >
              {index + 1 >= problems.length ? 'View Summary' : 'Next Problem'}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
