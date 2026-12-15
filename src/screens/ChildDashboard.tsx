import { Child, StageId } from '../types';
import { STAGES, stageOf, stageSkills } from '../curriculum';
import {
  currentStage,
  doneToday,
  masteredCountInStage,
  nextRecommended,
  Recommendation,
  streakDays
} from '../engine';

const MODE_LABEL: Record<string, string> = {
  guided: 'Latihan Terbimbing',
  independent: 'Latihan Mandiri',
  mastery: 'Latihan Kuasi'
};

export default function ChildDashboard({
  child,
  onStart,
  onSwitchChild,
  onOpenParent,
  onOpenGames
}: {
  child: Child;
  onStart: () => void;
  onSwitchChild: () => void;
  onOpenParent: () => void;
  onOpenGames: () => void;
}) {
  const rec: Recommendation = nextRecommended(child);
  const st = currentStage(child);
  const stageDef = stageOf(st);
  const totalSkills = stageSkills(st).length;
  const mastered = masteredCountInStage(child, st);
  const streak = streakDays(child);
  const today = doneToday(child);
  const target = child.settings.dailyTarget;
  const totalDone = child.attempts.length;
  const pct = Math.min(100, Math.round((today / target) * 100));

  let nextLabel = 'Semua stage selesai!';
  if (rec.kind === 'review') nextLabel = 'Lembar Perbaikan (mengulang soal yang pernah salah)';
  else if (rec.kind === 'skill') nextLabel = `${rec.skill.name} · ${MODE_LABEL[rec.mode]}`;

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="flex items-center justify-between">
        <button className="btn-soft" onClick={onSwitchChild}>
          <span className="text-xl">{child.emoji}</span> Ganti profil
        </button>
        <button className="btn-soft" onClick={onOpenParent}>
          Orang tua
        </button>
      </div>

      <div className="mt-6 relative overflow-hidden rounded-3xl border-2 border-[#2f3e66] bg-gradient-to-b from-sky-50 to-white p-6 text-center shadow-sm">
        <img src="/img/rocket.png" alt="" className="absolute right-2 top-2 h-12 -rotate-12 opacity-90" />
        <img src="/img/robot.png" alt="Robot mascot" className="mx-auto h-24 mascot-float" />
        <div className="mt-1 text-4xl">{child.emoji}</div>
        <div className="mt-2 text-2xl font-bold">Halo, {child.name}!</div>
        <div className="mt-1 text-sm text-stone-500">
          Stage {st} · {stageDef.name}
        </div>
        <div className="mt-1 text-xs text-stone-400">{stageDef.desc}</div>

        <button className="btn-primary mt-5 w-full py-4 text-xl" onClick={onStart}>
          Mulai Belajar
        </button>
        <div className="mt-2 text-xs text-stone-500">Berikutnya: {nextLabel}</div>

        <button
          className="mt-4 w-full rounded-xl bg-amber-400 py-3 text-lg font-bold text-amber-950 shadow-sm transition hover:bg-amber-300 active:scale-[0.98]"
          onClick={onOpenGames}
        >
          🎮 Game Seru
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border-2 border-[#2f3e66] bg-white p-3">
          <div className="text-2xl font-bold text-orange-500">{totalDone}</div>
          <div className="text-[11px] text-stone-500">lembar selesai</div>
        </div>
        <div className="rounded-2xl border-2 border-[#2f3e66] bg-white p-3">
          <div className="text-2xl font-bold text-amber-500">{streak}</div>
          <div className="text-[11px] text-stone-500">hari beruntun</div>
        </div>
        <div className="rounded-2xl border-2 border-[#2f3e66] bg-white p-3">
          <div className="text-2xl font-bold text-emerald-600">
            {today}/{target}
          </div>
          <div className="text-[11px] text-stone-500">target hari ini</div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border-2 border-[#2f3e66] bg-white p-4">
        <div className="text-sm font-semibold">Progres stage {st}</div>
        <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-sky-500 transition-all"
            style={{ width: `${totalSkills === 0 ? 0 : (mastered / totalSkills) * 100}%` }}
          />
        </div>
        <div className="mt-1 text-xs text-stone-500">
          {mastered} dari {totalSkills} keterampilan dikuasai
        </div>

        <div className="mt-4 space-y-1.5">
          {STAGES.map((s) => {
            const m = masteredCountInStage(child, s.id);
            const t = stageSkills(s.id).length;
            const isCurrent = s.id === (st as StageId);
            return (
              <div key={s.id} className="flex items-center gap-2 text-xs">
                <span
                  className={`w-6 text-center font-bold ${isCurrent ? stageDef.chip : 'bg-stone-100 text-stone-500'} rounded-md px-1 py-0.5`}
                >
                  {s.id}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full rounded-full bg-stone-400" style={{ width: `${(m / t) * 100}%` }} />
                </div>
                <span className="w-8 text-right text-stone-400">
                  {m}/{t}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
