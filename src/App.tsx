import { useEffect, useMemo, useState } from 'react';
import { AppData, Attempt, Child, Worksheet, WrongAnswer } from './types';
import { loadData, newChild, saveData } from './storage';
import { nextRecommended, nextSeq, recordAttempt, todayJakarta } from './engine';
import { makeReviewWorksheet, makeWorksheet } from './generator';
import { skillById } from './curriculum';
import ChildPicker from './screens/ChildPicker';
import ChildDashboard from './screens/ChildDashboard';
import WorksheetScreen from './screens/WorksheetScreen';
import ResultScreen from './screens/ResultScreen';
import ParentDashboard from './screens/ParentDashboard';
import PathGameScreen from './screens/PathGameScreen';
import MatchGameScreen from './screens/MatchGameScreen';
import QuizGameScreen from './screens/QuizGameScreen';
import GameMenuScreen, { GameId } from './screens/GameMenuScreen';

type View = 'pick' | 'child' | 'worksheet' | 'result' | 'parent' | 'games' | 'game';
  // game dipilih disimpan di state terpisah

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [view, setView] = useState<View>(() => (loadData().children.length === 0 ? 'pick' : 'child'));
  const [worksheet, setWorksheet] = useState<Worksheet | null>(null);
  const [result, setResult] = useState<{ worksheet: Worksheet; attempt: Attempt } | null>(null);
  const [game, setGame] = useState<GameId>('path');

  useEffect(() => {
    saveData(data);
  }, [data]);

  const activeChild: Child | undefined = useMemo(
    () => data.children.find((c) => c.id === data.activeChildId) ?? data.children[0],
    [data]
  );

  const update = (fn: (d: AppData) => void) => {
    const d: AppData = JSON.parse(JSON.stringify(data));
    fn(d);
    setData(d);
  };

  const createChild = (name: string, emoji: string) => {
    update((d) => {
      const c = newChild(name, emoji);
      d.children.push(c);
      d.activeChildId = c.id;
    });
    setView('child');
  };

  const startWorksheet = (repeatSkillId?: string, repeatMode?: Worksheet['mode']) => {
    if (!activeChild) return;
    let ws: Worksheet | null = null;
    update((d) => {
      const c = d.children.find((x) => x.id === activeChild.id);
      if (!c) return;
      if (repeatSkillId && repeatMode) {
        const skill = skillById(repeatSkillId);
        if (skill) ws = makeWorksheet(skill, repeatMode, c.settings.worksheetLength, nextSeq(c, skill.stage));
      } else {
        const rec = nextRecommended(c);
        if (rec.kind === 'review') {
          const seq = nextSeq(c, 'R');
          ws = makeReviewWorksheet(c, seq, c.settings.worksheetLength);
        } else if (rec.kind === 'skill') {
          ws = makeWorksheet(rec.skill, rec.mode, c.settings.worksheetLength, nextSeq(c, rec.skill.stage));
        }
      }
    });
    if (ws) {
      setWorksheet(ws);
      setView('worksheet');
    }
  };

  const submitWorksheet = (answers: Record<string, string>, durationMs: number) => {
    if (!worksheet || !activeChild) return;
    let built: { worksheet: Worksheet; attempt: Attempt } | null = null;
    update((d) => {
      const c = d.children.find((x) => x.id === activeChild.id);
      if (!c) return;
      const wrong: WrongAnswer[] = [];
      let correct = 0;
      for (const q of worksheet.questions) {
        const raw = (answers[q.id] ?? '').trim();
        const given = raw === '' ? NaN : parseInt(raw, 10);
        if (!isNaN(given) && given === q.answer) correct++;
        else
          wrong.push({
            questionId: q.id,
            display: q.display,
            story: q.story,
            given: isNaN(given) ? -1 : given,
            answer: q.answer,
            kind: q.kind,
            fact: `${q.a}-${q.b}-${q.kind}`,
            emoji: q.emoji,
            a: q.a,
            b: q.b
          });
      }
      const total = worksheet.questions.length;
      const attempt: Attempt = {
        id: `a${Date.now()}`,
        worksheetId: worksheet.id,
        skillId: worksheet.skillId,
        stage: worksheet.stage,
        mode: worksheet.mode,
        total,
        correct,
        accuracy: Math.round((correct / total) * 100),
        durationMs,
        date: todayJakarta(),
        wrong,
        reviewedFacts: worksheet.reviewedFacts
      };
      recordAttempt(c, attempt);
      built = { worksheet, attempt };
    });
    if (built) {
      setResult(built);
      setView('result');
    }
  };

  return (
    <div className="min-h-screen">
      {view === 'pick' && (
        <ChildPicker
          childrenList={data.children}
          onPick={(id) => {
            update((d) => {
              d.activeChildId = id;
            });
            setView('child');
          }}
          onCreate={createChild}
        />
      )}

      {view === 'child' && activeChild && (
        <ChildDashboard
          child={activeChild}
          onStart={() => startWorksheet()}
          onSwitchChild={() => setView('pick')}
          onOpenParent={() => setView('parent')}
          onOpenGames={() => setView('games')}
        />
      )}

      {view === 'worksheet' && worksheet && activeChild && (
        <WorksheetScreen
          worksheet={worksheet}
          childName={activeChild.name}
          onSubmit={submitWorksheet}
          onCancel={() => setView('child')}
        />
      )}

      {view === 'result' && result && (
        <ResultScreen
          worksheet={result.worksheet}
          attempt={result.attempt}
          onHome={() => setView('child')}
          onRepeat={() => startWorksheet(result.worksheet.skillId, result.worksheet.mode)}
        />
      )}

      {view === 'games' && (
        <GameMenuScreen
          onBack={() => setView('child')}
          onPick={(g) => {
            setGame(g);
            setView('game');
          }}
        />
      )}

      {view === 'game' && game === 'path' && <PathGameScreen onBack={() => setView('games')} />}
      {view === 'game' && game === 'match' && <MatchGameScreen onBack={() => setView('games')} />}
      {view === 'game' && game === 'quiz' && <QuizGameScreen onBack={() => setView('games')} />}

      {view === 'parent' && <ParentDashboard data={data} onUpdate={update} onBack={() => setView('child')} />}
    </div>
  );
}
