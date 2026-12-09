import { useMemo, useState } from 'react';
import { Question, Worksheet, WorksheetMode } from '../types';

const MODE_CHIP: Record<WorksheetMode, string> = {
  guided: 'bg-sky-100 text-sky-700',
  independent: 'bg-amber-100 text-amber-700',
  mastery: 'bg-emerald-100 text-emerald-700'
};
const MODE_NAME: Record<WorksheetMode, string> = {
  guided: 'Terbimbing',
  independent: 'Mandiri',
  mastery: 'Kuasi'
};

export default function WorksheetScreen({
  worksheet,
  childName,
  onSubmit,
  onCancel
}: {
  worksheet: Worksheet;
  childName: string;
  onSubmit: (answers: Record<string, string>, durationMs: number) => void;
  onCancel: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState<string>(worksheet.questions[0]?.id ?? '');
  const startedAt = useMemo(() => Date.now(), [worksheet.id]);
  const useChoice = worksheet.mode === 'guided';

  const answeredCount = worksheet.questions.filter((q) => (answers[q.id] ?? '') !== '').length;
  const allAnswered = answeredCount === worksheet.questions.length;

  const setAnswer = (id: string, val: string) => setAnswers((p) => ({ ...p, [id]: val }));

  const pressDigit = (d: string) => {
    if (!activeId) return;
    const cur = answers[activeId] ?? '';
    if (cur.length >= 3) return;
    setAnswer(activeId, cur + d);
  };
  const pressBack = () => {
    if (!activeId) return;
    setAnswer(activeId, (answers[activeId] ?? '').slice(0, -1));
  };

  const goNext = () => {
    const idx = worksheet.questions.findIndex((q) => q.id === activeId);
    const nextQ = worksheet.questions.slice(idx + 1).find((q) => (answers[q.id] ?? '') === '');
    if (nextQ) setActiveId(nextQ.id);
  };

  const dateStr = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long' }).format(new Date());

  return (
    <div className="mx-auto max-w-xl px-4 pb-40 pt-5">
      <div className="flex items-center justify-between">
        <button className="btn-soft" onClick={onCancel}>
          ← Kembali
        </button>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${MODE_CHIP[worksheet.mode]}`}>
          {MODE_NAME[worksheet.mode]}
        </span>
      </div>

      <div className="mt-4 rounded-3xl border border-stone-300 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-stone-800 pb-3">
          <div className="text-sm">
            <span className="font-semibold">Nama:</span> {childName}
          </div>
          <div className="text-sm">
            <span className="font-semibold">Tanggal:</span> {dateStr}
          </div>
          <div className="text-sm font-bold tracking-wide">Lembar: {worksheet.id}</div>
        </div>

        <div className="pt-2 text-center">
          <div className="text-lg font-bold">{worksheet.title}</div>
          <div className="text-xs text-stone-500">
            {answeredCount}/{worksheet.questions.length} soal terjawab
          </div>
        </div>

        {worksheet.example && (
          <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3 text-center text-sm text-sky-800">
            Contoh: <span className="font-bold">{worksheet.example}</span>
          </div>
        )}

        <ol className="mt-5 space-y-8">
          {worksheet.questions.map((q: Question, i: number) => {
            const active = q.id === activeId;
            return (
              <li key={q.id} className={active ? 'rounded-2xl bg-sky-50/60 p-3 -m-3 ring-1 ring-sky-200' : ''}>
                <div className="flex gap-3">
                  <span className="mt-1 w-6 shrink-0 text-right text-lg font-semibold text-stone-400">{i + 1}.</span>
                  <div className="min-w-0 flex-1">
                    {q.story ? (
                      <p className="text-base leading-relaxed">{q.story}</p>
                    ) : null}
                    {q.hint && <p className="mt-1 text-sm text-sky-700">💡 {q.hint}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-3xl font-semibold tabular-nums sm:text-4xl">
                      {q.story && (
                        <span className="text-2xl">
                          {q.display.split(' = ')[0]} =
                        </span>
                      )}
                      {!q.story && <span className="tracking-wide">{q.display.split(' = ')[0]} =</span>}
                      <button
                        className="answer-box"
                        onClick={() => setActiveId(q.id)}
                        aria-label={`jawaban soal ${i + 1}`}
                      >
                        {answers[q.id] ?? ''}
                      </button>
                    </div>
                    {useChoice && !q.story && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {q.choices.map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              setAnswer(q.id, String(c));
                              setActiveId(q.id);
                            }}
                            className={`h-14 w-14 rounded-xl border-2 text-2xl font-bold transition ${
                              answers[q.id] === String(c)
                                ? 'border-sky-500 bg-sky-500 text-white'
                                : 'border-stone-200 bg-white text-stone-700 hover:border-sky-300'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-xl px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid flex-1 grid-cols-6 gap-1.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                <button
                  key={d}
                  onClick={() => pressDigit(d)}
                  className="h-11 rounded-lg border border-stone-300 bg-white text-lg font-semibold active:bg-stone-100"
                >
                  {d}
                </button>
              ))}
            </div>
            <button onClick={pressBack} className="h-11 rounded-lg border border-stone-300 px-3 font-semibold active:bg-stone-100">
              ⌫
            </button>
            <button onClick={goNext} className="h-11 rounded-lg border border-stone-300 px-3 font-semibold active:bg-stone-100">
              ↓
            </button>
          </div>
          <button
            className="btn-primary mt-2 w-full"
            disabled={!allAnswered}
            onClick={() => onSubmit(answers, Date.now() - startedAt)}
          >
            {allAnswered ? 'Selesai & Periksa' : `Jawab semua dulu (${answeredCount}/${worksheet.questions.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}
