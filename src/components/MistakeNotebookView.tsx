import { useState } from 'react';
import { CheckCircle2, Play, ShieldAlert } from 'lucide-react';
import type { MistakeEntry, PillarId } from '../types/amc8';
import { BAND_META, PILLARS, getPillarMeta, getTopicMeta } from '../data/curriculum';
import { MathText } from './MathText';

interface MistakeNotebookViewProps {
  mistakes: Record<string, MistakeEntry>;
  onStartReview: () => void;
}

export function MistakeNotebookView({
  mistakes,
  onStartReview,
}: MistakeNotebookViewProps) {
  const [filterPillar, setFilterPillar] = useState<PillarId | 'all'>('all');
  const [showMastered, setShowMastered] = useState(false);

  const allEntries = Object.values(mistakes).sort((a, b) => b.addedAt - a.addedAt);
  const activeEntries = allEntries.filter((m) => !m.mastered);
  const masteredEntries = allEntries.filter((m) => m.mastered);

  const displayed = (showMastered ? masteredEntries : activeEntries).filter(
    (m) => filterPillar === 'all' || m.problem.pillarId === filterPillar
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: 28 }}>Mistake Notebook</h1>
          <p>
            Every missed problem is saved automatically. Solve a saved problem correctly{' '}
            <strong>2 times</strong> across spaced reviews to mark it mastered.
          </p>
        </div>
        {activeEntries.length > 0 && (
          <button
            id="mistakes-start-review"
            className="btn btn-primary btn-lg"
            onClick={onStartReview}
          >
            <Play size={16} /> Review Queue ({activeEntries.length})
          </button>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${filterPillar === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterPillar('all')}
          >
            All Pillars
          </button>
          {PILLARS.map((p) => (
            <button
              key={p.id}
              className={`btn btn-sm ${filterPillar === p.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterPillar(p.id)}
            >
              {p.shortName}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`btn btn-sm ${!showMastered ? 'btn-accent' : 'btn-secondary'}`}
            onClick={() => setShowMastered(false)}
          >
            Needs Review ({activeEntries.length})
          </button>
          <button
            className={`btn btn-sm ${showMastered ? 'btn-accent' : 'btn-secondary'}`}
            onClick={() => setShowMastered(true)}
          >
            Mastered ({masteredEntries.length})
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '44px 24px' }}>
          {showMastered ? (
            <>
              <CheckCircle2 size={32} color="#059669" />
              <h3 style={{ marginTop: 10 }}>No mastered mistakes yet</h3>
              <p style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>
                Solve missed problems twice in the Review Queue to graduate them here.
              </p>
            </>
          ) : (
            <>
              <ShieldAlert size={32} color="#64748b" />
              <h3 style={{ marginTop: 10 }}>Mistake Notebook is clear!</h3>
              <p style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>
                Whenever you miss a problem in drills, Daily 5, or Mock Exams, it will show up here
                for spaced review.
              </p>
            </>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {displayed.map((entry) => {
            const tm = getTopicMeta(entry.problem.topicId);
            const pm = getPillarMeta(entry.problem.pillarId);
            return (
              <div key={entry.problem.id} className="card card-padded">
                <div className="problem-meta" style={{ marginBottom: 10 }}>
                  <div className="meta-tags">
                    <span className="tag" style={{ background: pm.accentBg, color: pm.accentColor }}>
                      {tm.name}
                    </span>
                    <span className="tag">{BAND_META[entry.problem.band].label}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {entry.mastered
                      ? 'Mastered ✓'
                      : `Review progress: ${entry.consecutiveCorrect}/2 correct`}
                  </span>
                </div>
                <div style={{ fontSize: 15 }}>
                  <MathText text={entry.problem.prompt} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
