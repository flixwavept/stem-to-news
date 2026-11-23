import { useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  MousePointerClick,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { NEWS_ARTICLES } from '../data/articles';
import { TERM_MAP } from '../data/terms';
import { CATEGORY_META, LEVEL_META, Level } from '../types';

interface NewspaperViewProps {
  selectedLevel: Level | 'all';
  readArticleIds: string[];
  onMarkArticleRead: (articleId: string) => void;
}

export function NewspaperView({
  selectedLevel,
  readArticleIds,
  onMarkArticleRead,
}: NewspaperViewProps) {
  const articles =
    selectedLevel === 'all'
      ? NEWS_ARTICLES
      : NEWS_ARTICLES.filter((a) => a.level === selectedLevel);

  const [activeArticleId, setActiveArticleId] = useState<string>(
    articles[0]?.id ?? NEWS_ARTICLES[0].id
  );
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  const article =
    articles.find((a) => a.id === activeArticleId) ?? articles[0] ?? NEWS_ARTICLES[0];

  const activeTerm = selectedTermId ? TERM_MAP[selectedTermId] : null;
  const isRead = readArticleIds.includes(article.id);

  const handleSelectArticle = (id: string) => {
    setActiveArticleId(id);
    setSelectedTermId(null);
    setPickedOption(null);
  };

  const handlePickOption = (idx: number) => {
    setPickedOption(idx);
    if (idx === article.summaryAnswerIndex) {
      onMarkArticleRead(article.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Article Picker */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((art) => {
          const active = art.id === article.id;
          const done = readArticleIds.includes(art.id);
          return (
            <button
              key={art.id}
              type="button"
              onClick={() => handleSelectArticle(art.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-sm'
                  : 'border-stone-200 bg-white text-stone-800 hover:border-stone-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className={active ? 'text-sky-200' : 'text-stone-500'}>
                  {LEVEL_META[art.level].shortLabel} · {CATEGORY_META[art.category].label}
                </span>
                {done && (
                  <CheckCircle2
                    className={`h-4 w-4 ${active ? 'text-emerald-300' : 'text-emerald-600'}`}
                  />
                )}
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug">
                {art.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Reader + Term Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_META[article.level].badgeClass}`}
            >
              {LEVEL_META[article.level].label}
            </span>
            <span className="text-xs font-medium text-stone-500">
              {article.dateLabel}
            </span>
            {isRead && (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <BookOpenCheck className="h-3.5 w-3.5" /> 해독 완료
              </span>
            )}
          </div>

          <h2 className="mt-4 text-xl font-extrabold leading-snug tracking-tight text-stone-900">
            {article.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-stone-500">{article.subtitle}</p>

          <p className="mt-5 text-[15px] leading-8 text-stone-800">
            {article.segments.map((seg, idx) => {
              if (typeof seg === 'string') {
                return <span key={idx}>{seg}</span>;
              }
              const isSelected = selectedTermId === seg.termId;
              return (
                <button
                  key={`${seg.termId}-${idx}`}
                  type="button"
                  onClick={() => setSelectedTermId(seg.termId)}
                  className={`mx-0.5 inline rounded-md px-1.5 py-0.5 font-bold underline decoration-2 underline-offset-4 transition ${
                    isSelected
                      ? 'bg-[#1E3A5F] text-white decoration-amber-300'
                      : 'bg-amber-100/80 text-[#1E3A5F] decoration-amber-400 hover:bg-amber-200/80'
                  }`}
                >
                  {seg.display}
                </button>
              );
            })}
          </p>

          {/* Comprehension Check */}
          <div className="mt-7 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F]">
              <Newspaper className="h-4 w-4" /> 기사 이해도 체크 (3지선다)
            </div>
            <p className="mt-2 text-sm font-bold text-stone-900">
              {article.summaryQuestion}
            </p>
            <div className="mt-3 space-y-2">
              {article.summaryOptions.map((opt, idx) => {
                const isAnswer = idx === article.summaryAnswerIndex;
                const isPicked = pickedOption === idx;
                let style =
                  'border-stone-200 bg-white text-stone-700 hover:border-[#1E3A5F]';
                if (pickedOption !== null) {
                  if (isAnswer) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                  } else if (isPicked) {
                    style = 'border-rose-400 bg-rose-50 text-rose-900';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickOption(idx)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition ${style}`}
                  >
                    {idx + 1}. {opt}
                  </button>
                );
              })}
            </div>
            {pickedOption !== null && (
              <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-relaxed text-stone-700">
                <strong className="text-[#1E3A5F]">해설: </strong>
                {article.summaryExplanation}
              </p>
            )}
          </div>
        </article>

        {/* Sticky Term Inspector */}
        <aside className="lg:col-span-5">
          <div className="sticky top-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
            {activeTerm ? (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${LEVEL_META[activeTerm.level].badgeClass}`}
                  >
                    {LEVEL_META[activeTerm.level].shortLabel}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_META[activeTerm.category].badgeClass}`}
                  >
                    {CATEGORY_META[activeTerm.category].label}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-stone-900">
                    {activeTerm.term}
                  </h3>
                  {activeTerm.fullName && (
                    <p className="text-xs text-stone-500">{activeTerm.fullName}</p>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#1E3A5F]">
                  {activeTerm.shortDef}
                </p>
                <p className="text-sm leading-relaxed text-stone-700">
                  {activeTerm.easyExplain}
                </p>
                {activeTerm.formula && (
                  <div className="flex items-start gap-2 rounded-xl bg-indigo-50 px-3 py-2 font-mono text-xs text-indigo-900">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span>{activeTerm.formula}</span>
                  </div>
                )}
                <div className="rounded-xl bg-[#FAF8F5] p-3 text-xs">
                  <p className="font-semibold text-stone-900">
                    “{activeTerm.newsExample}”
                  </p>
                  <p className="mt-1 text-stone-600">→ {activeTerm.newsDecode}</p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-stone-500">
                <MousePointerClick className="mx-auto h-8 w-8 text-[#1E3A5F]/60" />
                <p className="mt-3 text-sm font-bold text-stone-800">
                  기사 속 노란색 밑줄 용어를 눌러보세요
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  실제 신문을 읽듯 막히는 약어·경제·부동산 용어를 클릭하면
                  이과생 눈높이 해설과 공식이 바로 열립니다.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
