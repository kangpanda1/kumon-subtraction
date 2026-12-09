import { Attempt, Child, StageId, WorksheetMode } from './types';
import { SKILLS, stageSkills, STAGES, SkillDef } from './curriculum';

export const MASTERY_ACC = 90;

export function todayJakarta(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
}

export function isUnlocked(child: Child, skill: SkillDef): boolean {
  if (child.unlockedOverride.includes(skill.id)) return true;
  const idx = SKILLS.indexOf(skill);
  if (idx <= 0) return true;
  const prev = SKILLS[idx - 1];
  if (prev.stage === skill.stage) return !!child.skillProgress[prev.id]?.mastered;
  return stageSkills(prev.stage).every((s) => !!child.skillProgress[s.id]?.mastered);
}

export function currentStage(child: Child): StageId {
  for (const st of STAGES) {
    const hasOpen = stageSkills(st.id).some(
      (s) => !child.skillProgress[s.id]?.mastered && isUnlocked(child, s)
    );
    if (hasOpen) return st.id;
  }
  return STAGES[STAGES.length - 1].id;
}

export type Recommendation =
  | { kind: 'review' }
  | { kind: 'skill'; skill: SkillDef; mode: WorksheetMode }
  | { kind: 'done' };

export function nextRecommended(child: Child): Recommendation {
  const today = todayJakarta();
  const worst = Object.values(child.mistakes)
    .filter((m) => m.count >= 3)
    .sort((a, b) => b.count - a.count)[0];
  if (worst && child.lastReviewDate !== today) return { kind: 'review' };

  const st = currentStage(child);
  const sk = stageSkills(st).find((s) => !child.skillProgress[s.id]?.mastered);
  if (!sk) return { kind: 'done' };

  const p = child.skillProgress[sk.id];
  let mode: WorksheetMode;
  if (!p || p.attempts === 0) mode = 'guided';
  else if (p.lastAccuracy < 70) mode = 'guided';
  else if (p.lastAccuracy >= MASTERY_ACC) mode = 'mastery';
  else mode = 'independent';
  return { kind: 'skill', skill: sk, mode };
}

export function recordAttempt(child: Child, attempt: Attempt): void {
  child.attempts.unshift(attempt);
  if (child.attempts.length > 300) child.attempts.length = 300;

  for (const w of attempt.wrong) {
    const key = w.fact;
    const prev = child.mistakes[key];
    child.mistakes[key] = {
      count: (prev?.count ?? 0) + 1,
      last: attempt.date,
      a: w.a,
      b: w.b,
      kind: w.kind,
      skillId: attempt.skillId
    };
  }

  if (attempt.skillId === 'review') {
    const wrongFacts = new Set(attempt.wrong.map((w) => w.fact));
    for (const fact of attempt.reviewedFacts ?? []) {
      if (!wrongFacts.has(fact)) delete child.mistakes[fact];
    }
    child.lastReviewDate = attempt.date;
  } else {
    const p =
      child.skillProgress[attempt.skillId] ??
      { attempts: 0, lastAccuracy: 0, bestAccuracy: 0, streak90: 0, mastered: false };
    p.attempts += 1;
    p.lastAccuracy = attempt.accuracy;
    p.bestAccuracy = Math.max(p.bestAccuracy, attempt.accuracy);
    p.streak90 = attempt.accuracy >= MASTERY_ACC ? p.streak90 + 1 : 0;
    p.mastered = p.streak90 >= child.settings.masteryStreak;
    child.skillProgress[attempt.skillId] = p;
  }

  child.dailyLog[attempt.date] = (child.dailyLog[attempt.date] ?? 0) + 1;
}

export function streakDays(child: Child): number {
  let streak = 0;
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' });
  for (let i = 0; i < 400; i++) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = fmt.format(d);
    if ((child.dailyLog[key] ?? 0) > 0) streak++;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

export function doneToday(child: Child): number {
  return child.dailyLog[todayJakarta()] ?? 0;
}

export function masteredCountInStage(child: Child, stage: StageId): number {
  return stageSkills(stage).filter((s) => child.skillProgress[s.id]?.mastered).length;
}

export function nextSeq(child: Child, stageOrReview: string): number {
  child.stageCounters[stageOrReview] = (child.stageCounters[stageOrReview] ?? 0) + 1;
  return child.stageCounters[stageOrReview];
}
