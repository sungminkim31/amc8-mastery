import { useState } from 'react';
import { Lock, Pin, ShieldCheck, Trash2 } from 'lucide-react';
import type { TopicId, UserProgress } from '../types/amc8';
import { PILLARS, TOPICS, getPillarMeta } from '../data/curriculum';
import { computeTopicMasteryPct } from '../state/useProgress';

interface ParentDashboardViewProps {
  progress: UserProgress;
  onUpdatePin: (pin: string) => void;
  onUpdateStudentName: (name: string) => void;
  onToggleAssignTopic: (topicId: TopicId) => void;
  onResetProgress: () => void;
}

function heatBg(pct: number): string {
  if (pct >= 80) return '#dcfce7';
  if (pct >= 50) return '#fef9c3';
  if (pct > 0) return '#fee2e2';
  return '#f8fafc';
}

export function ParentDashboardView({
  progress,
  onUpdatePin,
  onUpdateStudentName,
  onToggleAssignTopic,
  onResetProgress,
}: ParentDashboardViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [nameInput, setNameInput] = useState(progress.studentName);
  const [pinSavedMsg, setPinSavedMsg] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === progress.parentPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="workspace-wrap" style={{ maxWidth: 440, marginTop: 24 }}>
        <div className="card card-padded" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'var(--bg-subtle)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: 22 }}>Parent Dashboard</h1>
          <p style={{ fontSize: 14, color: 'var(--ink-secondary)', marginTop: 6 }}>
            Enter your 4-digit Parent PIN to view mastery heatmaps, time spent, and assign focus
            topics.
          </p>
          <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Default PIN is <code>1234</code> (you can change it once unlocked).
          </p>

          <form onSubmit={handleUnlock} style={{ marginTop: 18 }}>
            <input
              id="parent-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              className="text-input"
              style={{ textAlign: 'center', fontSize: 20, letterSpacing: '0.25em' }}
              placeholder="••••"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
            />
            {pinError && (
              <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 8 }}>
                Incorrect PIN. Try again.
              </div>
            )}
            <button
              id="parent-unlock-btn"
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 14 }}
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalMin = Math.round(progress.totalTimeSec / 60);
  const accuracy =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : 0;
  const activeMistakes = Object.values(progress.mistakes).filter((m) => !m.mastered).length;

  const weakestTopics = [...TOPICS]
    .sort(
      (a, b) =>
        computeTopicMasteryPct(progress.topics[a.id]) -
        computeTopicMasteryPct(progress.topics[b.id])
    )
    .slice(0, 4);

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="hero-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} /> Parent View Unlocked
          </div>
          <h1 style={{ fontSize: 28, marginTop: 4 }}>{progress.studentName}’s AMC 8 Progress</h1>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setUnlocked(false)}>
          <Lock size={14} /> Lock View
        </button>
      </div>

      <section className="metrics-strip">
        <div className="metric-box">
          <div className="metric-label">Practice Time</div>
          <div className="metric-value">{totalMin} min</div>
          <div className="metric-note">{progress.streakDays}-day active streak</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Total Solved</div>
          <div className="metric-value">{progress.totalSolved}</div>
          <div className="metric-note">{accuracy}% overall accuracy</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Unmastered Mistakes</div>
          <div className="metric-value">{activeMistakes}</div>
          <div className="metric-note">Queued for spaced review</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Mock Exams Taken</div>
          <div className="metric-value">{progress.examHistory.length}</div>
          <div className="metric-note">
            {progress.examHistory[0]
              ? `Latest: ${progress.examHistory[0].score}/${progress.examHistory[0].total}`
              : 'None yet'}
          </div>
        </div>
      </section>

      {/* Mastery Heatmap */}
      <section className="card card-padded" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 19, marginBottom: 6 }}>16-Topic Mastery Heatmap</h2>
        <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 0, marginBottom: 16 }}>
          Click <strong>Pin Focus</strong> on any topic to highlight it at the top of your kid’s
          Home screen.
        </p>

        {PILLARS.map((pillar) => {
          const items = TOPICS.filter((t) => t.pillarId === pillar.id);
          return (
            <div key={pillar.id} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: pillar.accentColor, marginBottom: 8 }}>
                {pillar.name}
              </div>
              <div className="heatmap-grid">
                {items.map((t) => {
                  const tm = progress.topics[t.id];
                  const pct = computeTopicMasteryPct(tm);
                  const pinned = progress.assignedTopics.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className="heat-cell"
                      style={{ background: heatBg(pct) }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: 13 }}>{t.name}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13 }}>
                          {pct}%
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {tm.correct}/{tm.attempted} solved · Band {tm.currentBand}
                      </div>
                      <button
                        className={`btn btn-sm ${pinned ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ marginTop: 4 }}
                        onClick={() => onToggleAssignTopic(t.id)}
                      >
                        <Pin size={12} /> {pinned ? 'Focus Pinned' : 'Pin Focus'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Priority Weak Areas */}
      <section className="card card-padded" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 19, marginBottom: 10 }}>Suggested Focus Areas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          {weakestTopics.map((t) => {
            const pm = getPillarMeta(t.pillarId);
            const pct = computeTopicMasteryPct(progress.topics[t.id]);
            return (
              <div key={t.id} className="metric-box">
                <div style={{ fontSize: 12, fontWeight: 700, color: pm.accentColor }}>{pm.shortName}</div>
                <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>{t.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 4 }}>
                  Current mastery: {pct}%
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Settings: Name, PIN, Reset */}
      <section className="card card-padded">
        <h2 style={{ fontSize: 19, marginBottom: 14 }}>Profile & Parent Settings</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Student Display Name
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="text-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onUpdateStudentName(nameInput)}
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Change Parent PIN (4–6 digits)
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                className="text-input"
                placeholder="New PIN"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
              />
              <button
                className="btn btn-secondary btn-sm"
                disabled={newPin.trim().length < 4}
                onClick={() => {
                  onUpdatePin(newPin.trim());
                  setNewPin('');
                  setPinSavedMsg(true);
                  setTimeout(() => setPinSavedMsg(false), 2000);
                }}
              >
                Update
              </button>
            </div>
            {pinSavedMsg && (
              <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
                PIN updated!
              </span>
            )}
          </div>
        </div>

        <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
            Want to start completely fresh on this device?
          </span>
          <button
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--danger)' }}
            onClick={() => {
              if (window.confirm('Reset all local AMC 8 progress on this browser?')) {
                onResetProgress();
              }
            }}
          >
            <Trash2 size={14} /> Reset Local Progress
          </button>
        </div>
      </section>
    </div>
  );
}
