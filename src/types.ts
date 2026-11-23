export type Level = 'elementary' | 'middle' | 'high';

export type Category =
  | 'economy'
  | 'stock'
  | 'realestate'
  | 'politics'
  | 'society'
  | 'slang';

export type StudyMode =
  | 'study'
  | 'flashcard'
  | 'matching'
  | 'quiz3'
  | 'short'
  | 'newspaper';

export interface TermItem {
  id: string;
  term: string;
  fullName?: string;
  aliases: string[];
  level: Level;
  category: Category;
  shortDef: string;
  easyExplain: string;
  formula?: string;
  newsExample: string;
  newsDecode: string;
  hint: string;
}

export interface NewsArticle {
  id: string;
  level: Level;
  category: Category;
  title: string;
  subtitle: string;
  dateLabel: string;
  /** Paragraph segments: plain text or { termId, display } */
  segments: Array<string | { termId: string; display: string }>;
  summaryQuestion: string;
  summaryOptions: [string, string, string];
  summaryAnswerIndex: number;
  summaryExplanation: string;
}

export interface ProgressState {
  masteredIds: string[];
  wrongIds: string[];
  readArticleIds: string[];
  totalCorrect: number;
  totalSolved: number;
}

export const LEVEL_META: Record<
  Level,
  { label: string; shortLabel: string; desc: string; badgeClass: string }
> = {
  elementary: {
    label: '초등 · 기초 입문',
    shortLabel: '초등',
    desc: '생활 속 경제·정치·사회 원리와 용돈·집·세금 기초',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  middle: {
    label: '중등 · 신문 핵심',
    shortLabel: '중등',
    desc: '틴매일경제·TESAT 필수 지표, 주식·부동산·금리 기초',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  high: {
    label: '고등 · 실전 투자·신문',
    shortLabel: '고등',
    desc: 'TESAT 심화, 재무·대출 약어, 경제신문 신조어 완전정복',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
};

export const CATEGORY_META: Record<
  Category,
  { label: string; badgeClass: string }
> = {
  economy: { label: '경제 기초', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  stock: { label: '주식·투자', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
  realestate: { label: '부동산', badgeClass: 'bg-teal-50 text-teal-800 border-teal-200' },
  politics: { label: '정치', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  society: { label: '사회·문화', badgeClass: 'bg-purple-50 text-purple-800 border-purple-200' },
  slang: { label: '약어·신조어', badgeClass: 'bg-orange-50 text-orange-800 border-orange-200' },
};
