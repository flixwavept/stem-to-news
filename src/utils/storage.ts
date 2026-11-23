import { ProgressState, TermItem } from '../types';

const STORAGE_KEY = 'stem-to-news-progress-v1';

export const DEFAULT_PROGRESS: ProgressState = {
  masteredIds: [],
  wrongIds: [],
  readArticleIds: [],
  totalCorrect: 0,
  totalSolved: 0,
};

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      readArticleIds: Array.isArray(parsed.readArticleIds) ? parsed.readArticleIds : [],
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalSolved: typeof parsed.totalSolved === 'number' ? parsed.totalSolved : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[()·\-_/.,]/g, '');
}

export function isShortAnswerCorrect(input: string, item: TermItem): boolean {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;

  const candidates = [
    item.term,
    item.term.replace(/\s*\([^)]*\)/g, ''),
    ...(item.fullName ? [item.fullName] : []),
    ...item.aliases,
  ].map(normalizeAnswer);

  return candidates.some((candidate) => candidate === normalized);
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
