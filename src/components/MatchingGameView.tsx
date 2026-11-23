import { useEffect, useState } from 'react';
import { Flame, RefreshCw, Timer, Trophy } from 'lucide-react';
import { TermItem } from '../types';
import { shuffle } from '../utils/storage';

interface MatchingGameViewProps {
  terms: TermItem[];
  onRecordResult: (termId: string, correct: boolean) => void;
}

interface MatchCard {
  key: string;
  termId: string;
  kind: 'term' | 'def';
  text: string;
}

const PAIR_COUNT = 6;

function buildRound(pool: TermItem[]): MatchCard[] {
  const chosen = shuffle(pool).slice(0, Math.min(PAIR_COUNT, pool.length));
  const termCards: MatchCard[] = chosen.map((t) => ({
    key: `term-${t.id}`,
    termId: t.id,
    kind: 'term',
    text: t.term,
  }));
  const defCards: MatchCard[] = chosen.map((t) => ({
    key: `def-${t.id}`,
    termId: t.id,
    kind: 'def',
    text: t.shortDef,
  }));
  return shuffle([...termCards, ...defCards]);
}

export function MatchingGameView({
  terms,
  onRecordResult,
}: MatchingGameViewProps) {
  const [cards, setCards] = useState<MatchCard[]>(() => buildRound(terms));
  const [selected, setSelected] = useState<MatchCard | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongKeys, setWrongKeys] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const pairTotal = cards.length / 2;
  const isFinished = pairTotal > 0 && matchedIds.length === pairTotal;

  const startNewRound = () => {
    setCards(buildRound(terms));
    setSelected(null);
    setMatchedIds([]);
    setWrongKeys([]);
    setCombo(0);
    setMistakes(0);
    setElapsed(0);
  };

  useEffect(() => {
    startNewRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terms]);

  useEffect(() => {
    if (isFinished || cards.length === 0) return;
    const timer = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isFinished, cards.length]);

  const handleCardClick = (card: MatchCard) => {
    if (matchedIds.includes(card.termId) || wrongKeys.length > 0) return;

    if (!selected) {
      setSelected(card);
      return;
    }

    if (selected.key === card.key) {
      setSelected(null);
      return;
    }

    // Same kind clicked -> switch selection
    if (selected.kind === card.kind) {
      setSelected(card);
      return;
    }

    // Check match
    if (selected.termId === card.termId) {
      setMatchedIds((prev) => [...prev, card.termId]);
      setCombo((c) => c + 1);
      onRecordResult(card.termId, true);
      setSelected(null);
    } else {
      setWrongKeys([selected.key, card.key]);
      setCombo(0);
      setMistakes((m) => m + 1);
      onRecordResult(selected.termId, false);
      setSelected(null);
      window.setTimeout(() => setWrongKeys([]), 550);
    }
  };

  if (terms.length < 2) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
        매칭 게임을 하려면 현재 필터에 최소 2개 이상의 용어가 필요합니다.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-3.5">
        <div className="flex items-center gap-4 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 text-stone-700">
            <Timer className="h-4 w-4 text-[#1E3A5F]" /> {elapsed}초
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-600">
            <Flame className="h-4 w-4" /> {combo} 콤보
          </span>
          <span className="text-stone-500">
            매칭 {matchedIds.length} / {pairTotal}
          </span>
        </div>
        <button
          type="button"
          onClick={startNewRound}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
        >
          <RefreshCw className="h-3.5 w-3.5" /> 새 라운드
        </button>
      </div>

      {isFinished ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="mt-3 text-xl font-extrabold text-stone-900">
            라운드 클리어!
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            소요 시간 <strong>{elapsed}초</strong> · 실수 <strong>{mistakes}회</strong>
          </p>
          <button
            type="button"
            onClick={startNewRound}
            className="mt-5 rounded-xl bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162d4a]"
          >
            다음 라운드 도전하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cards.map((card) => {
            const isMatched = matchedIds.includes(card.termId);
            const isSelected = selected?.key === card.key;
            const isWrong = wrongKeys.includes(card.key);

            return (
              <button
                key={card.key}
                type="button"
                disabled={isMatched}
                onClick={() => handleCardClick(card)}
                className={`flex min-h-[112px] flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                  isMatched
                    ? 'border-emerald-200 bg-emerald-50/60 text-emerald-700 opacity-45'
                    : isWrong
                      ? 'animate-shake border-rose-400 bg-rose-50 text-rose-800'
                      : isSelected
                        ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-md'
                        : card.kind === 'term'
                          ? 'border-stone-200 bg-white text-stone-900 hover:border-[#1E3A5F]/50'
                          : 'border-amber-200/80 bg-amber-50/40 text-stone-800 hover:border-amber-400'
                }`}
              >
                <span
                  className={`text-[10px] font-bold tracking-wider uppercase ${
                    isSelected
                      ? 'text-sky-200'
                      : card.kind === 'term'
                        ? 'text-[#1E3A5F]'
                        : 'text-amber-700'
                  }`}
                >
                  {card.kind === 'term' ? '용어 · 약어' : '핵심 뜻'}
                </span>
                <span
                  className={`my-auto leading-snug ${
                    card.kind === 'term'
                      ? 'text-base font-extrabold'
                      : 'text-xs font-medium sm:text-sm'
                  }`}
                >
                  {card.text}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
