import { AppData, Child, ChildSettings } from './types';

const KEY = 'kumon-subtraction-v1';

export const DEFAULT_SETTINGS: ChildSettings = {
  worksheetLength: 10,
  masteryStreak: 2,
  dailyTarget: 2
};

export function newChild(name: string, emoji: string): Child {
  return {
    id: `c${Date.now()}${Math.floor(Math.random() * 1000)}`,
    name: name.trim() || 'Anak',
    emoji,
    createdAt: Date.now(),
    attempts: [],
    mistakes: {},
    stageCounters: {},
    skillProgress: {},
    dailyLog: {},
    settings: { ...DEFAULT_SETTINGS },
    unlockedOverride: []
  };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as AppData;
      if (d && Array.isArray(d.children)) {
        for (const c of d.children) {
          c.settings = { ...DEFAULT_SETTINGS, ...c.settings };
          c.unlockedOverride = c.unlockedOverride ?? [];
        }
        return d;
      }
    }
  } catch {
    /* korup, mulai baru */
  }
  return { version: 1, children: [], activeChildId: null };
}

export function saveData(d: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* penuh, abaikan */
  }
}
