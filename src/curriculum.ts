import { StageId } from './types';

export type Rule =
  | { t: 'fixed-b'; b: number }
  | { t: 'pairs' }
  | { t: 'rand' }
  | { t: 'miss-sub' }
  | { t: 'miss-min' }
  | { t: 'two-digit' }
  | { t: 'tens' }
  | { t: 'word' }
  | { t: 'mix'; of: Rule[] };

export interface SkillDef {
  id: string;
  stage: StageId;
  name: string;
  rule: Rule;
  emoji: string;
  pairs?: [number, number][];
  aMin: number;
  aMax: number;
  bMin?: number;
  bMax?: number;
  resultMin?: number;
  resultMax?: number;
}

export interface StageDef {
  id: StageId;
  name: string;
  desc: string;
  chip: string;
}

export const STAGES: StageDef[] = [
  { id: 'A', name: 'Memahami Pengurangan', desc: 'Ambil benda, hitung yang tersisa (dalam 5)', chip: 'bg-rose-100 text-rose-700' },
  { id: 'B', name: 'Pengurangan dalam 5', desc: '5 - 1, 4 - 2, 3 - 1 dan variasinya', chip: 'bg-amber-100 text-amber-700' },
  { id: 'C', name: 'Pengurangan dalam 10', desc: '10 - 1, 9 - 2, 8 - 4, 7 - 3, lalu campuran', chip: 'bg-sky-100 text-sky-700' },
  { id: 'D', name: 'Dalam 10: Campuran & Angka Hilang', desc: '8 - ? = 5 dan ? - 3 = 4', chip: 'bg-violet-100 text-violet-700' },
  { id: 'E', name: 'Pengurangan dalam 20', desc: '15 - 3, 18 - 5, mulai melewati puluhan', chip: 'bg-emerald-100 text-emerald-700' },
  { id: 'F', name: 'Dua Digit (Puluhan & Satuan)', desc: 'Tanpa meminjam, dengan blok bilangan', chip: 'bg-indigo-100 text-indigo-700' },
  { id: 'G', name: 'Soal Cerita', desc: 'Pengurangan dari kehidupan sehari-hari', chip: 'bg-orange-100 text-orange-700' }
];

