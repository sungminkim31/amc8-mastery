import { ArrowRight, BookOpen, CheckCircle2, Compass, Play, Sparkles } from 'lucide-react';
import type { AppView, TopicId, UserProgress } from '../types/amc8';
import { BADGES, BAND_META, PILLARS, TOPICS, getTopicMeta } from '../data/curriculum';
import { computeTopicMasteryPct, getTodayKey } from '../state/useProgress';

interface HomeViewProps {
  progress: UserProgress;
  dueMistakesCount: number;
  onNavigate: (view: AppView) => void;
  onSkipDiagnostic: () => void;
}

function MasteryRing({ pct, color }: { pct: number; color: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="ring-wrap" title={`${pct}% mastery`}>
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="ring-label">{pct}%</span>
    </div>
  );
}

export function HomeView({
  progress,
  dueMistakesCount,
  onNavigate,
  onSkipDiagnostic,
}: HomeViewProps) {
  const todayKey = getTodayKey();
  const dailyDone = progress.dailyCompletedDates.includes(todayKey);

  const avgMastery = Math.round(
    TOPICS.reduce((sum, t) => sum + computeTopicMasteryPct(progress.topics[t.id]), 0) /
      TOPICS.length
  );

  const overallAccuracy =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : 0;

  // Pick next recommended topic: parent-assigned first, then diagnostic recommended, then lowest mastery
  const recommendedTopicId: TopicId =
    progress.assignedTopics[0] ??
    progress.diagnostic?.recommendedTopics[0] ??
    [...TOPICS].sort(
      (a, b) =>
        computeTopicMasteryPct(progress.topics[a.id]) -
        computeTopicMasteryPct(progress.topics[b.id])
    )[0].id;

  const recommendedMeta = getTopicMeta(recommendedTopicId);
  const showDiagnosticPrompt = !progress.diagnostic && !progress.diagnosticSkipped;

  return (
    <div>
      {/* Hero + Daily Challenge */}
      <section className="hero-grid">
        <div className="card hero-main">
          <div>
            <div className="hero-kicker">
              {showDiagnosticPrompt ? 'Recommended First Step' : 'Your AMC 8 Training Plan'}
            </div>
            <h1 className="hero-title">
              {showDiagnosticPrompt
                ? 'Map your AMC 8 strengths in 10 minutes'
                : `Next up: ${recommendedMeta.name}`}
            </h1>
            <p className="hero-sub">
              {showDiagnosticPrompt
                ? 'Take a quick 12-question placement check across Number Theory, Algebra, Counting, and Geometry so we can tailor your skill tree.'
                : recommendedMeta.shortDesc}
            </p>
          </div>

          <div className="hero-cta-row">
            {showDiagnosticPrompt ? (
              <>
                <button
                  id="hero-start-diagnostic"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate({ kind: 'diagnostic' })}
                >
                  <Compass size={18} />
                  Start 12-Question Diagnostic
                </button>
                <button
                  id="hero-skip-diagnostic"
                  className="btn btn-ghost"
                  onClick={onSkipDiagnostic}
                >
                  Skip for now
                </button>
              </>
            ) : (
              <>
                <button
                  id="hero-start-recommended"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate({ kind: 'drill', topicId: recommendedTopicId })}
                >
                  <Play size={16} />
                  Practice {recommendedMeta.name}
                </button>
                <button
                  id="hero-lesson-recommended"
                  className="btn btn-secondary btn-lg"
                  onClick={() => onNavigate({ kind: 'lesson', topicId: recommendedTopicId })}
                >
                  <BookOpen size={16} />
                  Read Mini-Lesson
                </button>
                {!progress.diagnostic && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onNavigate({ kind: 'diagnostic' })}
                  >
                    Take Diagnostic
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="card daily-card">
          <div>
            <div className="daily-meta">
              <span>Daily 5 Challenge</span>
              <span className={`status-tag ${dailyDone ? 'done' : 'pending'}`}>
                {dailyDone ? (
                  <>
                    <CheckCircle2 size={13} /> Done Today
                  </>
                ) : (
                  <>
                    <Sparkles size={13} /> +50 Bonus XP
                  </>
                )}
              </span>
            </div>
            <h2 style={{ fontSize: 21, marginTop: 10 }}>
              {dailyDone ? 'Streak protected!' : '5 fresh AMC 8 problems'}
            </h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 6 }}>
              {dailyDone
                ? `You completed today's set (${todayKey}). Replay anytime or tackle a Mock Exam.`
                : 'A balanced 5–10 minute warmup mixing Foundation, Intermediate, and 1 Challenge problem.'}
            </p>
          </div>
          <button
            id="home-daily-btn"
            className={`btn ${dailyDone ? 'btn-secondary' : 'btn-accent'}`}
            onClick={() => onNavigate({ kind: 'daily' })}
          >
            {dailyDone ? 'Replay Daily 5' : 'Start Daily 5'}
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="metrics-strip">
        <div className="metric-box">
          <div className="metric-label">Overall Mastery</div>
          <div className="metric-value">{avgMastery}%</div>
          <div className="metric-note">Across 16 AMC 8 topics</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Problems Solved</div>
          <div className="metric-value">{progress.totalSolved}</div>
          <div className="metric-note">
            {progress.totalSolved > 0 ? `${overallAccuracy}% accuracy` : 'Start your first drill'}
          </div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Mistake Queue</div>
          <div className="metric-value">{dueMistakesCount}</div>
          <div className="metric-note">
            {dueMistakesCount > 0 ? 'Ready for spaced review' : 'All caught up!'}
          </div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Mock Exams</div>
          <div className="metric-value">{progress.examHistory.length}</div>
          <div className="metric-note">
            {progress.examHistory[0]
              ? `Last: ${progress.examHistory[0].score}/${progress.examHistory[0].total}`
              : 'Full (25 Q) & Half (12 Q)'}
          </div>
        </div>
      </section>

      {/* 4-Pillar AMC 8 Skill Tree */}
      <section>
        <div className="section-header">
          <div>
            <h2>AMC 8 Skill Tree</h2>
            <p>
              Master all 4 competition pillars across Foundation (#1–10), Intermediate (#11–18), and
              Challenge (#19–25).
            </p>
          </div>
        </div>

        {PILLARS.map((pillar) => {
          const pillarTopics = TOPICS.filter((t) => t.pillarId === pillar.id);
          return (
            <div key={pillar.id} className="pillar-block">
              <div className="pillar-head">
                <div className="pillar-title-wrap">
                  <span className="pillar-dot" style={{ background: pillar.accentColor }} />
                  <h3>{pillar.name}</h3>
                </div>
                <span className="pillar-share">{pillar.examShare}</span>
              </div>

              <div className="topic-grid">
                {pillarTopics.map((topic) => {
                  const tm = progress.topics[topic.id];
                  const pct = computeTopicMasteryPct(tm);
                  const bandInfo = BAND_META[tm.currentBand];
                  const isAssigned = progress.assignedTopics.includes(topic.id);

                  return (
                    <div key={topic.id} className="topic-card">
                      <div>
                        <div className="topic-top">
                          <div>
                            <div className="topic-name">{topic.name}</div>
                            <span
                              style={{
                                display: 'inline-block',
                                fontSize: 11,
                                fontWeight: 700,
                                color: pillar.accentColor,
                                marginTop: 3,
                              }}
                            >
                              {bandInfo.label} · {bandInfo.range}
                            </span>
                          </div>
                          <MasteryRing pct={pct} color={pillar.accentColor} />
                        </div>
                        <p className="topic-desc">{topic.shortDesc}</p>
                        {isAssigned && <span className="focus-pill">Parent Focus</span>}
                      </div>

                      <div className="topic-footer">
                        <button
                          id={`topic-lesson-${topic.id}`}
                          className="btn btn-secondary btn-sm"
                          onClick={() => onNavigate({ kind: 'lesson', topicId: topic.id })}
                        >
                          {tm.lessonCompleted ? 'Review' : 'Lesson'}
                        </button>
                        <button
                          id={`topic-drill-${topic.id}`}
                          className="btn btn-primary btn-sm"
                          onClick={() => onNavigate({ kind: 'drill', topicId: topic.id })}
                        >
                          Drill
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Achievement Badges */}
      <section style={{ marginTop: 36 }}>
        <div className="section-header">
          <div>
            <h2>Achievement Badges</h2>
            <p>
              {progress.unlockedBadges.length} of {BADGES.length} unlocked
            </p>
          </div>
        </div>
        <div className="badges-grid">
          {BADGES.map((b) => {
            const unlocked = progress.unlockedBadges.includes(b.id);
            return (
              <div key={b.id} className={`badge-tile ${unlocked ? '' : 'locked'}`}>
                <span className="badge-emoji">{b.icon}</span>
                <div>
                  <div className="badge-name">{b.name}</div>
                  <div className="badge-desc">{b.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
