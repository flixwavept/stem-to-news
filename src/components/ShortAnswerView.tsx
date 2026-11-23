import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Newspaper,
  RefreshCw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CATEGORY_META, LEVEL_META, TermItem } from '../types';
import { isShortAnswerCorrect, shuffle } from '../utils/storage';

interface ShortAnswerViewProps {
  terms: TermItem[];
  onRecordResult: (termId: string, correct: boolean) => void;
}

const ROUND_SIZE = 10;

export function ShortAnswerView({
  terms,
  onRecordResult,
}: ShortAnswerViewProps) {
  const [items, setItems] = useState<TermItem[]>(() =>
    shuffle(terms).slice(0, Math.min(ROUND_SIZE, terms.length))
  );
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);

  const restart = () => {
    setItems(shuffle(terms).slice(0, Math.min(ROUND_SIZE, terms.length)));
    setIdx(0);
    setAnswer('');
    setShowHint(false);
    setStatus('idle');
    setScore(0);
  };

  useEffect(() => {
    restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terms]);

  if (terms.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
        출제할 단답형 문제가 없습니다.
      </div>
    );
  }

  if (idx >= items.length) {
    const pct = Math.round((score / items.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xs">
        <Trophy className="mx-auto h-11 w-11 text-amber-500" />
        <h3 className="mt-3 text-2xl font-extrabold text-stone-900">
          단답형 테스트 완료!
        </h3>
        <p className="mt-2 text-lg font-bold text-[#1E3A5F]">
          {items.length}문제 중 {score}개 정답 ({pct}%)
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162d4a]"
        >
          <RefreshCw className="h-4 w-4" /> 다시 도전하기
        </button>
      </div>
    );
  }

  const current = items[idx];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (status !== 'idle') {
      handleNext();
      return;
    }
    if (!answer.trim()) return;

    const ok = isShortAnswerCorrect(answer, current);
    setStatus(ok ? 'correct' : 'wrong');
    if (ok) setScore((s) => s + 1);
    onRecordResult(current.id, ok);
  };

  const handleGiveUp = () => {
    if (status !== 'idle') return;
    setStatus('wrong');
    onRecordResult(current.id, false);
  };

  const handleNext = () => {
    setIdx((i) => i + 1);
    setAnswer('');
    setShowHint(false);
    setStatus('idle');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs font-semibold text-stone-700">
        <span>
          단답형 <span className="text-[#1E3A5F]">{idx + 1}</span> / {items.length}
        </span>
        <span>정답 {score}개</span>
      </div>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_META[current.level].badgeClass}`}
          >
            {LEVEL_META[current.level].shortLabel}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CATEGORY_META[current.category].badgeClass}`}
          >
            {CATEGORY_META[current.category].label}
          </span>
          <span className="ml-auto text-[11px] text-stone-400">
            한글·영문 약어 모두 인정 (대소문자 무관)
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold leading-snug text-stone-900">
          {current.shortDef}
        </h3>

        {current.formula && (
          <div className="mt-3 rounded-xl bg-indigo-50 px-3.5 py-2 font-mono text-xs text-indigo-900">
            {current.formula}
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-3.5 text-xs text-stone-700">
          <div className="flex items-center gap-1 font-bold text-[#1E3A5F]">
            <Newspaper className="h-3.5 w-3.5" /> 신문 해석 힌트
          </div>
          <p className="mt-1 leading-relaxed">{current.newsDecode}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={status !== 'idle'}
              placeholder="정답 용어나 약어를 입력하세요 (예: ROI, 기준금리)"
              autoFocus
              className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold outline-none transition focus:border-[#1E3A5F] disabled:bg-stone-100"
            />
            {status === 'idle' && (
              <button
                type="submit"
                className="rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#162d4a]"
              >
                채점
              </button>
            )}
          </div>

          {status === 'idle' && (
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showHint ? `힌트: ${current.hint}` : '초성 / 글자수 힌트 보기'}
              </button>
              <button
                type="button"
                onClick={handleGiveUp}
                className="font-medium text-stone-400 hover:text-stone-600"
              >
                모르겠어요 (정답 보기)
              </button>
            </div>
          )}
        </form>

        {status !== 'idle' && (
          <div
            className={`mt-5 rounded-2xl border p-4 text-sm ${
              status === 'correct'
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                : 'border-rose-200 bg-rose-50/70 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {status === 'correct' ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" /> 정답입니다! (
                  {current.term})
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" /> 정답은 “{current.term}”
                  {current.fullName ? ` (${current.fullName})` : ''}입니다.
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-90">
              {current.easyExplain}
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162d4a]"
            >
              다음 문제 <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
