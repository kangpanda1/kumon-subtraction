import { useState } from 'react';
import { Child } from '../types';

const EMOJIS = ['🦊', '🐨', '🐰', '🐯', '🐼', '🦁', '🐸', '🐧', '🦄', '🐢'];

export default function ChildPicker({
  childrenList,
  onPick,
  onCreate
}: {
  childrenList: Child[];
  onPick: (id: string) => void;
  onCreate: (name: string, emoji: string) => void;
}) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-center text-2xl font-bold">Buku Latihan Pengurangan</h1>
      <p className="mt-1 text-center text-sm text-stone-500">Kelas 1 SD · pilih profil anak</p>

      {childrenList.length > 0 && (
        <div className="mt-8 space-y-3">
          {childrenList.map((c) => (
            <button
              key={c.id}
              onClick={() => onPick(c.id)}
              className="flex w-full items-center gap-4 rounded-2xl border-2 border-[#2f3e66] bg-white p-4 text-left transition hover:border-sky-300 hover:bg-sky-50"
            >
              <span className="text-4xl">{c.emoji}</span>
              <div>
                <div className="text-lg font-semibold">{c.name}</div>
                <div className="text-xs text-stone-500">{c.attempts.length} lembar dikerjakan</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl border-2 border-[#2f3e66] bg-white p-5">
        <div className="text-sm font-semibold text-stone-600">Tambah anak baru</div>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama anak"
          className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-lg outline-none focus:border-sky-400"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => setEmoji(e)}
              className={`h-11 w-11 rounded-xl text-2xl ${emoji === e ? 'bg-sky-100 ring-2 ring-sky-400' : 'bg-stone-100'}`}
            >
              {e}
            </button>
          ))}
        </div>
        <button
          className="btn-primary mt-4 w-full"
          disabled={!name.trim()}
          onClick={() => {
            onCreate(name, emoji);
            setName('');
          }}
        >
          Buat profil
        </button>
      </div>
    </div>
  );
}
