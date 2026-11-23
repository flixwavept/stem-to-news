import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react';
import { CATEGORY_META, LEVEL_META, TermItem } from '../types';
import { shuffle } from '../utils/storage';

interface FlashcardViewProps {
  terms: TermItem[];
  masteredIds: string[];
  onSetMastered: (id: string, mastered: boolean) => void;
}

export function FlashcardView({
  terms,
  masteredIds,
  onSetMastered,
}: FlashcardViewProps) {
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    const base = onlyUnmastered
      ? terms.filter((t) => !masteredIds.includes(t.id))
      : terms;
    return seed === 0 ? base : shuffle(base);
  }, [terms, onlyUnmastered, masteredIds, seed]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIndex];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [terms.length, onlyUnmastered, seed]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!current) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => (i + 1) % deck.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => (i - 1 + deck.length) % deck.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current, deck.length]);

  if (!current) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-base font-bold text-stone-800">
          {onlyUnmastered ? '현재 필터의 모든 카드를 암기했습니다!' : '표시할 카드가 없습니다.'}
        </p>
        {onlyUnmastered && (
          <button
            type="button"
            onClick={() => setOnlyUnmastered(false)}
            className="mt-4 rounded-xl bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white"
          >
            전체 카드 다시 보기
          </button>
        )}
      </div>
    );
  }

  const isMastered = masteredIds.includes(current.id);

  const goNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % deck.length);
  };

  const goPrev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const markAndNext = (mastered: boolean) => {
    onSetMastered(current.id, mastered);
    setFlipped(false);
    setIndex((i) => (i + 1) % Math.max(deck.length, 1));
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs">
        <div className="font-semibold text-stone-700">
          카드 <span className="text-[#1E3A5F]">{safeIndex + 1}</span> / {deck.length}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyUnmastered((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 font-semibold transition ${
              onlyUnmastered
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
            }`}
          >
            미암기만
          </button>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-100"
          >
            <Shuffle className="h-3.5 w-3.5" /> 섞기
          </button>
        </div>
      </div>

      {/* Flip Card */}
      <div
        onClick={() => setFlipped((v) => !v)}
        className="perspective-1000 cursor-pointer select-none"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setFlipped((v) => !v);
        }}
      >
        <div
          className={`transform-style-3d relative min-h-[340px] w-full transition-transform duration-500 ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LEVEL_META[current.level].badgeClass}`}
                >
                  {LEVEL_META[current.level].shortLabel}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_META[current.category].badgeClass}`}
                >
                  {CATEGORY_META[current.category].label}
                </span>
              </div>
              {isMastered && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  암기완료
                </span>
              )}
            </div>

            <div className="my-auto py-8 text-center">
              <p className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                이 용어·약어의 뜻은?
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                {current.term}
              </h2>
              {current.fullName && (
                <p className="mt-2 text-sm font-medium text-stone-500">
                  {current.fullName}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-stone-400">
              <RotateCw className="h-3.5 w-3.5" /> 카드를 클릭하거나 Space를 눌러 뒤집기
            </div>
          </div>

          {/* Back */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-[#1E3A5F] bg-[#1E3A5F] p-7 text-white shadow-md">
            <div className="flex items-center justify-between text-xs text-sky-200">
              <span className="font-semibold">{current.term}</span>
              <span>정답 해설</span>
            </div>

            <div className="my-auto space-y-3 py-3">
              <p className="text-lg font-bold leading-snug text-white">
                {current.shortDef}
              </p>
              <p className="text-sm leading-relaxed text-sky-100">
                {current.easyExplain}
              </p>
              {current.formula && (
                <div className="rounded-xl bg-white/10 px-3 py-2 font-mono text-xs text-amber-200">
                  {current.formula}
                </div>
              )}
              <div className="rounded-xl bg-white/10 p-3 text-xs">
                <div className="flex items-center gap-1 font-semibold text-sky-200">
                  <Newspaper className="h-3.5 w-3.5" /> 신문 예시
                </div>
                <p className="mt-1 font-medium text-white">“{current.newsExample}”</p>
              </div>
            </div>

            <div className="text-center text-xs text-sky-200">
              아래 버튼으로 암기 여부를 기록하세요
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={goPrev}
          className="flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          <ChevronLeft className="h-4 w-4" /> 이전
        </button>
        <button
          type="button"
          onClick={() => markAndNext(false)}
          className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-100"
        >
          <X className="h-4 w-4" /> 다시 보기
        </button>
        <button
          type="button"
          onClick={() => markAndNext(true)}
          className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Check className="h-4 w-4" /> 외웠어요
        </button>
        <button
          type="button"
          onClick={goNext}
          className="flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          다음 <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
