import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Newspaper,
  RefreshCw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CATEGORY_META, LEVEL_META, TermItem } from '../types';
import { TERMS } from '../data/terms';
import { shuffle } from '../utils/storage';

interface Quiz3ViewProps {
  terms: TermItem[];
  wrongIds: string[];
  onRecordResult: (termId: string, correct: boolean) => void;
}

interface QuestionItem {
  term: TermItem;
  promptType: 'def' | 'news';
  options: TermItem[];
}

const QUESTION_COUNT = 10;

function maskTermInSentence(sentence: string, item: TermItem): string {
  const targets = [item.term, item.term.replace(/\s*\([^)]*\)/g, ''), ...item.aliases]
    .filter((s) => s.length >= 2)
    .sort((a, b) => b.length - a.length);

  let result = sentence;
  for (const target of targets) {
    const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    if (regex.test(result)) {
      result = result.replace(regex, ' [ ____ ] ');
      break;
    }
  }
  return result;
}

function buildQuiz(pool: TermItem[]): QuestionItem[] {
  const picked = shuffle(pool).slice(0, Math.min(QUESTION_COUNT, pool.length));
  return picked.map((term, idx) => {
    const distractorPool = TERMS.filter((t) => t.id !== term.id);
    const sameCat = distractorPool.filter((t) => t.category === term.category);
    const others = distractorPool.filter((t) => t.category !== term.category);
    const distractors = [...shuffle(sameCat), ...shuffle(others)].slice(0, 2);
    const options = shuffle([term, ...distractors]);
    return {
      term,
      promptType: idx % 2 === 1 ? 'news' : 'def',
      options,
    };
  });
}

export function Quiz3View({
  terms,
  wrongIds,
  onRecordResult,
}: Quiz3ViewProps) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [questions, setQuestions] = useState<QuestionItem[]>(() => buildQuiz(terms));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const activePool = onlyWrong
    ? terms.filter((t) => wrongIds.includes(t.id))
    : terms;

  const restart = (pool: TermItem[]) => {
    setQuestions(buildQuiz(pool));
    setCurrentIdx(0);
    setPickedId(null);
    setScore(0);
  };

  useEffect(() => {
    restart(activePool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terms, onlyWrong]);

  if (activePool.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-base font-bold text-stone-800">
          {onlyWrong ? '현재 필터에 오답 노트가 비어 있습니다!' : '출제할 문제가 없습니다.'}
        </p>
        {onlyWrong && (
          <button
            type="button"
            onClick={() => setOnlyWrong(false)}
            className="mt-4 rounded-xl bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white"
          >
            전체 문제로 풀기
          </button>
        )}
      </div>
    );
  }

  const isDone = currentIdx >= questions.length;

  if (isDone) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xs">
        <Trophy className="mx-auto h-11 w-11 text-amber-500" />
        <h3 className="mt-3 text-2xl font-extrabold text-stone-900">
          3지선다 퀴즈 완료!
        </h3>
        <p className="mt-2 text-lg font-bold text-[#1E3A5F]">
          {questions.length}문제 중 {score}개 정답 ({pct}%)
        </p>
        <p className="mt-1 text-xs text-stone-500">
          틀린 문제는 자동으로 오답 노트에 기록됩니다.
        </p>
        <button
          type="button"
          onClick={() => restart(activePool)}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162d4a]"
        >
          <RefreshCw className="h-4 w-4" /> 새 퀴즈 시작
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];
  const answered = pickedId !== null;
  const isCorrect = pickedId === q.term.id;

  const handleSelect = (optionId: string) => {
    if (answered) return;
    setPickedId(optionId);
    const correct = optionId === q.term.id;
    if (correct) setScore((s) => s + 1);
    onRecordResult(q.term.id, correct);
  };

  const handleNext = () => {
    setPickedId(null);
    setCurrentIdx((i) => i + 1);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs">
        <div className="font-semibold text-stone-700">
          문제 <span className="text-[#1E3A5F]">{currentIdx + 1}</span> / {questions.length}{' '}
          · 정답 {score}개
        </div>
        <button
          type="button"
          onClick={() => setOnlyWrong((v) => !v)}
          className={`rounded-lg border px-3 py-1.5 font-semibold transition ${
            onlyWrong
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
          }`}
        >
          오답만 복습 ({terms.filter((t) => wrongIds.includes(t.id)).length})
        </button>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_META[q.term.level].badgeClass}`}
          >
            {LEVEL_META[q.term.level].shortLabel}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CATEGORY_META[q.term.category].badgeClass}`}
          >
            {CATEGORY_META[q.term.category].label}
          </span>
          <span className="ml-auto text-[11px] font-semibold text-stone-400">
            {q.promptType === 'news' ? '신문 빈칸 추론' : '개념 정의 매칭'}
          </span>
        </div>

        {q.promptType === 'news' ? (
          <div className="mt-4 space-y-2.5">
            <p className="text-xs font-semibold text-stone-500">
              다음 신문 기사 문장의 빈칸에 들어갈 가장 알맞은 용어는?
            </p>
            <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1E3A5F]">
                <Newspaper className="h-3.5 w-3.5" /> 경제·시사 헤드라인
              </div>
              <p className="mt-2 text-base font-bold leading-relaxed text-stone-900">
                “{maskTermInSentence(q.term.newsExample, q.term)}”
              </p>
              <p className="mt-2 text-xs text-stone-600">
                힌트: {q.term.shortDef}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs font-semibold text-stone-500">
              다음 설명에 해당하는 용어·약어는 무엇일까요?
            </p>
            <h3 className="mt-2 text-lg font-bold leading-snug text-stone-900">
              {q.term.shortDef}
            </h3>
            {q.term.formula && (
              <p className="mt-2 rounded-lg bg-indigo-50 px-3 py-1.5 font-mono text-xs text-indigo-800">
                {q.term.formula}
              </p>
            )}
          </div>
        )}

        {/* 3 Choices */}
        <div className="mt-6 space-y-2.5">
          {q.options.map((opt, idx) => {
            const isTarget = opt.id === q.term.id;
            const isPicked = opt.id === pickedId;

            let style =
              'border-stone-200 bg-white text-stone-800 hover:border-[#1E3A5F] hover:bg-stone-50';
            if (answered) {
              if (isTarget) {
                style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
              } else if (isPicked) {
                style = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                style = 'border-stone-200 bg-stone-50 text-stone-400';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(opt.id)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-700">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-bold">{opt.term}</div>
                    {opt.fullName && (
                      <div className="text-[11px] opacity-75">{opt.fullName}</div>
                    )}
                  </div>
                </div>
                {answered && isTarget && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                )}
                {answered && isPicked && !isTarget && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {answered && (
          <div
            className={`mt-5 rounded-2xl border p-4 text-sm ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                : 'border-rose-200 bg-rose-50/70 text-rose-950'
            }`}
          >
            <p className="font-bold">
              {isCorrect ? '정답입니다!' : `오답입니다. 정답은 "${q.term.term}"입니다.`}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed opacity-90">
              {q.term.easyExplain}
            </p>
            <p className="mt-1.5 text-xs font-medium opacity-90">
              신문 해석: {q.term.newsDecode}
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
