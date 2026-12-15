import { useEffect, useMemo, useRef, useState } from 'react';

interface Pair {
  q: string;
  a: number;
}

interface Card {
  id: number;
  pairId: number;
  text: string;
  kind: 'q' | 'a';
}

interface MatchStats {
  wins: number;
  bestMoves: number;
}

const STATS_KEY = 'kumon-matchgame-v1';

function loadStats(): MatchStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const s = JSON.parse(raw) as MatchStats;
      return { wins: s.wins || 0, bestMoves: s.bestMoves || 0 };
    }
  } catch {
    // ignore
  }
  return { wins: 0, bestMoves: 0 };
}

function ri(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makePairs(level: 1 | 2 | 3): Pair[] {
  const cfg = {
    1: { max: 10 },
    2: { max: 20 },
    3: { max: 50 }
  }[level];
  const used = new Set<number>();
  const pairs: Pair[] = [];
  let guard = 0;
  while (pairs.length < 8 && guard < 500) {
    guard++;
    const plus = Math.random() < 0.5;
    let a = 0;
    let b = 0;
    let answer = 0;
    let q = '';
    if (plus) {
      a = ri(1, cfg.max - 1);
      b = ri(1, cfg.max - a);
      answer = a + b;
      q = `${a} + ${b}`;
    } else {
      a = ri(2, cfg.max);
      b = ri(1, a - 1);
      answer = a - b;
      q = `${a} \u2212 ${b}`;
    }
    if (used.has(answer)) continue;
    used.add(answer);
    pairs.push({ q, a: answer });
  }
  return pairs;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MatchGameScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [round, setRound] = useState(1);
  const [stats, setStats] = useState<MatchStats>(() => loadStats());
  const pairs = useMemo(() => makePairs(level), [level, round]);

  const cards = useMemo<Card[]>(() => {
    const list: Card[] = [];
    pairs.forEach((p, i) => {
      list.push({ id: i * 2, pairId: i, text: p.q, kind: 'q' });
      list.push({ id: i * 2 + 1, pairId: i, text: String(p.a), kind: 'a' });
    });
    return shuffle(list);
  }, [pairs]);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [wrongPair, setWrongPair] = useState(false);
  const lockRef = useRef(false);

  const done = matched.size === 8;

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [x, y] = flipped;
    const cx = cards.find((c) => c.id === x)!;
    const cy = cards.find((c) => c.id === y)!;
    lockRef.current = true;
    const t = setTimeout(() => {
      if (cx.pairId === cy.pairId) {
        setMatched((m) => new Set(m).add(cx.pairId));
      } else {
        setWrongPair(true);
        setTimeout(() => setWrongPair(false), 400);
      }
      setFlipped([]);
      lockRef.current = false;
      setMoves((mv) => mv + 1);
    }, 650);
    return () => clearTimeout(t);
  }, [flipped, cards]);

  useEffect(() => {
    if (!done) return;
    setStats((s) => {
      const ns: MatchStats = {
        wins: s.wins + 1,
        bestMoves: s.bestMoves === 0 ? moves : Math.min(s.bestMoves, moves)
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(ns));
      } catch {
        // ignore
      }
      return ns;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const pick = (id: number) => {
    if (lockRef.current || done) return;
    if (flipped.includes(id) || matched.has(cards.find((c) => c.id === id)!.pairId)) return;
    if (flipped.length >= 2) return;
    setFlipped((f) => [...f, id]);
  };

  const newGame = (lv: 1 | 2 | 3) => {
    setLevel(lv);
    setRound((r) => r + 1);
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setWrongPair(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="flex items-center justify-between">
        <button className="btn-soft" onClick={onBack}>
          ← Kembali
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-sky-100 px-3 py-1 font-semibold text-sky-700">Ronde #{round}</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-700">Langkah: {moves}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center">
        <div className="rounded-xl bg-emerald-500 px-4 py-2 text-lg font-extrabold text-white shadow-sm">
          🃏 Kartu Cocok
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-stone-500">
        Buka 2 kartu: soal dan jawabannya harus pasangan. Semangat yaa.. KAMU PASTI BISA!!!
      </p>

      <div className="mt-3 flex justify-center gap-2">
        {([1, 2, 3] as const).map((lv) => (
          <button
            key={lv}
            onClick={() => newGame(lv)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              level === lv
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lv === 1 ? '⭐ Mudah' : lv === 2 ? '⭐⭐ Sedang' : '⭐⭐⭐ Jago'}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.id) || matched.has(c.pairId);
          const isMatched = matched.has(c.pairId);
          return (
            <button
              key={c.id}
              onClick={() => pick(c.id)}
              className={`flex h-16 items-center justify-center rounded-xl border-2 text-lg font-extrabold shadow-sm transition active:scale-95 ${
                isMatched
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-600 opacity-60'
                  : isOpen
                    ? wrongPair
                      ? 'shake border-red-300 bg-red-50 text-red-500'
                      : 'border-sky-300 bg-white text-sky-700'
                    : 'border-stone-200 bg-gradient-to-br from-violet-400 to-fuchsia-400 text-transparent'
              }`}
            >
              {isOpen ? c.text : '?'}
            </button>
          );
        })}
      </div>

      {done && (
        <div className="mt-4 rounded-3xl border-2 border-[#2f3e66] bg-white p-4 text-center shadow-sm">
          <div className="text-4xl">🎉</div>
          <div className="mt-1 text-xl font-extrabold text-emerald-600">Yeay. KAMU HEBAT!!!</div>
          <div className="mt-1 text-sm text-stone-500">
            Selesai dalam {moves} langkah{stats.bestMoves > 0 && stats.bestMoves === moves ? ' · rekor terbaikmu!' : ''}
          </div>
          <button className="btn-primary mt-4 w-full py-3 text-lg" onClick={() => newGame(level)}>
            🔄 Main Lagi
          </button>
        </div>
      )}

      <div className="mt-3 text-center text-xs text-stone-400">
        Menang: {stats.wins} · langkah tercepat: {stats.bestMoves || '-'} · kartunya selalu diacak 🎮
      </div>
    </div>
  );
}
