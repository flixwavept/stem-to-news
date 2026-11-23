import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Newspaper,
  Search,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_META, LEVEL_META, TermItem } from '../types';

interface StudyViewProps {
  terms: TermItem[];
  masteredIds: string[];
  wrongIds: string[];
  onToggleMastered: (id: string) => void;
}

export function StudyView({
  terms,
  masteredIds,
  wrongIds,
  onToggleMastered,
}: StudyViewProps) {
  const [query, setQuery] = useState('');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  const filtered = terms.filter((item) => {
    if (onlyUnmastered && masteredIds.includes(item.id)) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      item.term.toLowerCase().includes(q) ||
      (item.fullName?.toLowerCase().includes(q) ?? false) ||
      item.shortDef.toLowerCase().includes(q) ||
      item.easyExplain.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Search + Reference bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="용어, 약어(ROI, DSR), 설명 검색..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-3 pl-10 text-sm outline-none transition focus:border-[#1E3A5F] focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyUnmastered((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              onlyUnmastered
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            미암기만 보기
          </button>
          <a
            href="http://teen.mk.co.kr/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-100"
          >
            틴매일경제 <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.tesat.or.kr/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-100"
          >
            TESAT <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          현재 필터 기준 <strong className="text-stone-800">{filtered.length}개</strong> 개념
        </span>
        <span>카드를 읽고 체크하면 진도에 반영됩니다</span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          조건에 맞는 개념이 없습니다. 필터나 검색어를 조정해 보세요.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const mastered = masteredIds.includes(item.id);
            const isWrong = wrongIds.includes(item.id);
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  mastered
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-stone-200 bg-white shadow-xs hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${LEVEL_META[item.level].badgeClass}`}
                      >
                        {LEVEL_META[item.level].shortLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_META[item.category].badgeClass}`}
                      >
                        {CATEGORY_META[item.category].label}
                      </span>
                      {isWrong && (
                        <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          오답 주의
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                        mastered
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {mastered ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> 암기완료
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" /> 암기체크
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-stone-900">
                    {item.term}
                  </h3>
                  {item.fullName && (
                    <p className="text-xs font-medium text-stone-500">{item.fullName}</p>
                  )}

                  <p className="mt-2.5 text-sm font-semibold text-[#1E3A5F]">
                    {item.shortDef}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    {item.easyExplain}
                  </p>

                  {item.formula && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-900">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span className="font-mono">{item.formula}</span>
                    </div>
                  )}
                </div>

                {/* Newspaper Example */}
                <div className="mt-4 rounded-xl border border-stone-200/80 bg-[#FAF8F5] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-stone-500 uppercase">
                    <Newspaper className="h-3.5 w-3.5 text-[#1E3A5F]" />
                    신문에서는 이렇게 나와요
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-stone-900">
                    “{item.newsExample}”
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    → {item.newsDecode}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
