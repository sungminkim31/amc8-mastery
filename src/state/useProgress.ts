import { useCallback, useEffect, useState } from 'react';
import type {
  DiagnosticResult,
  DifficultyBand,
  ExamAttempt,
  Problem,
  TopicId,
  TopicMastery,
  UserProgress,
} from '../types/amc8';
import { BAND_META, TOPICS } from '../data/curriculum';

const STORAGE_KEY = 'amc8_mastery_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createEmptyTopicMastery(): TopicMastery {
  return {
    attempted: 0,
    correct: 0,
    bandMastery: {
      1: { attempted: 0, correct: 0 },
      2: { attempted: 0, correct: 0 },
      3: { attempted: 0, correct: 0 },
    },
    currentBand: 1,
    lessonCompleted: false,
  };
}

export function createInitialProgress(): UserProgress {
  const topics = {} as Record<TopicId, TopicMastery>;
  for (const t of TOPICS) {
    topics[t.id] = createEmptyTopicMastery();
  }
  return {
    version: 1,
    studentName: 'Math Explorer',
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    dailyCompletedDates: [],
    totalTimeSec: 0,
    totalSolved: 0,
    totalCorrect: 0,
    soundEnabled: true,
    parentPin: '1234',
    assignedTopics: [],
    diagnostic: null,
    diagnosticSkipped: false,
    topics,
    mistakes: {},
    examHistory: [],
    unlockedBadges: [],
  };
}

