import { Attempt, Worksheet } from '../types';
import { explain } from '../generator';

export default function ResultScreen({
  worksheet,
  attempt,
  onHome,
  onRepeat
}: {
  worksheet: Worksheet;
  attempt: Attempt;
  onHome: () => void;
  onRepeat: () => void;
}) {
  const acc = attempt.accuracy;
  const min = Math.floor(attempt.durationMs / 60000);
  const sec = Math.floor((attempt.durationMs % 60000) / 1000);
  const verdict =
    acc >= 90
      ? 'Hebat! Kamu sudah siap naik tingkat. 🎉'
      : acc >= 70
      ? 'Bagus! Ulangi lagi supaya makin lancar.'
      : 'Tidak apa-apa, ayo berlatih lagi pelan-pelan.';

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="rounded-3xl border-2 border-[#2f3e66] bg-white p-6 text-center shadow-sm">
        <img src="/img/dino.png" alt="Dino" className="mx-auto h-20 boing" />
        <div className="text-sm font-semibold text-stone-500">Lembar {worksheet.id} · {worksheet.title}</div>
        <div className="mt-3 text-6xl font-black text-orange-500">
          {attempt.correct}
          <span className="text-2xl text-stone-400">/{attempt.total}</span>
        </div>
        <div className="mt-1 text-lg font-semibold">Akurasi {acc}%</div>
        <div className="text-xs text-stone-500">
          waktu {min} mnt {sec} dtk
        </div>
        <div className="mt-3 text-base">{verdict}</div>
      </div>

      {attempt.wrong.length > 0 && (
        <div className="mt-4 rounded-3xl border-2 border-[#2f3e66] bg-white p-5">
          <div className="text-sm font-bold text-stone-700">Ayo pelajari yang salah ({attempt.wrong.length})</div>
          <div className="mt-3 space-y-4">
            {attempt.wrong.map((w) => (
              <div key={w.questionId} className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>{w.story ? w.display : w.display}</span>
                  <span className="text-sm">
                    jawabanmu <span className="font-bold text-rose-600">{w.given < 0 ? '—' : w.given}</span> · benar{' '}
                    <span className="font-bold text-emerald-600">{w.answer}</span>
                  </span>
                </div>
                {w.story && <p className="mt-1 text-sm text-stone-600">{w.story}</p>}
                <p className="mt-1 text-sm text-stone-700">💡 {explain({ ...emptyQ, ...pickQ(w) })}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 flex gap-3">
        <button className="btn-primary flex-1" onClick={onHome}>
          Kembali ke Beranda
        </button>
        <button className="btn-soft" onClick={onRepeat}>
          Ulangi skill ini
        </button>
      </div>
    </div>
  );
}

function pickQ(w: Attempt['wrong'][number]) {
  return {
    kind: w.kind,
    a: w.a,
    b: w.b,
    answer: w.answer,
    display: w.display,
    story: w.story,
    emoji: w.emoji
  };
}

const emptyQ = { id: 'x', choices: [] as number[] };
