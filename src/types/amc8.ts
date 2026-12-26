export type PillarId = 'number-theory' | 'algebra' | 'counting' | 'geometry';

export type DifficultyBand = 1 | 2 | 3; // 1: #1-10 Foundation, 2: #11-18 Intermediate, 3: #19-25 Challenge

export type TopicId =
  | 'nt-primes'
  | 'nt-gcd-lcm'
  | 'nt-modular'
  | 'nt-ratios'
  | 'alg-equations'
  | 'alg-rates'
  | 'alg-sequences'
  | 'alg-logic'
  | 'cnt-basics'
  | 'cnt-combos'
  | 'cnt-venn'
  | 'cnt-probability'
  | 'geo-angles'
  | 'geo-triangles'
  | 'geo-area-circles'
  | 'geo-3d-coords';

export type DiagramSpec =
  | {
      type: 'right-triangle';
      a: number | string;
      b: number | string;
      c: number | string;
      highlight?: 'a' | 'b' | 'c';
    }
  | {
      type: 'similar-triangles';
      smallBase: number | string;
      smallHeight: number | string;
      largeBase: number | string;
      largeHeight: number | string;
    }
  | {
      type: 'circle-in-square';
      side: number | string;
      shaded: 'corners' | 'circle';
    }
  | {
      type: 'sector';
      radius: number | string;
      angle: number;
    }
  | {
      type: 'polygon-angles';
      sides: number;
      label: string;
    }
  | {
      type: 'rect-prism';
      l: number | string;
      w: number | string;
      h: number | string;
    }
  | {
      type: 'venn';
      labelA: string;
      labelB: string;
      onlyA: number | string;
      both: number | string;
      onlyB: number | string;
      outside?: number | string;
    }
  | {
      type: 'grid-paths';
      cols: number;
      rows: number;
    }
  | {
      type: 'coordinate-triangle';
      points: [number, number][];
      labels: [string, string, string];
    };

export interface Problem {
  id: string;
  topicId: TopicId;
  pillarId: PillarId;
  band: DifficultyBand;
  prompt: string;
  diagram?: DiagramSpec;
  choices: [string, string, string, string, string];
  correctIndex: number; // 0..4 (A..E)
  hints: [string, string]; // Tier 1: Nudge, Tier 2: Key Strategy
  solution: string; // Tier 3: Full Worked Solution
  amcTip: string;
}

export interface PillarMeta {
  id: PillarId;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  accentBg: string;
  examShare: string;
}

export interface TopicMeta {
  id: TopicId;
  pillarId: PillarId;
  name: string;
  shortDesc: string;
  keySkills: string[];
}

export interface WorkedExample {
  prompt: string;
  steps: string[];
  checkQuestion: string;
  checkOptions: string[];
  checkAnswerIndex: number;
  checkExplanation: string;
}

export interface LessonContent {
  topicId: TopicId;
  title: string;
  hook: string;
  coreIdea: string;
  keyFormulas: { label: string; formula: string }[];
  amcShortcuts: string[];
  workedExample: WorkedExample;
}

export interface TopicMastery {
  attempted: number;
  correct: number;
  bandMastery: Record<DifficultyBand, { attempted: number; correct: number }>;
  currentBand: DifficultyBand;
  lessonCompleted: boolean;
  lastPracticedAt?: number;
}

export interface MistakeEntry {
  problem: Problem;
  wrongCount: number;
  consecutiveCorrect: number;
  addedAt: number;
  nextReviewAt: number;
  mastered: boolean;
}

export interface ExamQuestionResult {
  problemId: string;
  topicId: TopicId;
  pillarId: PillarId;
  band: DifficultyBand;
  selectedIndex: number | null;
  correctIndex: number;
  timeSpentSec: number;
  flagged: boolean;
}

export interface ExamAttempt {
  id: string;
  mode: 'full' | 'half';
  completedAt: number;
  score: number;
  total: number;
  durationSec: number;
  timeLimitSec: number;
  results: ExamQuestionResult[];
}

export interface DiagnosticResult {
  completedAt: number;
  score: number;
  total: number;
  pillarScores: Record<PillarId, { correct: number; total: number }>;
  recommendedTopics: TopicId[];
}

export interface UserProgress {
  version: number;
  studentName: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyCompletedDates: string[];
  totalTimeSec: number;
  totalSolved: number;
  totalCorrect: number;
  soundEnabled: boolean;
  parentPin: string;
  assignedTopics: TopicId[];
  diagnostic: DiagnosticResult | null;
  diagnosticSkipped: boolean;
  topics: Record<TopicId, TopicMastery>;
  mistakes: Record<string, MistakeEntry>;
  examHistory: ExamAttempt[];
  unlockedBadges: string[];
}

export type AppView =
  | { kind: 'home' }
  | { kind: 'diagnostic' }
  | { kind: 'lesson'; topicId: TopicId }
  | { kind: 'drill'; topicId: TopicId; band?: DifficultyBand }
  | { kind: 'daily' }
  | { kind: 'mock-hub' }
  | { kind: 'mock-run'; mode: 'full' | 'half' }
  | { kind: 'mistakes' }
  | { kind: 'mistake-review' }
  | { kind: 'parent' };
