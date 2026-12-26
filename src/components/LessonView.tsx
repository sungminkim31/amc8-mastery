import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, Lightbulb, Play } from 'lucide-react';
import type { TopicId } from '../types/amc8';
import { LESSONS } from '../data/lessons';
import { getPillarMeta, getTopicMeta } from '../data/curriculum';
import { MathText } from './MathText';
import { playTone } from '../utils/sound';

interface LessonViewProps {
  topicId: TopicId;
  soundEnabled: boolean;
  onCompleteLesson: (topicId: TopicId) => void;
  onStartDrill: (topicId: TopicId) => void;
  onBack: () => void;
}

export function LessonView({
  topicId,
  soundEnabled,
  onCompleteLesson,
  onStartDrill,
  onBack,
}: LessonViewProps) {
  const lesson = LESSONS[topicId];
  const topic = getTopicMeta(topicId);
  const pillar = getPillarMeta(topic.pillarId);

  const [revealedSteps, setRevealedSteps] = useState(1);
  const [selectedCheck, setSelectedCheck] = useState<number | null>(null);
  const [checkSubmitted, setCheckSubmitted] = useState(false);

  const totalSteps = lesson.workedExample.steps.length;
  const isCheckCorrect = selectedCheck === lesson.workedExample.checkAnswerIndex;

  const handleSubmitCheck = () => {
    if (selectedCheck === null) return;
    setCheckSubmitted(true);
    playTone(isCheckCorrect ? 'correct' : 'wrong', soundEnabled);
    onCompleteLesson(topicId);
  };

  return (
    <div className="lesson-wrap">
      <div className="workspace-topbar">
        <button id="lesson-back-btn" className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Skill Tree
        </button>
        <span
          className="tag"
          style={{ background: pillar.accentBg, color: pillar.accentColor }}
        >
          {pillar.shortName} · Concept Mini-Lesson
        </span>
      </div>

      {/* Core Concept */}
      <article className="card card-padded">
        <h1 style={{ fontSize: 28 }}>{lesson.title}</h1>
        <p style={{ fontSize: 16, fontWeight: 600, color: pillar.accentColor, marginTop: 8 }}>
          <MathText text={lesson.hook} />
        </p>
        <p style={{ fontSize: 15.5, color: 'var(--ink-secondary)', marginTop: 12 }}>
          <MathText text={lesson.coreIdea} />
        </p>

        <div className="formula-grid">
          {lesson.keyFormulas.map((f, i) => (
            <div key={i} className="formula-card">
              <div className="formula-label">{f.label}</div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>
                <MathText text={f.formula} />
              </div>
            </div>
          ))}
        </div>

        <div className="hint-box" style={{ marginTop: 18 }}>
          <div className="hint-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Lightbulb size={14} /> AMC 8 Competition Shortcuts
          </div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {lesson.amcShortcuts.map((tip, idx) => (
              <li key={idx} style={{ marginBottom: 4 }}>
                <MathText text={tip} />
              </li>
            ))}
          </ul>
        </div>
      </article>

      {/* Interactive Worked Example */}
      <section className="card card-padded">
        <h2 style={{ fontSize: 20 }}>Interactive Worked Example</h2>
        <p style={{ fontSize: 16, marginTop: 10, fontWeight: 500 }}>
          <MathText text={lesson.workedExample.prompt} />
        </p>

        <div>
          {lesson.workedExample.steps.slice(0, revealedSteps).map((step, i) => (
            <div key={i} className="step-item">
              <span className="step-num">{i + 1}</span>
              <div>
                <MathText text={step} />
              </div>
            </div>
          ))}
        </div>

        {revealedSteps < totalSteps && (
          <button
            id="lesson-reveal-step"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 12 }}
            onClick={() => setRevealedSteps((s) => Math.min(totalSteps, s + 1))}
          >
            <Eye size={14} /> Reveal Step {revealedSteps + 1} of {totalSteps}
          </button>
        )}
      </section>

      {/* Quick Check */}
      <section className="card card-padded">
        <h2 style={{ fontSize: 20 }}>Quick Check-In</h2>
        <p style={{ fontSize: 16, marginTop: 8 }}>
          <MathText text={lesson.workedExample.checkQuestion} />
        </p>

        <div className="choices-list" style={{ marginTop: 14 }}>
          {lesson.workedExample.checkOptions.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            let cls = 'choice-btn';
            if (checkSubmitted) {
              if (idx === lesson.workedExample.checkAnswerIndex) cls += ' correct';
              else if (idx === selectedCheck) cls += ' wrong';
            } else if (idx === selectedCheck) {
              cls += ' selected';
            }
            return (
              <button
                key={idx}
                className={cls}
                disabled={checkSubmitted}
                onClick={() => setSelectedCheck(idx)}
              >
                <span className="choice-letter">{letter}</span>
                <MathText text={opt} />
              </button>
            );
          })}
        </div>

        {!checkSubmitted ? (
          <div style={{ marginTop: 16 }}>
            <button
              id="lesson-check-submit"
              className="btn btn-primary"
              disabled={selectedCheck === null}
              onClick={handleSubmitCheck}
            >
              Check Answer
            </button>
          </div>
        ) : (
          <div className={`solution-box ${isCheckCorrect ? 'correct-banner' : 'wrong-banner'}`}>
            <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <CheckCircle2 size={16} />
              {isCheckCorrect ? 'Spot on! Lesson completed (+30 XP).' : 'Good try — review the explanation below.'}
            </div>
            <MathText text={lesson.workedExample.checkExplanation} />
          </div>
        )}

        <div className="workspace-actions">
          <button className="btn btn-ghost" onClick={onBack}>
            Return to Skill Tree
          </button>
          <button
            id="lesson-start-drill"
            className="btn btn-accent btn-lg"
            onClick={() => {
              onCompleteLesson(topicId);
              onStartDrill(topicId);
            }}
          >
            <Play size={16} />
            Start Adaptive Drill
            <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
