import { useMemo, useState } from 'react';
import { makePathPuzzle, PathPuzzle } from '../games/pathPuzzle';

interface GameStats {
  solved: number;
  streak: number;
  best: number;
}

const STATS_KEY = 'kumon-pathgame-v1';

function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const s = JSON.parse(raw) as GameStats;
      return { solved: s.solved || 0, streak: s.streak || 0, best: s.best || 0 };
    }
  } catch {
    // ignore
  }
  return { solved: 0, streak: 0, best: 0 };
}

const DECOR = ['✂️', '🔺', '➗', '❌', '🟄', '📐', '✏️', '🧩', '⭐', '🎨'];

function label(d: number): string {
  return d >= 0 ? `+${d}` : `-${Math.abs(d)}`;
}

export default function PathGameScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [puzzle, setPuzzle] = useState<PathPuzzle>(() => makePathPuzzle(1));
  const [input, setInput] = useState('');
  const [wrongTries, setWrongTries] = useState(0);
  const [shake, setShake] = useState(0);
  const [puzzleNo, setPuzzleNo] = useState(1);
  const [hadWrong, setHadWrong] = useState(false);
  const [stats, setStats] = useState<GameStats>(() => loadStats());
  const [done, setDone] = useState(false);

  const activeId = useMemo(() => {
    if (done) return -1;
    const n = puzzle.nodes.find((x) => x.kind === 'fill' && x.value === null);
    return n ? n.id : -1;
  }, [puzzle, done]);

  const activeNode = activeId >= 0 ? puzzle.nodes[activeId] : null;
  const inEdge = activeNode ? puzzle.edges.find((e) => e.to === activeNode.id) ?? null : null;
  const prevValue = (() => {
    if (!inEdge) return null;
    const from = puzzle.nodes[inEdge.from];
    if (from.kind === 'start') return puzzle.startValue;
    return from.value;
  })();

  const finish = () => {
    const s: GameStats = {
      solved: stats.solved + 1,
      streak: hadWrong ? 0 : stats.streak + 1,
      best: hadWrong ? stats.best : Math.max(stats.best, stats.streak + 1)
    };
    setStats(s);
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(s));
    } catch {
      // ignore
    }
    setDone(true);
    setInput('');
  };

  const afterFill = (filledId: number) => {
    const remaining = puzzle.nodes.filter((x) => x.kind === 'fill' && x.value === null && x.id !== filledId);
    if (remaining.length === 0) finish();
  };

  const submit = () => {
    if (!activeNode || !inEdge || prevValue === null) return;
    const raw = input.trim();
    if (raw === '') return;
    const given = parseInt(raw, 10);
    const expected = prevValue + inEdge.delta;
    if (given === expected) {
      setPuzzle((p) => {
        const nodes = p.nodes.slice();
        nodes[activeNode.id] = { ...nodes[activeNode.id], value: expected };
        return { ...p, nodes };
      });
      setInput('');
      setWrongTries(0);
      afterFill(activeNode.id);
    } else {
      setWrongTries((w) => w + 1);
      setHadWrong(true);
      setShake((s) => s + 1);
      setInput('');
    }
  };

  const reveal = () => {
    if (!activeNode || !inEdge || prevValue === null) return;
    setPuzzle((p) => {
      const nodes = p.nodes.slice();
      nodes[activeNode.id] = { ...nodes[activeNode.id], value: prevValue + inEdge.delta };
      return { ...p, nodes };
    });
    setInput('');
    setWrongTries(0);
    setHadWrong(true);
    afterFill(activeNode.id);
  };

  const newPuzzle = (lv: 1 | 2 | 3) => {
    setLevel(lv);
    setPuzzle(makePathPuzzle(lv));
    setInput('');
    setWrongTries(0);
    setHadWrong(false);
    setDone(false);
    setPuzzleNo((n) => n + 1);
  };

  const decor = useMemo(
    () =>
      DECOR.slice(0, 6).map((d, i) => ({
        emoji: d,
        top: `${8 + ((i * 37) % 80)}%`,
        left: i % 2 === 0 ? `${2 + ((i * 13) % 8)}%` : `${90 - ((i * 7) % 8)}%`
      })),
    []
  );

  const arrowId = `pgarrow-${puzzleNo}`;

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="flex items-center justify-between">
        <button className="btn-soft" onClick={onBack}>
          ← Kembali
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-sky-100 px-3 py-1 font-semibold text-sky-700">Puzzle #{puzzleNo}</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-700">
            🔥 {stats.streak} · best {stats.best}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center">
        <div className="rounded-xl bg-orange-400 px-4 py-2 text-lg font-extrabold text-white shadow-sm">
          🏁 Game Menghitung
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-stone-500">
        Isilah lingkaran kosong satu per satu, mulai dari Start. Semangat yaa.. KAMU PASTI BISA!!!
      </p>

      <div className="mt-3 flex justify-center gap-2">
        {([1, 2, 3] as const).map((lv) => (
          <button
            key={lv}
            onClick={() => newPuzzle(lv)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              level === lv
                ? 'bg-sky-600 text-white shadow-sm'
                : 'border border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lv === 1 ? '⭐ Mudah' : lv === 2 ? '⭐⭐ Sedang' : '⭐⭐⭐ Jago'}
          </button>
        ))}
      </div>

      <div className="relative mt-3 overflow-hidden rounded-3xl border-4 border-teal-500 bg-teal-500 p-2 shadow-sm">
        {decor.map((d, i) => (
          <span
            key={i}
            className="pointer-events-none absolute select-none text-lg opacity-70"
            style={{ top: d.top, left: d.left }}
          >
            {d.emoji}
          </span>
        ))}
        <div className="rounded-2xl bg-white p-2">
          <svg viewBox={`0 0 ${puzzle.width} ${puzzle.height}`} className="w-full">
            <defs>
              <marker id={arrowId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 z" fill="#334155" />
              </marker>
            </defs>
            {puzzle.edges.map((e) => {
              const a = puzzle.nodes[e.from].pos;
              const b = puzzle.nodes[e.to].pos;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              const sx = a.x + (dx / len) * 30;
              const sy = a.y + (dy / len) * 30;
              const ex = b.x - (dx / len) * 32;
              const ey = b.y - (dy / len) * 32;
              const mx = (sx + ex) / 2;
              const my = (sy + ey) / 2;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <line
                    x1={sx}
                    y1={sy}
                    x2={ex}
                    y2={ey}
                    stroke="#334155"
                    strokeWidth="2.5"
                    markerEnd={`url(#${arrowId})`}
                  />
                  <text
                    x={mx}
                    y={my - 6}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="700"
                    fill="#0f172a"
                    stroke="#ffffff"
                    strokeWidth="5"
                    paintOrder="stroke"
                  >
                    {label(e.delta)}
                  </text>
                </g>
              );
            })}
            {puzzle.nodes.map((n) => {
              if (n.kind === 'start') {
                return (
                  <g key={n.id}>
                    <text x={n.pos.x} y={n.pos.y - 34} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                      🏁 Start
                    </text>
                    <rect x={n.pos.x - 24} y={n.pos.y - 24} width="48" height="48" rx="10" fill="#1e293b" />
                    <text x={n.pos.x} y={n.pos.y + 8} textAnchor="middle" fontSize="24" fontWeight="800" fill="#ffffff">
                      {n.value}
                    </text>
                  </g>
                );
              }
              if (n.kind === 'finish') {
                return (
                  <g key={n.id}>
                    <text x={n.pos.x} y={n.pos.y + 48} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                      🏁 Finish
                    </text>
                    <circle cx={n.pos.x} cy={n.pos.y} r="26" fill="#1e293b" />
                    <text x={n.pos.x} y={n.pos.y + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#ffffff">
                      {n.value}
                    </text>
                  </g>
                );
              }
              const isActive = n.id === activeId;
              const filled = n.value !== null;
              return (
                <g key={n.id} className={filled ? 'pop' : undefined}>
                  {isActive && (
                    <circle
                      cx={n.pos.x}
                      cy={n.pos.y}
                      r="33"
                      fill="none"
                      stroke={n.color}
                      strokeWidth="3"
                      strokeDasharray="6 5"
                      className="pg-pulse"
                    />
                  )}
                  <circle cx={n.pos.x} cy={n.pos.y} r="26" fill="#ffffff" stroke={n.color} strokeWidth="4" />
                  <text
                    x={n.pos.x}
                    y={n.pos.y + 8}
                    textAnchor="middle"
                    fontSize={filled ? '22' : '20'}
                    fontWeight="800"
                    fill={filled ? n.color : '#94a3b8'}
                  >
                    {filled ? n.value : '?'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
        {done ? (
          <div className="text-center">
            <div className="text-4xl">🎉</div>
            <div className="mt-1 text-xl font-extrabold text-orange-500">Yeay. KAMU HEBAT!!!</div>
            <div className="mt-1 text-sm text-stone-500">
              {hadWrong ? 'Puzzle selesai. Coba streak tanpa salah ya!' : 'Lengkap tanpa salah. Lanjut!'}
            </div>
            <button className="btn-primary mt-4 w-full py-3 text-lg" onClick={() => newPuzzle(level)}>
              🔄 Puzzle Baru
            </button>
          </div>
        ) : activeNode && inEdge && prevValue !== null ? (
          <div>
            <div className="text-center text-sm text-stone-500">
              {prevValue} {inEdge.delta >= 0 ? '+' : '\u2212'} {Math.abs(inEdge.delta)} = ?
            </div>
            <div key={`in${shake}`} className={`mt-1 text-center text-5xl font-extrabold text-sky-700 ${shake ? 'shake' : ''}`}>
              {input === '' ? '?' : input}
            </div>
            {wrongTries >= 2 && (
              <div className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm text-amber-700">
                Coba hitung lagi pelan-pelan: mulai dari {prevValue}, {inEdge.delta >= 0 ? `tambah ${inEdge.delta}` : `kurang ${Math.abs(inEdge.delta)}`}.
              </div>
            )}
            {wrongTries >= 4 && (
              <button className="mt-2 w-full rounded-xl border border-stone-300 py-2 text-sm text-stone-500" onClick={reveal}>
                Lihat jawaban
              </button>
            )}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <button
                  key={d}
                  className="rounded-xl bg-stone-100 py-3 text-2xl font-bold text-stone-700 transition hover:bg-stone-200 active:scale-95"
                  onClick={() => setInput((s) => (s.length < 3 ? s + d : s))}
                >
                  {d}
                </button>
              ))}
              <button
                className="rounded-xl bg-stone-200 py-3 text-xl font-bold text-stone-600 transition active:scale-95"
                onClick={() => setInput((s) => s.slice(0, -1))}
              >
                ⌫
              </button>
              <button
                className="rounded-xl bg-stone-100 py-3 text-2xl font-bold text-stone-700 transition hover:bg-stone-200 active:scale-95"
                onClick={() => setInput((s) => (s.length < 3 ? s + '0' : s))}
              >
                0
              </button>
              <button className="rounded-xl bg-sky-600 py-3 text-xl font-bold text-white transition active:scale-95" onClick={submit}>
                ✓
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-3 text-center text-xs text-stone-400">
        Total puzzle selesai: {stats.solved} · angka selalu acak, jadi gamenya gak habis-habis 🎮
      </div>
    </div>
  );
}
