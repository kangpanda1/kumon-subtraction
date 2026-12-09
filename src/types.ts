export type StageId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export type QuestionKind = 'standard' | 'missing-sub' | 'missing-min' | 'word';

export interface Question {
  id: string;
  kind: QuestionKind;
  a: number;
  b: number;
  answer: number;
  display: string;
  story?: string;
  emoji?: string;
  hint?: string;
  choices: number[];
}

export type WorksheetMode = 'guided' | 'independent' | 'mastery';

export interface Worksheet {
  id: string;
  stage: StageId;
  skillId: string;
  title: string;
  mode: WorksheetMode;
  questions: Question[];
  example?: string;
  reviewedFacts?: string[];
  createdAt: number;
}

export interface WrongAnswer {
  questionId: string;
  display: string;
  story?: string;
  given: number;
  answer: number;
  kind: QuestionKind;
  fact: string;
  emoji?: string;
  a: number;
  b: number;
}

export interface Attempt {
  id: string;
  worksheetId: string;
  skillId: string;
  stage: StageId;
  mode: WorksheetMode;
  total: number;
  correct: number;
  accuracy: number;
  durationMs: number;
  date: string;
  wrong: WrongAnswer[];
  reviewedFacts?: string[];
}

export interface MistakeEntry {
  count: number;
  last: string;
  a: number;
  b: number;
  kind: QuestionKind;
  skillId: string;
}

export interface SkillProgress {
  attempts: number;
  lastAccuracy: number;
  bestAccuracy: number;
  streak90: number;
  mastered: boolean;
}

export interface ChildSettings {
  worksheetLength: number;
  masteryStreak: number;
  dailyTarget: number;
}

export interface Child {
  id: string;
  name: string;
  emoji: string;
  createdAt: number;
  attempts: Attempt[];
  mistakes: Record<string, MistakeEntry>;
  stageCounters: Record<string, number>;
  skillProgress: Record<string, SkillProgress>;
  dailyLog: Record<string, number>;
  settings: ChildSettings;
  unlockedOverride: string[];
  lastReviewDate?: string;
}

export interface AppData {
  version: number;
  children: Child[];
  activeChildId: string | null;
}
