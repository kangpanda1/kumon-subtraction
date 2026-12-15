import { useState } from 'react';
import { AppData, Child, StageId } from '../types';
import { SKILLS, STAGES, skillById, stageOf, stageSkills } from '../curriculum';
import { currentStage, MASTERY_ACC } from '../engine';

const MODE_NAME: Record<string, string> = {
  guided: 'Terbimbing',
  independent: 'Mandiri',
  mastery: 'Kuasi'
};

export default function ParentDashboard({
  data,
  onUpdate,
  onBack
}: {
  data: AppData;
  onUpdate: (fn: (d: AppData) => void) => void;
  onBack: () => void;
}) {
  const child = data.children.find((c) => c.id === data.activeChildId) ?? data.children[0];
  const [newName, setNewName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!child) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <button className="btn-soft" onClick={onBack}>
          ← Kembali
        </button>
        <div className="mt-6 rounded-2xl border-2 border-[#2f3e66] bg-white p-5">
          <div className="font-semibold">Tambah profil anak dulu</div>
          <div className="mt-2 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama anak"
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-sky-400"
            />
            <button
              className="btn-primary !px-4 !py-2"
              disabled={!newName.trim()}
              onClick={() => {
                onUpdate((d) => {
                  const c: Child = {
                    id: `c${Date.now()}`,
                    name: newName.trim(),
                    emoji: '🦊',
                    createdAt: Date.now(),
                    attempts: [],
                    mistakes: {},
                    stageCounters: {},
                    skillProgress: {},
                    dailyLog: {},
                    settings: { worksheetLength: 10, masteryStreak: 2, dailyTarget: 2 },
                    unlockedOverride: []
                  };
                  d.children.push(c);
                  d.activeChildId = c.id;
                });
                setNewName('');
              }}
            >
              Buat
            </button>
          </div>
        </div>
      </div>
    );
  }

  const accByStage = STAGES.map((s) => {
    const atts = child.attempts.filter((a) => a.stage === s.id && a.skillId !== 'review');
    const total = atts.reduce((x, a) => x + a.total, 0);
    const correct = atts.reduce((x, a) => x + a.correct, 0);
    return { stage: s, attempts: atts.length, acc: total ? Math.round((correct / total) * 100) : null };
  });

  const topMistakes = Object.values(child.mistakes)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const weakSkills = SKILLS.map((sk) => {
    const atts = child.attempts.filter((a) => a.skillId === sk.id);
    if (atts.length === 0) return null;
    const last = child.skillProgress[sk.id];
    return { sk, attempts: atts.length, lastAcc: last?.lastAccuracy ?? 0, mastered: last?.mastered ?? false };
  })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => a.lastAcc - b.lastAcc);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <button className="btn-soft" onClick={onBack}>
        ← Kembali
      </button>
      <h1 className="mt-4 text-2xl font-bold">Dashboard Orang Tua</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {data.children.map((c) => (
          <button
            key={c.id}
            onClick={() =>
              onUpdate((d) => {
                d.activeChildId = c.id;
              })
            }
            className={`rounded-xl border px-3 py-2 text-sm font-medium ${
              c.id === child.id ? 'border-sky-400 bg-sky-50 text-sky-700' : 'border-stone-200 bg-white'
            }`}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border-2 border-[#2f3e66] bg-white p-5">
        <div className="flex flex-wrap items-end gap-2">
          <div className="text-lg font-bold">
            {child.emoji} {child.name}
          </div>
          <span className="text-sm text-stone-500">stage {currentStage(child)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <Stat label="lembar selesai" value={String(child.attempts.length)} />
          <Stat
            label="akurasi keseluruhan"
            value={
              child.attempts.length
                ? `${Math.round(
                    (child.attempts.reduce((x, a) => x + a.correct, 0) /
                      Math.max(1, child.attempts.reduce((x, a) => x + a.total, 0))) *
                      100
                  )}%`
                : '-'
            }
          />
          <Stat label="target harian" value={`${child.settings.dailyTarget} lembar`} />
          <Stat label="panjang lembar" value={`${child.settings.worksheetLength} soal`} />
        </div>
      </div>

      <Section title="Riwayat lembar (20 terakhir)">
        {child.attempts.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada lembar yang dikerjakan.</p>
        ) : (
          <div className="space-y-2">
            {child.attempts.slice(0, 20).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border-2 border-[#2f3e66] bg-stone-50 px-3 py-2 text-sm">
                <div>
                  <span className="font-semibold">{a.worksheetId}</span>{' '}
                  <span className="text-stone-500">
                    {a.skillId === 'review' ? 'Perbaikan' : skillById(a.skillId)?.name ?? a.skillId} · {MODE_NAME[a.mode]}
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className={`font-bold ${
                      a.accuracy >= MASTERY_ACC ? 'text-emerald-600' : a.accuracy >= 70 ? 'text-amber-600' : 'text-rose-600'
                    }`}
                  >
                    {a.correct}/{a.total} ({a.accuracy}%)
                  </span>
                  <div className="text-[11px] text-stone-400">{a.date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Akurasi per stage">
        <div className="space-y-2">
          {accByStage.map(({ stage, attempts, acc }) => (
            <div key={stage.id} className="flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 font-medium">
                {stage.id} · {stageOf(stage.id as StageId).name.split(' ').slice(0, 2).join(' ')}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-stone-100">
                <div
                  className={`h-full rounded-full ${acc === null ? 'bg-stone-200' : acc >= 90 ? 'bg-emerald-500' : acc >= 70 ? 'bg-amber-400' : 'bg-rose-400'}`}
                  style={{ width: `${acc ?? 0}%` }}
                />
              </div>
              <span className="w-24 shrink-0 text-right text-stone-500">
                {acc === null ? 'belum mulai' : `${acc}% (${attempts} lembar)`}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Konsep yang perlu perhatian">
        {weakSkills.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada data.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {weakSkills.slice(0, 5).map(({ sk, attempts, lastAcc, mastered }) => (
              <div key={sk.id} className="flex items-center justify-between rounded-xl border-2 border-[#2f3e66] bg-stone-50 px-3 py-2">
                <span>
                  <span className="font-semibold">{sk.id}</span> {sk.name}
                </span>
                <span className={mastered ? 'text-emerald-600' : lastAcc < 70 ? 'text-rose-600' : 'text-amber-600'}>
                  {mastered ? 'dikuasai' : `${lastAcc}% · ${attempts} lembar`}
                </span>
              </div>
            ))}
          </div>
        )}
        {topMistakes.length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-semibold text-stone-500">Soal yang paling sering salah</div>
            <div className="mt-1 flex flex-wrap gap-2">
              {topMistakes.map((m) => (
                <span key={`${m.a}-${m.b}-${m.kind}`} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                  {m.kind === 'missing-sub'
                    ? `${m.a} - ? = ${m.a - m.b}`
                    : m.kind === 'missing-min'
                    ? `? - ${m.b} = ${m.a - m.b}`
                    : `${m.a} - ${m.b}`}{' '}
                  ×{m.count}
                </span>
              ))}
            </div>
          </div>
        )}
      </Section>

      <Section title="Pengaturan latihan">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            <span className="font-medium">Jumlah soal per lembar</span>
            <select
              value={child.settings.worksheetLength}
              onChange={(e) =>
                onUpdate((d) => {
                  const c = d.children.find((x) => x.id === child.id);
                  if (c) c.settings.worksheetLength = Number(e.target.value);
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
            >
              {[10, 15, 20].map((n) => (
                <option key={n} value={n}>
                  {n} soal
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium">Lembar lulus beruntun</span>
            <select
              value={child.settings.masteryStreak}
              onChange={(e) =>
                onUpdate((d) => {
                  const c = d.children.find((x) => x.id === child.id);
                  if (c) c.settings.masteryStreak = Number(e.target.value);
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
            >
              {[1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n}× ≥90% untuk kuasi
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium">Target harian</span>
            <select
              value={child.settings.dailyTarget}
              onChange={(e) =>
                onUpdate((d) => {
                  const c = d.children.find((x) => x.id === child.id);
                  if (c) c.settings.dailyTarget = Number(e.target.value);
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} lembar/hari
                </option>
              ))}
            </select>
          </label>
        </div>
      </Section>

      <Section title="Kontrol stage">
        <div className="flex flex-wrap gap-2">
          <button
            className="btn-soft"
            onClick={() =>
              onUpdate((d) => {
                const c = d.children.find((x) => x.id === child.id);
                if (c) c.unlockedOverride = SKILLS.map((s) => s.id);
              })
            }
          >
            Buka semua stage
          </button>
          <button
            className="btn-soft"
            onClick={() =>
              onUpdate((d) => {
                const c = d.children.find((x) => x.id === child.id);
                if (c) c.unlockedOverride = [];
              })
            }
          >
            Kunci ulang sesuai progres
          </button>
          <button
            className="btn-soft !border-rose-200 !text-rose-600"
            onClick={() => setConfirmReset(true)}
          >
            Reset progres {child.name}
          </button>
        </div>
        {confirmReset && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm">
            Yakin reset semua progres {child.name}? Riwayat, kesalahan, dan stage kembali ke awal.
            <div className="mt-2 flex gap-2">
              <button
                className="btn-soft !border-rose-300 !text-rose-700"
                onClick={() => {
                  onUpdate((d) => {
                    const c = d.children.find((x) => x.id === child.id);
                    if (c) {
                      c.attempts = [];
                      c.mistakes = {};
                      c.stageCounters = {};
                      c.skillProgress = {};
                      c.dailyLog = {};
                      c.unlockedOverride = [];
                      c.lastReviewDate = undefined;
                    }
                  });
                  setConfirmReset(false);
                }}
              >
                Ya, reset
              </button>
              <button className="btn-soft" onClick={() => setConfirmReset(false)}>
                Batal
              </button>
            </div>
          </div>
        )}
      </Section>

      <Section title="Stage saat ini">
        <div className="space-y-2 text-sm">
          {stageSkills(currentStage(child) as StageId).map((sk) => {
            const p = child.skillProgress[sk.id];
            return (
              <div key={sk.id} className="flex items-center justify-between rounded-xl border-2 border-[#2f3e66] bg-stone-50 px-3 py-2">
                <span>
                  <span className="font-semibold">{sk.id}</span> {sk.name}
                </span>
                <span className={p?.mastered ? 'text-emerald-600' : 'text-stone-500'}>
                  {p?.mastered ? 'dikuasai ✓' : p ? `${p.lastAccuracy}%` : 'belum mulai'}
                </span>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-stone-50 p-3">
      <div className="text-xl font-bold text-stone-800">{value}</div>
      <div className="text-[11px] text-stone-500">{label}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-2xl border-2 border-[#2f3e66] bg-white p-5">
      <div className="mb-3 text-sm font-bold uppercase tracking-wide text-stone-500">{title}</div>
      {children}
    </div>
  );
}
