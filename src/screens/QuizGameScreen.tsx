import { useEffect, useMemo, useRef, useState } from 'react';

interface QuizItem {
  text: string;
  answer: number;
  choices: number[];
}

interface QuizStats {
  bestTime: number; // detik, terbaik dgn 0 salah
  played: number;
}

const STATS_KEY = 'kumon-quizgame-v1';

function loadStats(): QuizStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const s = JSON.parse(raw) as QuizStats;
      return { bestTime: s.bestTime || 0, played: s.played || 0 };
    }
  } catch {
    // ignore
  }
  return { bestTime: 0, played: 0 };
}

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

function makeQuiz(level: 1 | 2 | 3, count: number): QuizItem[] {
  const cfg = {
    1: { max: 10, plus: false },
    2: { max: 20, plus: false },
    3: { max: 50, plus: true }
  }[level];
  const items: QuizItem[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (items.length < count && guard < 600) {
    guard++;
    const plus = cfg.plus ? Math.random() < 0.4 : false;
    let a = 0;
    let b = 0;
    let answer = 0;
    let text = '';
    if (plus) {
      a = ri(1, cfg.max - 1);
      b = ri(1, cfg.max - a);
      answer = a + b;
      text = `${a} + ${b}`;
    } else {
      a = ri(2, cfg.max);
      b = ri(1, a - 1);
      answer = a - b;
      text = `${a} \u2212 ${b}`;
    }
    if (seen.has(text)) continue;
    seen.add(text);
    const cands = shuffle([answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, answer + 5])
      .filter((c) => c !== answer && c >= 0)
      .slice(0, 3);
    items.push({ text, answer, choices: shuffle([answer, ...cands]) });
  }
  return items;
}

export default function QuizGameScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [round, setRound] = useState(1);
  const [stats, setStats] = useState<QuizStats>(() => loadStats());
  const items = useMemo(() => makeQuiz(level, 10), [level, round]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongList, setWrongList] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(Date.now());
  const lockRef = useRef(false);

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => clearInterval(t);
  }, [done, round]);

  useEffect(() => {
    if (!done) return;
    setStats((s) => {
      const clean = wrongList.length === 0;
      const ns: QuizStats = {
        bestTime: clean && (s.bestTime === 0 || elapsed < s.bestTime) ? elapsed : s.bestTime,
        played: s.played + 1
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

  const pick = (c: number) => {
    if (lockRef.current || done || picked !== null) return;
    lockRef.current = true;
    setPicked(c);
    const right = c === items[idx].answer;
    if (right) setCorrectCount((n) => n + 1);
    else setWrongList((w) => [...w, items[idx].text]);
    setTimeout(() => {
      if (idx + 1 >= items.length) {
        setDone(true);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
      lockRef.current = false;
    }, 700);
  };

  const stars = wrongList.length === 0 ? (elapsed <= 60 ? 3 : 2) : wrongList.length <= 2 ? 2 : 1;

  const newGame = (lv: 1 | 2 | 3) => {
    setLevel(lv);
    setRound((r) => r + 1);
    setIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setWrongList([]);
    setDone(false);
    setElapsed(0);
    startRef.current = Date.now();
  };

  const item = items[idx];

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="flex items-center justify-between">
        <button className="btn-soft" onClick={onBack}>
          ← Kembali
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-sky-100 px-3 py-1 font-semibold text-sky-700">
            Soal {Math.min(idx + 1, 10)}/10
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-700">⏱ {elapsed}s</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center">
        <div className="rounded-xl bg-rose-500 px-4 py-2 text-lg font-extrabold text-white shadow-sm">
          ⚡ Kuis Kilat
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-stone-500">
        10 soal cepat, pilih jawabannya. Semangat yaa.. KAMU PASTI BISA!!!
      </p>

      <div className="mt-3 flex justify-center gap-2">
        {([1, 2, 3] as const).map((lv) => (
          <button
            key={lv}
            onClick={() => newGame(lv)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              level === lv
                ? 'bg-rose-600 text-white shadow-sm'
                : 'border border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lv === 1 ? '⭐ Mudah' : lv === 2 ? '⭐⭐ Sedang' : '⭐⭐⭐ Jago'}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-3xl border-2 border-[#2f3e66] bg-white p-6 shadow-sm">
        {done ? (
          <div className="text-center">
            <div className="text-5xl">{'⭐'.repeat(stars)}</div>
            <div className="mt-2 text-xl font-extrabold text-rose-500">Yeay. KAMU HEBAT!!!</div>
            <div className="mt-1 text-sm text-stone-500">
              {correctCount}/10 benar dalam {elapsed} detik
              {wrongList.length > 0 && (
                <div className="mt-1 text-xs text-stone-400">
                  Yang perlu diulang: {wrongList.slice(0, 3).join(', ')}
                  {wrongList.length > 3 ? ', dst' : ''}
                </div>
              )}
            </div>
            <button className="btn-primary mt-4 w-full py-3 text-lg" onClick={() => newGame(level)}>
              🔄 Lagi!
            </button>
          </div>
        ) : (
          <div>
            <div className="text-center text-6xl font-extrabold text-stone-800">{item.text}</div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {item.choices.map((c) => {
                const isPicked = picked === c;
                const isAnswer = c === item.answer;
                let cls = 'bg-stone-100 text-stone-700 hover:bg-stone-200';
                if (picked !== null) {
                  if (isAnswer) cls = 'bg-emerald-500 text-white';
                  else if (isPicked) cls = 'bg-red-400 text-white shake';
                  else cls = 'bg-stone-100 text-stone-400';
                }
                return (
                  <button
                    key={c}
                    onClick={() => pick(c)}
                    className={`rounded-2xl py-5 text-3xl font-extrabold shadow-sm transition active:scale-95 ${cls}`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 text-center text-xs text-stone-400">
        Dimainkan: {stats.played}× · waktu tercepat tanpa salah: {stats.bestTime ? `${stats.bestTime}s` : '-'} · soal selalu acak ⚡
      </div>
    </div>
  );
}
