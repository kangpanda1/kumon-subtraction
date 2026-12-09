import { Question, QuestionKind, Worksheet, WorksheetMode, Child } from './types';
import { Rule, SkillDef } from './curriculum';

const ri = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function choicesFor(answer: number, cap: number): number[] {
  const s = new Set<number>([answer]);
  const offsets = [1, -1, 2, -2, 3, -3];
  let guard = 0;
  while (s.size < 4 && guard++ < 60) {
    const d = answer + pick(offsets);
    if (d >= 0 && d <= Math.max(cap, answer + 3)) s.add(d);
  }
  let v = 0;
  while (s.size < 4) {
    if (v !== answer) s.add(v);
    v++;
  }
  return shuffled([...s]);
}

interface Raw {
  kind: QuestionKind;
  a: number;
  b: number;
  answer: number;
}

function genRaw(rule: Rule, skill: SkillDef, mode: WorksheetMode, index: number): Raw {
  switch (rule.t) {
    case 'pairs': {
      const pairs = skill.pairs ?? [[5, 1]];
      const [a, b] = pairs[index % pairs.length];
      return { kind: 'standard', a, b, answer: a - b };
    }
    case 'fixed-b': {
      const a = ri(skill.aMin, skill.aMax);
      const b = rule.b;
      return { kind: 'standard', a, b, answer: a - b };
    }
    case 'rand': {
      for (let i = 0; i < 300; i++) {
        const a = ri(skill.aMin, skill.aMax);
        const bMin = Math.max(1, skill.bMin ?? 1);
        const bMax = Math.min(skill.bMax ?? a - 1, a - 1);
        if (bMax < bMin) continue;
        const b = ri(bMin, bMax);
        const res = a - b;
        if (res < (skill.resultMin ?? 0) || res > (skill.resultMax ?? 99)) continue;
        return { kind: 'standard', a, b, answer: res };
      }
      const a = skill.aMax;
      return { kind: 'standard', a, b: 1, answer: a - 1 };
    }
    case 'miss-sub': {
      for (let i = 0; i < 300; i++) {
        const a = ri(skill.aMin, skill.aMax);
        const rMin = Math.max(0, skill.resultMin ?? 1);
        const rMax = Math.min(skill.resultMax ?? a - 1, a - 1);
        if (rMax < rMin) continue;
        const answer = ri(rMin, rMax);
        return { kind: 'missing-sub', a, b: a - answer, answer };
      }
      return { kind: 'missing-sub', a: skill.aMin, b: 1, answer: skill.aMin - 1 };
    }
    case 'miss-min': {
      for (let i = 0; i < 300; i++) {
        const b = ri(skill.bMin ?? 1, skill.bMax ?? 5);
        const answer = ri(skill.resultMin ?? 2, skill.resultMax ?? 9);
        const a = answer + b;
        if (a > 20) continue;
        return { kind: 'missing-min', a, b, answer };
      }
      return { kind: 'missing-min', a: 6, b: 1, answer: 5 };
    }
    case 'tens': {
      const a = ri(skill.aMin, skill.aMax);
      const b = pick([10, 20]);
      if (a - b < 10) return { kind: 'standard', a, b: 10, answer: a - 10 };
      return { kind: 'standard', a, b, answer: a - b };
    }
    case 'two-digit': {
      for (let i = 0; i < 300; i++) {
        const a = ri(skill.aMin, skill.aMax);
        const tensA = Math.floor(a / 10);
        const unitsA = a % 10;
        const tensB = ri(1, tensA - 1);
        const unitsB = unitsA === 0 ? 0 : ri(0, unitsA);
        const b = tensB * 10 + unitsB;
        if (b < 10) continue;
        return { kind: 'standard', a, b, answer: a - b };
      }
      return { kind: 'standard', a: 35, b: 12, answer: 23 };
    }
    case 'word': {
      for (let i = 0; i < 300; i++) {
        const a = ri(skill.aMin, skill.aMax);
        const bMin = Math.max(1, skill.bMin ?? 1);
        const bMax = Math.min(skill.bMax ?? a - 1, a - 1);
        if (bMax < bMin) continue;
        const b = ri(bMin, bMax);
        return { kind: 'word', a, b, answer: a - b };
      }
      return { kind: 'word', a: 5, b: 2, answer: 3 };
    }
    case 'mix': {
      return genRaw(pick(rule.of), skill, mode, index);
    }
  }
}

const WORD_OBJECTS = [
  { n: 'permen', e: '🍬' },
  { n: 'pensil', e: '✏️' },
  { n: 'balon', e: '🎈' },
  { n: 'apel', e: '🍎' },
  { n: 'kue', e: '🧁' },
  { n: 'mainan', e: '🧸' },
  { n: 'kelereng', e: '🔵' },
  { n: 'stiker', e: '⭐' }
];
const WORD_NAMES = ['Dina', 'Rani', 'Bima', 'Adi', 'Sari', 'Tono'];

function wordStory(a: number, b: number, obj: { n: string; e: string }): string {
  const who = pick(WORD_NAMES);
  const templates = [
    `${who} punya ${a} ${obj.n}. ${b} ${obj.n} diberikan ke temannya. Berapa ${obj.n} ${who} sekarang?`,
    `Di dalam kotak ada ${a} ${obj.n}. ${b} ${obj.n} diambil. Berapa ${obj.n} yang tersisa?`,
    `Bu guru membawa ${a} ${obj.n}. ${b} ${obj.n} dibagikan kepada anak-anak. Berapa ${obj.n} yang masih ada?`
  ];
  return pick(templates);
}