export const SKILLS: SkillDef[] = [
  // A - memahami pengurangan (visual)
  { id: 'A1', stage: 'A', name: 'Ambil 1 (dengan gambar)', rule: { t: 'fixed-b', b: 1 }, emoji: '🍎', aMin: 3, aMax: 5 },
  { id: 'A2', stage: 'A', name: 'Ambil 2 (dengan gambar)', rule: { t: 'fixed-b', b: 2 }, emoji: '🍓', aMin: 4, aMax: 5 },
  { id: 'A3', stage: 'A', name: 'Ambil acak (dalam 5)', rule: { t: 'rand' }, emoji: '🍬', aMin: 3, aMax: 5, bMin: 1, bMax: 2 },
  // B - dalam 5
  { id: 'B1', stage: 'B', name: 'Kurangi 1 (dalam 5)', rule: { t: 'fixed-b', b: 1 }, emoji: '🍎', aMin: 2, aMax: 5 },
  { id: 'B2', stage: 'B', name: 'Kurangi 2 (dalam 5)', rule: { t: 'fixed-b', b: 2 }, emoji: '🍓', aMin: 3, aMax: 5 },
  { id: 'B3', stage: 'B', name: 'Campuran dalam 5', rule: { t: 'rand' }, emoji: '🍬', aMin: 2, aMax: 5, bMin: 1, bMax: 3 },
  // C - dalam 10
  { id: 'C1', stage: 'C', name: 'Kurangi 1 (dalam 10)', rule: { t: 'fixed-b', b: 1 }, emoji: '🎈', aMin: 6, aMax: 10 },
  { id: 'C2', stage: 'C', name: 'Kurangi 2 (dalam 10)', rule: { t: 'fixed-b', b: 2 }, emoji: '🧸', aMin: 6, aMax: 10 },
  { id: 'C3', stage: 'C', name: 'Latihan pola dalam 10', rule: { t: 'pairs' }, emoji: '⭐', aMin: 6, aMax: 10,
    pairs: [[10, 1], [9, 2], [8, 4], [7, 3], [10, 2], [9, 1], [8, 3], [6, 2], [10, 3], [9, 4]] },
  { id: 'C4', stage: 'C', name: 'Campuran dalam 10', rule: { t: 'rand' }, emoji: '🎈', aMin: 4, aMax: 10, bMin: 1, bMax: 9 },
  // D - campuran & angka hilang
  { id: 'D1', stage: 'D', name: 'Campuran acak dalam 10', rule: { t: 'rand' }, emoji: '⭐', aMin: 4, aMax: 10, bMin: 1, bMax: 9 },
  { id: 'D2', stage: 'D', name: 'Angka hilang: 8 - ? = 5', rule: { t: 'miss-sub' }, emoji: '🧩', aMin: 5, aMax: 10, resultMin: 1, resultMax: 8 },
  { id: 'D3', stage: 'D', name: 'Angka hilang: ? - 3 = 4', rule: { t: 'miss-min' }, emoji: '🧩', aMin: 1, aMax: 5, bMin: 1, bMax: 5, resultMin: 2, resultMax: 9 },
  { id: 'D4', stage: 'D', name: 'Campuran + angka hilang', rule: { t: 'mix', of: [{ t: 'rand' }, { t: 'miss-sub' }, { t: 'miss-min' }] }, emoji: '🧩', aMin: 4, aMax: 10, bMin: 1, bMax: 9, resultMin: 1, resultMax: 8 },
  // E - dalam 20
  { id: 'E1', stage: 'E', name: 'Dalam 20: tanpa melewati 10', rule: { t: 'rand' }, emoji: '🎁', aMin: 11, aMax: 19, bMin: 1, bMax: 8, resultMin: 10, resultMax: 18 },
  { id: 'E2', stage: 'E', name: 'Dalam 20: melewati 10', rule: { t: 'rand' }, emoji: '🎁', aMin: 11, aMax: 18, bMin: 2, bMax: 9, resultMin: 2, resultMax: 9 },
  { id: 'E3', stage: 'E', name: 'Campuran dalam 20', rule: { t: 'rand' }, emoji: '🎁', aMin: 5, aMax: 19, bMin: 1, bMax: 18, resultMin: 1, resultMax: 18 },
  // F - dua digit tanpa meminjam
  { id: 'F1', stage: 'F', name: 'Kurangi puluhan', rule: { t: 'tens' }, emoji: '🧱', aMin: 21, aMax: 49 },
  { id: 'F2', stage: 'F', name: 'Dua digit tanpa meminjam', rule: { t: 'two-digit' }, emoji: '🧱', aMin: 25, aMax: 49 },
  { id: 'F3', stage: 'F', name: 'Campuran dua digit', rule: { t: 'mix', of: [{ t: 'tens' }, { t: 'two-digit' }] }, emoji: '🧱', aMin: 21, aMax: 49 },
  // G - soal cerita
  { id: 'G1', stage: 'G', name: 'Soal cerita dalam 10', rule: { t: 'word' }, emoji: '🍬', aMin: 3, aMax: 10, bMin: 1, bMax: 9 },
  { id: 'G2', stage: 'G', name: 'Soal cerita dalam 20', rule: { t: 'word' }, emoji: '🍭', aMin: 6, aMax: 20, bMin: 1, bMax: 19 }
];

export function stageSkills(stage: StageId): SkillDef[] {
  return SKILLS.filter((s) => s.stage === stage);
}

export function stageOf(id: StageId): StageDef {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export function skillById(id: string): SkillDef | undefined {
  return SKILLS.find((s) => s.id === id);
}