function touchStreak(prev: UserProgress): { streakDays: number; lastActiveDate: string } {
  const today = getTodayKey();
  if (prev.lastActiveDate === today) {
    return { streakDays: Math.max(1, prev.streakDays), lastActiveDate: today };
  }
  if (prev.lastActiveDate === getYesterdayKey()) {
    return { streakDays: prev.streakDays + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

function evaluateBadges(p: UserProgress): string[] {
  const set = new Set(p.unlockedBadges);
  if (p.totalCorrect >= 1) set.add('first-solve');
  if (p.diagnostic) set.add('diagnostic-done');
  if (p.streakDays >= 3) set.add('streak-3');
  if (p.streakDays >= 7) set.add('streak-7');
  if (p.dailyCompletedDates.length >= 1) set.add('daily-ace');
  if (Object.values(p.mistakes).some((m) => m.mastered)) set.add('mistake-slayer');
  if (p.examHistory.some((e) => e.score / e.total >= 0.6)) set.add('honor-roll');
  if (p.examHistory.some((e) => e.score / e.total >= 0.8)) set.add('dhr-pace');
  const completedLessons = Object.values(p.topics).filter((t) => t.lessonCompleted).length;
  if (completedLessons >= 4) set.add('lesson-scholar');
  if (p.totalSolved >= 100) set.add('century-club');
  return Array.from(set);
}

export function computeTopicMasteryPct(tm: TopicMastery): number {
  if (tm.attempted === 0) return tm.lessonCompleted ? 15 : 0;
  const accuracy = tm.correct / tm.attempted;
  const volumeFactor = Math.min(1, tm.attempted / 8);
  const lessonBonus = tm.lessonCompleted ? 12 : 0;
  return Math.min(100, Math.round(accuracy * 88 * volumeFactor + lessonBonus));
}

export function encodeSyncCode(progress: UserProgress): string {
  const json = JSON.stringify(progress);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function decodeSyncCode(code: string): UserProgress | null {
  try {
    const trimmed = code.trim();
    const binary = atob(trimmed);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object' || !parsed.topics) return null;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      topics: { ...base.topics, ...parsed.topics },
    };
  } catch {
    return null;
  }
}

function loadInitial(): UserProgress {
  // 1. Check URL ?sync= parameter first so shareable sync links work automatically
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const syncParam = params.get('sync');
    if (syncParam) {
      const decoded = decodeSyncCode(syncParam);
      if (decoded) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(decoded));
          // Clean URL without reloading
          const cleanUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, '', cleanUrl);
        } catch {
          // ignore storage errors
        }
        return decoded;
      }
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      topics: { ...base.topics, ...(parsed.topics ?? {}) },
    };
  } catch {
    return createInitialProgress();
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const recordAnswer = useCallback(
    (problem: Problem, isCorrect: boolean, timeSec: number, usedHintsCount: number) => {
      setProgress((prev) => {
        const streak = touchStreak(prev);
        const prevTopic = prev.topics[problem.topicId] ?? createEmptyTopicMastery();
        const prevBand = prevTopic.bandMastery[problem.band];

        const nextBandStats = {
          attempted: prevBand.attempted + 1,
          correct: prevBand.correct + (isCorrect ? 1 : 0),
        };

        // Adaptive difficulty: step up after >=2 attempts at >=75% accuracy in current band
        let nextCurrentBand: DifficultyBand = prevTopic.currentBand;
        if (
          problem.band === prevTopic.currentBand &&
          nextBandStats.attempted >= 2 &&
          nextBandStats.correct / nextBandStats.attempted >= 0.75 &&
          prevTopic.currentBand < 3
        ) {
          nextCurrentBand = (prevTopic.currentBand + 1) as DifficultyBand;
        } else if (
          !isCorrect &&
          problem.band === prevTopic.currentBand &&
          nextBandStats.attempted >= 2 &&
          nextBandStats.correct / nextBandStats.attempted < 0.4 &&
          prevTopic.currentBand > 1
        ) {
          nextCurrentBand = (prevTopic.currentBand - 1) as DifficultyBand;
        }

        const nextTopic: TopicMastery = {
          ...prevTopic,
          attempted: prevTopic.attempted + 1,
          correct: prevTopic.correct + (isCorrect ? 1 : 0),
          bandMastery: {
            ...prevTopic.bandMastery,
            [problem.band]: nextBandStats,
          },
          currentBand: nextCurrentBand,
          lastPracticedAt: Date.now(),
        };

        // Mistake Notebook spaced-review updates
        const nextMistakes = { ...prev.mistakes };
        const existingMistake = nextMistakes[problem.id];
        const now = Date.now();
        if (!isCorrect) {
          nextMistakes[problem.id] = {
            problem,
            wrongCount: (existingMistake?.wrongCount ?? 0) + 1,
            consecutiveCorrect: 0,
            addedAt: existingMistake?.addedAt ?? now,
            // Due immediately on next visit or in 12 hours after first attempt
            nextReviewAt: now,
            mastered: false,
          };
        } else if (existingMistake && !existingMistake.mastered) {
          const nextConsec = existingMistake.consecutiveCorrect + 1;
          const mastered = nextConsec >= 2;
          nextMistakes[problem.id] = {
            ...existingMistake,
            consecutiveCorrect: nextConsec,
            mastered,
            // Spaced interval: 1 day after 1st correct solve
            nextReviewAt: mastered ? now + 365 * 86400_000 : now + 24 * 3600_000,
          };
        }

        const baseXp = BAND_META[problem.band].xp;
        const earnedXp = isCorrect
          ? Math.max(5, baseXp - usedHintsCount * 5)
          : 3; // small effort XP

        const updated: UserProgress = {
          ...prev,
          ...streak,
          xp: prev.xp + earnedXp,
          totalTimeSec: prev.totalTimeSec + Math.max(1, Math.round(timeSec)),
          totalSolved: prev.totalSolved + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          topics: {
            ...prev.topics,
            [problem.topicId]: nextTopic,
          },
          mistakes: nextMistakes,
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  const completeLesson = useCallback((topicId: TopicId) => {
    setProgress((prev) => {
      const streak = touchStreak(prev);
      const prevTopic = prev.topics[topicId] ?? createEmptyTopicMastery();
      const firstTime = !prevTopic.lessonCompleted;
      const updated: UserProgress = {
        ...prev,
        ...streak,
        xp: prev.xp + (firstTime ? 30 : 5),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...prevTopic,
            lessonCompleted: true,
            lastPracticedAt: Date.now(),
          },
        },
      };
      updated.unlockedBadges = evaluateBadges(updated);
      return updated;
    });
  }, []);

  const completeDailyChallenge = useCallback(() => {
    setProgress((prev) => {
      const today = getTodayKey();
      const already = prev.dailyCompletedDates.includes(today);
      const streak = touchStreak(prev);
      const updated: UserProgress = {
        ...prev,
        ...streak,
        xp: prev.xp + (already ? 0 : 50),
        dailyCompletedDates: already
          ? prev.dailyCompletedDates
          : [...prev.dailyCompletedDates, today],
      };
      updated.unlockedBadges = evaluateBadges(updated);
      return updated;
    });
  }, []);

  const saveDiagnostic = useCallback((result: DiagnosticResult) => {
    setProgress((prev) => {
      const streak = touchStreak(prev);
      const updated: UserProgress = {
        ...prev,
        ...streak,
        xp: prev.xp + 75,
        diagnostic: result,
        diagnosticSkipped: false,
      };
      updated.unlockedBadges = evaluateBadges(updated);
      return updated;
    });
  }, []);

  const skipDiagnostic = useCallback(() => {
    setProgress((prev) => ({ ...prev, diagnosticSkipped: true }));
  }, []);

  const recordExamAttempt = useCallback((attempt: ExamAttempt, missedProblems: Problem[]) => {
    setProgress((prev) => {
      const streak = touchStreak(prev);
      const nextMistakes = { ...prev.mistakes };
      const now = Date.now();
      for (const prob of missedProblems) {
        const existing = nextMistakes[prob.id];
        nextMistakes[prob.id] = {
          problem: prob,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          consecutiveCorrect: 0,
          addedAt: existing?.addedAt ?? now,
          nextReviewAt: now,
          mastered: false,
        };
      }
      const updated: UserProgress = {
        ...prev,
        ...streak,
        xp: prev.xp + attempt.score * 10 + 40,
        totalTimeSec: prev.totalTimeSec + attempt.durationSec,
        totalSolved: prev.totalSolved + attempt.total,
        totalCorrect: prev.totalCorrect + attempt.score,
        mistakes: nextMistakes,
        examHistory: [attempt, ...prev.examHistory].slice(0, 30),
      };
      updated.unlockedBadges = evaluateBadges(updated);
      return updated;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const updateParentPin = useCallback((newPin: string) => {
    setProgress((prev) => ({ ...prev, parentPin: newPin }));
  }, []);

  const updateStudentName = useCallback((studentName: string) => {
    setProgress((prev) => ({ ...prev, studentName: studentName.trim() || 'Math Explorer' }));
  }, []);

  const toggleAssignedTopic = useCallback((topicId: TopicId) => {
    setProgress((prev) => {
      const exists = prev.assignedTopics.includes(topicId);
      return {
        ...prev,
        assignedTopics: exists
          ? prev.assignedTopics.filter((id) => id !== topicId)
          : [...prev.assignedTopics, topicId],
      };
    });
  }, []);

  const importProgress = useCallback((next: UserProgress) => {
    setProgress(next);
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createInitialProgress());
  }, []);

  return {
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
  };
}
