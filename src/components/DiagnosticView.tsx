import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Play, Slash } from 'lucide-react';
import type { DiagnosticResult, PillarId, TopicId } from '../types/amc8';
import { BAND_META, PILLARS, TOPICS, getPillarMeta, getTopicMeta } from '../data/curriculum';
import { buildDiagnosticSet } from '../engine/sessionBuilder';
import { MathText } from './MathText';
import { GeometryDiagram } from './GeometryDiagram';
import { playTone } from '../utils/sound';

interface DiagnosticViewProps {
  soundEnabled: boolean;
  onComplete: (result: DiagnosticResult) => void;
  onSkip: () => void;
  onStartTopic: (topicId: TopicId) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function DiagnosticView({
  soundEnabled,
  onComplete,
  onSkip,
  onStartTopic,
}: DiagnosticViewProps) {
  const problems = useMemo(() => buildDiagnosticSet(), []);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(problems.length).fill(null)
  );
  const [eliminatedMap, setEliminatedMap] = useState<Record<number, number[]>>({});
  const [report, setReport] = useState<DiagnosticResult | null>(null);

  const current = problems[index];
  const selected = answers[index];
  const elimList = eliminatedMap[index] ?? [];

  const toggleElim = (cIdx: number) => {
    setEliminatedMap((prev) => {
      const list = prev[index] ?? [];
      const exists = list.includes(cIdx);
      const next = exists ? list.filter((x) => x !== cIdx) : [...list, cIdx];
      return { ...prev, [index]: next };
    });
  };

  const handleSelect = (cIdx: number) => {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[index] = cIdx;
      return copy;
    });
  };

  const handleFinish = () => {
    const pillarScores: Record<PillarId, { correct: number; total: number }> = {
      'number-theory': { correct: 0, total: 0 },
      algebra: { correct: 0, total: 0 },
      counting: { correct: 0, total: 0 },
      geometry: { correct: 0, total: 0 },
    };
    const missedTopics: TopicId[] = [];
    let score = 0;

    problems.forEach((p, idx) => {
      pillarScores[p.pillarId].total += 1;
      if (answers[idx] === p.correctIndex) {
        score += 1;
        pillarScores[p.pillarId].correct += 1;
      } else if (!missedTopics.includes(p.topicId)) {
        missedTopics.push(p.topicId);
      }
    });

    // Ensure at least 3 recommended topics (weakest pillars first)
    const sortedPillars = [...PILLARS].sort(
      (a, b) =>
        pillarScores[a.id].correct / Math.max(1, pillarScores[a.id].total) -
        pillarScores[b.id].correct / Math.max(1, pillarScores[b.id].total)
    );
    const recommended = [...missedTopics];
    for (const pil of sortedPillars) {
      const firstTopic = TOPICS.find((t) => t.pillarId === pil.id)?.id;
      if (firstTopic && !recommended.includes(firstTopic)) {
        recommended.push(firstTopic);
      }
      if (recommended.length >= 4) break;
    }

    const result: DiagnosticResult = {
      completedAt: Date.now(),
      score,
      total: problems.length,
      pillarScores,
      recommendedTopics: recommended.slice(0, 4),
    };
    setReport(result);
    playTone('complete', soundEnabled);
    onComplete(result);
  };

  if (report) {
    return (
      <div className="workspace-wrap">
        <div className="card card-padded">
          <div className="hero-kicker">Diagnostic Complete (+75 XP)</div>
          <h1 style={{ fontSize: 28, marginTop: 6 }}>
            Your AMC 8 Baseline: {report.score} / {report.total}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', marginTop: 6 }}>
            Here is how you scored across the 4 AMC 8 pillars. We’ve prioritized your highest-impact
            topics below.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 12,
              marginTop: 20,
            }}
          >
            {PILLARS.map((pillar) => {
              const st = report.pillarScores[pillar.id];
              const pct = Math.round((st.correct / Math.max(1, st.total)) * 100);
              return (
                <div key={pillar.id} className="metric-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{pillar.shortName}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: pillar.accentColor }}>
                      {st.correct}/{st.total} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track" style={{ margin: '10px 0 0' }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: pillar.accentColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <h3 style={{ fontSize: 17, marginTop: 26, marginBottom: 12 }}>
            Recommended Starting Topics
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {report.recommendedTopics.map((tid) => {
              const tm = getTopicMeta(tid);
              const pm = getPillarMeta(tm.pillarId);
              return (
                <div
                  key={tid}
                  className="metric-box"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{tm.name}</div>
                    <div style={{ fontSize: 12, color: pm.accentColor }}>{pm.shortName}</div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onStartTopic(tid)}
                  >
                    <Play size={13} /> Start
                  </button>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={onSkip}>
              Go to Full Skill Tree
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pillarMeta = getPillarMeta(current.pillarId);
  const bandMeta = BAND_META[current.band];

  return (
    <div className="workspace-wrap">
      <div className="workspace-topbar">
        <button className="btn btn-ghost btn-sm" onClick={onSkip}>
          <ArrowLeft size={16} /> Skip Diagnostic
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <Compass size={17} color="#1d4ed8" />
          12-Question Placement Diagnostic
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)' }}>
          {index + 1} / {problems.length}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${((index + 1) / problems.length) * 100}%` }}
        />
      </div>

      <div className="card problem-card">
        <div className="problem-meta">
          <div className="meta-tags">
            <span
              className="tag"
              style={{ background: pillarMeta.accentBg, color: pillarMeta.accentColor }}
            >
              {pillarMeta.shortName}
            </span>
            <span className="tag">{bandMeta.label}</span>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            No hints in placement — just do your best!
          </span>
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
                  className={`choice-btn ${selected === cIdx ? 'selected' : ''} ${isElim ? 'eliminated' : ''}`}
                  onClick={() => handleSelect(cIdx)}
                >
                  <span className="choice-letter">{LETTERS[cIdx]}</span>
                  <MathText text={choice} />
                </button>
                <button
                  className={`elim-btn ${isElim ? 'active' : ''}`}
                  title="Cross out choice"
                  onClick={() => toggleElim(cIdx)}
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
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            Previous
          </button>

          {index + 1 < problems.length ? (
            <button
              id="diag-next-btn"
              className="btn btn-primary btn-lg"
              onClick={() => setIndex((i) => i + 1)}
            >
              {selected === null ? 'Skip Question' : 'Next'}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              id="diag-finish-btn"
              className="btn btn-accent btn-lg"
              onClick={handleFinish}
            >
              Finish & See Report
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