export function genQuestion(skill: SkillDef, mode: WorksheetMode, index: number): Question {
  const raw = genRaw(skill.rule, skill, mode, index);
  const guided = mode === 'guided';
  let display: string;
  let story: string | undefined;
  let emoji: string | undefined = skill.emoji;
  let hint: string | undefined;

  if (raw.kind === 'word') {
    const obj = pick(WORD_OBJECTS);
    story = wordStory(raw.a, raw.b, obj);
    emoji = obj.e;
    display = `${raw.a} - ${raw.b} = ___`;
    if (guided) hint = `Tuliskan dulu: ${raw.a} - ${raw.b} = ?`;
  } else if (raw.kind === 'missing-sub') {
    display = `${raw.a} - ? = ${raw.answer}`;
    if (guided) hint = `Dari ${raw.a}, berapa langkah mundur sampai ${raw.answer}?`;
  } else if (raw.kind === 'missing-min') {
    display = `? - ${raw.b} = ${raw.answer}`;
    if (guided) hint = `Coba balik: ${raw.answer} + ${raw.b} = ?`;
  } else {
    display = `${raw.a} - ${raw.b} = ___`;
    if (guided && raw.a <= 20) {
      const seq: string[] = [];
      let v = raw.a;
      for (let i = 0; i < raw.b; i++) {
        v -= 1;
        seq.push(String(v));
      }
      hint = `Mulai dari ${raw.a}, mundur ${raw.b} langkah: ${seq.join(', ')}`;
    }
  }

  const cap = raw.a <= 20 ? raw.a : raw.a;
  return {
    id: `q${index}`,
    kind: raw.kind,
    a: raw.a,
    b: raw.b,
    answer: raw.answer,
    display,
    story,
    emoji,
    hint,
    choices: choicesFor(raw.answer, cap)
  };
}

export function makeWorksheet(skill: SkillDef, mode: WorksheetMode, length: number, seq: number): Worksheet {
  const questions: Question[] = [];
  let lastKey = '';
  let i = 0;
  while (questions.length < length) {
    const q = genQuestion(skill, mode, i);
    const key = `${q.a}-${q.b}-${q.kind}`;
    if (key === lastKey && skill.rule.t !== 'pairs') {
      i++;
      continue;
    }
    lastKey = key;
    questions.push(q);
    i++;
  }
  let example: string | undefined;
  if (mode === 'guided') {
    const ex = genQuestion(skill, 'independent', 991);
    example = `${ex.display.replace('___', '').replace('?', '')} ${ex.answer}`;
  }
  return {
    id: `${skill.stage}-${String(seq).padStart(2, '0')}`,
    stage: skill.stage,
    skillId: skill.id,
    title: skill.name,
    mode,
    questions,
    example,
    createdAt: Date.now()
  };
}

export function makeReviewWorksheet(child: Child, seq: number, length: number): Worksheet | null {
  const entries = Object.entries(child.mistakes)
    .sort((x, y) => y[1].count - x[1].count)
    .slice(0, length);
  if (entries.length === 0) return null;
  const questions: Question[] = entries.map(([fact, m], idx) => {
    const kind: QuestionKind = m.kind;
    let display: string;
    if (kind === 'missing-sub') display = `${m.a} - ? = ${m.a - m.b}`;
    else if (kind === 'missing-min') display = `? - ${m.b} = ${m.a - m.b}`;
    else display = `${m.a} - ${m.b} = ___`;
    const answer = m.a - m.b;
    return {
      id: `r${idx}`,
      kind,
      a: m.a,
      b: m.b,
      answer,
      display,
      emoji: '🔁',
      choices: choicesFor(answer, m.a)
    };
  });
  return {
    id: `R-${String(seq).padStart(2, '0')}`,
    stage: 'A',
    skillId: 'review',
    title: 'Lembar Perbaikan (soal yang pernah salah)',
    mode: 'independent',
    questions,
    reviewedFacts: entries.map(([fact]) => fact),
    createdAt: Date.now()
  };
}

export function explain(q: Question): string {
  if (q.kind === 'word') {
    return `Soalnya sama dengan ${q.a} - ${q.b}. Hitung: mulai dari ${q.a}, mundur ${q.b} langkah. Jawabannya ${q.answer}.`;
  }
  if (q.kind === 'missing-sub') {
    return `${q.a} - ? = ${q.answer}. Berapa langkah dari ${q.a} mundur sampai ${q.answer}? Hitung: ${countdown(q.a, q.b)}. Jadi butuh ${q.b} langkah.`;
  }
  if (q.kind === 'missing-min') {
    return `? - ${q.b} = ${q.answer}. Balik soalnya: ${q.answer} + ${q.b} = ${q.a}, jadi ? = ${q.a}.`;
  }
  return `${q.a} - ${q.b}: mulai dari ${q.a}, mundur ${q.b} langkah: ${countdown(q.a, q.b)}. Jawabannya ${q.answer}.`;
}

function countdown(a: number, b: number): string {
  const seq: string[] = [];
  let v = a;
  for (let i = 0; i < b && i < 10; i++) {
    v -= 1;
    seq.push(String(v));
  }
  return seq.join(', ');
}
