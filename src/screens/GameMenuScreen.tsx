export type GameId = 'path' | 'match' | 'quiz';

const GAMES: { id: GameId; emoji: string; name: string; desc: string; bg: string }[] = [
  {
    id: 'path',
    emoji: '🏁',
    name: 'Game Menghitung',
    desc: 'Ikuti jalur panah +/− dari Start sampai Finish',
    bg: 'from-orange-400 to-amber-400'
  },
  {
    id: 'match',
    emoji: '🃏',
    name: 'Kartu Cocok',
    desc: 'Buka 2 kartu: pasangkan soal dengan jawabannya',
    bg: 'from-emerald-400 to-teal-400'
  },
  {
    id: 'quiz',
    emoji: '⚡',
    name: 'Kuis Kilat',
    desc: '10 soal cepat, kejar waktu dan bintang 3',
    bg: 'from-rose-400 to-pink-400'
  }
];

export default function GameMenuScreen({ onBack, onPick }: { onBack: () => void; onPick: (g: GameId) => void }) {
  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <button className="btn-soft" onClick={onBack}>
        ← Kembali
      </button>

      <div className="mt-5 flex items-center justify-center gap-2">
        <img src="/img/robot.png" alt="" className="h-14 mascot-float" />
        <div className="text-2xl font-extrabold">Game Seru</div>
        <img src="/img/rocket.png" alt="" className="h-12 rotate-12" />
      </div>
      <p className="mt-1 text-center text-xs text-stone-500">
        Latihan sambil main. Semangat yaa.. KAMU PASTI BISA!!!
      </p>

      <div className="mt-5 space-y-3">
        {GAMES.map((g) => (
          <button
            key={g.id}
            onClick={() => onPick(g.id)}
            className={`flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r ${g.bg} p-4 text-left text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]`}
          >
            <span className="text-4xl">{g.emoji}</span>
            <span>
              <span className="block text-lg font-extrabold">{g.name}</span>
              <span className="block text-xs text-white/85">{g.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 text-center text-xs text-stone-400">Tiap game angkanya selalu acak, jadi gak ada habisnya 🎲</div>
    </div>
  );
}
