export interface PathPoint {
  x: number;
  y: number;
}

export interface PathNode {
  id: number;
  pos: PathPoint;
  color: string;
  value: number | null;
  kind: 'start' | 'fill' | 'finish';
}

export interface PathEdge {
  from: number;
  to: number;
  delta: number;
}

export interface PathPuzzle {
  level: 1 | 2 | 3;
  startValue: number;
  finishValue: number;
  nodes: PathNode[];
  edges: PathEdge[];
  fills: number[];
  width: number;
  height: number;
}

const COLORS = [
  '#a855f7', '#fb923c', '#14b8a6', '#ef4444', '#3b82f6',
  '#22c55e', '#ec4899', '#f59e0b', '#8b5cf6', '#06b6d4'
];

const LEVEL_CFG: Record<1 | 2 | 3, { fills: number; maxStep: number; maxVal: number }> = {
  1: { fills: 6, maxStep: 5, maxVal: 40 },
  2: { fills: 8, maxStep: 7, maxVal: 60 },
  3: { fills: 10, maxStep: 9, maxVal: 99 }
};

function ri(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function rowSizes(total: number): number[] {
  const rows: number[] = [];
  let left = total;
  while (left > 3) {
    let take = ri(2, 3);
    if (left - take === 1) take = 2;
    rows.push(take);
    left -= take;
  }
  rows.push(left);
  return rows;
}

export function makePathPuzzle(level: 1 | 2 | 3): PathPuzzle {
  const cfg = LEVEL_CFG[level];
  const startValue = ri(1, 9);
  const fillVals: number[] = [];
  let v = startValue;
  let lastSign = 0;
  let sameSignRun = 0;
  for (let i = 0; i < cfg.fills; i++) {
    let signs = shuffle([1, -1]);
    if (sameSignRun >= 2 && lastSign !== 0) signs = signs.filter((s) => s !== lastSign);
    let chosen = 0;
    outer: for (const s of signs) {
      for (const mag of shuffle(Array.from({ length: cfg.maxStep - 1 }, (_, k) => k + 2))) {
        const cand = s * mag;
        if (v + cand >= 1 && v + cand <= cfg.maxVal) {
          chosen = cand;
          break outer;
        }
      }
    }
    if (chosen === 0) {
      chosen = v >= 3 ? -2 : 2;
    }
    const sign = chosen > 0 ? 1 : -1;
    sameSignRun = sign === lastSign ? sameSignRun + 1 : 1;
    lastSign = sign;
    v += chosen;
    fillVals.push(v);
  }
  // satu hop lagi untuk mencapai Finish, jadi nilai finish beda dengan isi terakhir
  {
    let signs = shuffle([1, -1]);
    if (v >= cfg.maxVal - 2) signs = [-1];
    let chosen = 0;
    outer: for (const s of signs) {
      for (const mag of shuffle(Array.from({ length: cfg.maxStep - 1 }, (_, k) => k + 2))) {
        const cand = s * mag;
        if (v + cand >= 1 && v + cand <= cfg.maxVal) {
          chosen = cand;
          break outer;
        }
      }
    }
    if (chosen === 0) chosen = v >= 3 ? -2 : 2;
    v += chosen;
  }
  const finishValue = v;

  const chainCount = cfg.fills + 2;
  const rows = rowSizes(chainCount);
  const W = 400;
  const rowH = 95;
  const colW = 118;
  const marginX = 58;
  const height = 55 + rows.length * rowH + 15;

  const nodes: PathNode[] = [];
  const edges: PathEdge[] = [];
  const colorOffset = ri(0, COLORS.length - 1);
  let chainIdx = 0;
  for (let r = 0; r < rows.length; r++) {
    for (let i = 0; i < rows[r]; i++) {
      const x = (r % 2 === 0 ? marginX + i * colW : W - marginX - i * colW) + ri(-6, 6);
      const y = 55 + r * rowH + ri(-5, 5);
      const kind: PathNode['kind'] = chainIdx === 0 ? 'start' : chainIdx === chainCount - 1 ? 'finish' : 'fill';
      const color = COLORS[(colorOffset + chainIdx * 3) % COLORS.length];
      let value: number | null = null;
      if (kind === 'start') value = startValue;
      else if (kind === 'finish') value = finishValue;
      nodes.push({ id: chainIdx, pos: { x, y }, color, value, kind });
      chainIdx++;
    }
  }
  for (let i = 0; i + 1 < nodes.length; i++) {
    edges.push({ from: i, to: i + 1, delta: 0 });
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const fills: number[] = [];
  for (let i = 1; i + 1 < nodes.length; i++) fills.push(i);
  for (const e of edges) {
    const a = byId.get(e.from)!;
    const b = byId.get(e.to)!;
    const av = a.kind === 'start' ? startValue : fillVals[a.id - 1];
    const bv = b.kind === 'start' ? startValue : b.kind === 'finish' ? finishValue : fillVals[b.id - 1];
    e.delta = bv - av;
  }

  return { level, startValue, finishValue, nodes, edges, fills, width: W, height };
}
