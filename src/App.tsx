import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Gamepad2,
  Layers,
  Newspaper,
  PenLine,
  RotateCcw,
} from 'lucide-react';
import { TERMS } from './data/terms';
import { NEWS_ARTICLES } from './data/articles';
import {
  CATEGORY_META,
  Category,
  LEVEL_META,
  Level,
  ProgressState,
  StudyMode,
} from './types';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { StudyView } from './components/StudyView';
import { FlashcardView } from './components/FlashcardView';
import { MatchingGameView } from './components/MatchingGameView';
import { Quiz3View } from './components/Quiz3View';
import { ShortAnswerView } from './components/ShortAnswerView';
import { NewspaperView } from './components/NewspaperView';

const MODE_TABS: Array<{ id: StudyMode; label: string; icon: typeof BookOpen }> = [
  { id: 'study', label: '개념 학습', icon: BookOpen },
  { id: 'flashcard', label: '암기카드', icon: Layers },
  { id: 'matching', label: '매칭 게임', icon: Gamepad2 },
  { id: 'quiz3', label: '3지선다', icon: CheckSquare },
  { id: 'short', label: '단답형', icon: PenLine },
  { id: 'newspaper', label: '신문 해독기', icon: Newspaper },
];

const LEVELS: Array<Level | 'all'> = ['all', 'elementary', 'middle', 'high'];
const CATEGORIES: Array<Category | 'all'> = [
  'all',
  'economy',
  'stock',
  'realestate',
  'politics',
  'society',
  'slang',
];

export default function App() {
  const [mode, setMode] = useState<StudyMode>('study');
  const [selectedLevel, setSelectedLevel] = useState<Level | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const filteredTerms = useMemo(() => {
    return TERMS.filter((t) => {
      if (selectedLevel !== 'all' && t.level !== selectedLevel) return false;
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      return true;
    });
  }, [selectedLevel, selectedCategory]);

  const handleToggleMastered = (id: string) => {
    setProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      return {
        ...prev,
        masteredIds: exists
          ? prev.masteredIds.filter((x) => x !== id)
          : [...prev.masteredIds, id],
      };
    });
  };

  const handleSetMastered = (id: string, mastered: boolean) => {
    setProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      if (mastered && !exists) {
        return { ...prev, masteredIds: [...prev.masteredIds, id] };
      }
      if (!mastered && exists) {
        return { ...prev, masteredIds: prev.masteredIds.filter((x) => x !== id) };
      }
      return prev;
    });
  };

  const handleRecordResult = (termId: string, correct: boolean) => {
    setProgress((prev) => {
      const nextWrong = correct
        ? prev.wrongIds.filter((x) => x !== termId)
        : prev.wrongIds.includes(termId)
          ? prev.wrongIds
          : [...prev.wrongIds, termId];
      return {
        ...prev,
        wrongIds: nextWrong,
        totalSolved: prev.totalSolved + 1,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
      };
    });
  };

  const handleMarkArticleRead = (articleId: string) => {
    setProgress((prev) =>
      prev.readArticleIds.includes(articleId)
        ? prev
        : { ...prev, readArticleIds: [...prev.readArticleIds, articleId] }
    );
  };

  const handleReset = () => {
    if (!window.confirm('학습 진도와 오답 기록을 모두 초기화할까요?')) return;
    setProgress(DEFAULT_PROGRESS);
  };

  const masteryPct = Math.round((progress.masteredIds.length / TERMS.length) * 100);
  const accuracyPct =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3A5F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                <Newspaper className="h-3.5 w-3.5" /> 이과생을 위한 시사·경제·투자 학습실
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900">
                이과탈출 신문독해
              </h1>
              <p className="mt-0.5 text-xs text-stone-500">
                초등 → 중등 → 고등 단계별로 정치·경제·사회·문화와 주식·부동산 약어·신조어를 게임처럼 익히세요.
              </p>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-xs">
                <div className="text-[10px] font-semibold text-stone-500">암기 진도</div>
                <div className="font-extrabold text-[#1E3A5F]">
                  {progress.masteredIds.length}/{TERMS.length} ({masteryPct}%)
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-xs">
                <div className="text-[10px] font-semibold text-stone-500">퀴즈 정답률</div>
                <div className="font-extrabold text-emerald-700">
                  {progress.totalSolved > 0 ? `${accuracyPct}%` : '-'}
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-xs">
                <div className="text-[10px] font-semibold text-stone-500">신문 해독</div>
                <div className="font-extrabold text-amber-700">
                  {progress.readArticleIds.length}/{NEWS_ARTICLES.length}편
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                title="학습 기록 초기화"
                className="rounded-xl border border-stone-200 p-2.5 text-stone-400 transition hover:border-stone-300 hover:text-stone-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <nav className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
            {MODE_TABS.map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'bg-[#1E3A5F] text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {/* Stage & Category Filters */}
        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
          {/* Levels */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-stone-500">단계</span>
            {LEVELS.map((lv) => {
              const active = selectedLevel === lv;
              const label = lv === 'all' ? '전체 단계' : LEVEL_META[lv].label;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setSelectedLevel(lv)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Categories (hidden only in newspaper mode since articles have their own picker) */}
          {mode !== 'newspaper' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-bold text-stone-500">영역</span>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const label = cat === 'all' ? '전체 영역' : CATEGORY_META[cat].label;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Mode View */}
        {mode === 'study' && (
          <StudyView
            terms={filteredTerms}
            masteredIds={progress.masteredIds}
            wrongIds={progress.wrongIds}
            onToggleMastered={handleToggleMastered}
          />
        )}
        {mode === 'flashcard' && (
          <FlashcardView
            terms={filteredTerms}
            masteredIds={progress.masteredIds}
            onSetMastered={handleSetMastered}
          />
        )}
        {mode === 'matching' && (
          <MatchingGameView
            terms={filteredTerms}
            onRecordResult={handleRecordResult}
          />
        )}
        {mode === 'quiz3' && (
          <Quiz3View
            terms={filteredTerms}
            wrongIds={progress.wrongIds}
            onRecordResult={handleRecordResult}
          />
        )}
        {mode === 'short' && (
          <ShortAnswerView
            terms={filteredTerms}
            onRecordResult={handleRecordResult}
          />
        )}
        {mode === 'newspaper' && (
          <NewspaperView
            selectedLevel={selectedLevel}
            readArticleIds={progress.readArticleIds}
            onMarkArticleRead={handleMarkArticleRead}
          />
        )}
      </main>
    </div>
  );
}
