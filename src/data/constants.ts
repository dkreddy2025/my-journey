import type {
  ChallengeCategory,
  ChallengeTemplate,
  IdentitySectionId,
  JobStage,
  MoodTag,
  NavSectionId,
  Season,
  VisionAreaKey,
} from '../types/lifeos';

export interface NavItemConfig {
  id: NavSectionId;
  order: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'today', order: '01', label: 'Today', shortLabel: 'Today', description: 'Priorities, schedule, habits & daily quote' },
  { id: 'work', order: '02', label: 'Work & Growth', shortLabel: 'Work', description: 'Jobs, DSA, courses, projects & resume' },
  { id: 'health', order: '03', label: 'Health & Mind', shortLabel: 'Health', description: 'Sleep, water, workouts & mood' },
  { id: 'money', order: '04', label: 'Money (₹)', shortLabel: 'Money', description: 'INR expenses, budgets, bills & goals' },
  { id: 'life', order: '05', label: 'Friends & Family', shortLabel: 'Life', description: 'Birthdays, contacts, meals & chores' },
  { id: 'fun', order: '06', label: 'Bucket List', shortLabel: 'Fun', description: 'Bucket list, travel, watch & books' },
  { id: 'calendar', order: '07', label: 'Calendar & Reset', shortLabel: 'Calendar', description: 'Calendar, reviews, challenges & vision' },
  { id: 'identity', order: '08', label: 'Self-Reflection', shortLabel: 'Identity', description: 'Understand yourself · Reflect · Evolve' },
  { id: 'diary', order: '09', label: 'Personal Diary', shortLabel: 'Diary', description: 'Date-by-date entries & photo gallery' },
];

export const SEASON_META: Record<Season, { label: string; emoji: string; months: string }> = {
  spring: { label: 'Spring', emoji: '🌸', months: 'Mar – May' },
  summer: { label: 'Summer', emoji: '✨', months: 'Jun – Aug' },
  autumn: { label: 'Autumn', emoji: '🍂', months: 'Sep – Nov' },
  winter: { label: 'Winter', emoji: '❄️', months: 'Dec – Feb' },
};

export const MOOD_OPTIONS: { tag: MoodTag; emoji: string; color: string }[] = [
  { tag: 'Calm', emoji: '😌', color: '#38bdf8' },
  { tag: 'Happy', emoji: '😊', color: '#facc15' },
  { tag: 'Energized', emoji: '⚡', color: '#fb923c' },
  { tag: 'Focused', emoji: '🎯', color: '#a78bfa' },
  { tag: 'Grateful', emoji: '🙏', color: '#34d399' },
  { tag: 'Tired', emoji: '😴', color: '#94a3b8' },
  { tag: 'Stressed', emoji: '😣', color: '#f87171' },
  { tag: 'Reflective', emoji: '🌙', color: '#818cf8' },
];

export const JOB_STAGES: JobStage[] = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport & Fuel',
  'Rent & Utilities',
  'Subscriptions',
  'Learning & Books',
  'Health & Fitness',
  'Shopping',
  'Family & Gifts',
  'Travel',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Bonus',
  'Dividends / Interest',
  'Gift / Refund',
  'Other',
];

export const CHALLENGE_TEMPLATES: { id: ChallengeTemplate; days: number; label: string }[] = [
  { id: '7-day', days: 7, label: '7-day Sprint' },
  { id: '21-day', days: 21, label: '21-day Habit' },
  { id: '30-day', days: 30, label: '30-day Reset' },
  { id: '60-day', days: 60, label: '60-day Build' },
  { id: '90-day', days: 90, label: '90-day Mastery' },
  { id: 'Yearly', days: 365, label: 'Yearly Quest' },
  { id: 'Custom', days: 14, label: 'Custom Duration' },
];

export const CHALLENGE_CATEGORIES: ChallengeCategory[] = [
  'Fitness',
  'Coding',
  'Reading',
  'Learning',
  'Discipline',
  'Productivity',
  'No-spending',
  'Early wake-up',
  'Social media detox',
  'Daily consistency',
];

export const VISION_AREAS: VisionAreaKey[] = [
  'Dream Lifestyle',
  'Career',
  'Financial',
  'Health',
  'Relationship',
  'Travel',
  'Dream House',
  'Dream Car',
  'Ideal Future Self',
];

export interface IdentitySubsectionMeta {
  id: IdentitySectionId;
  order: number;
  title: string;
  prompt: string;
  accent: string;
}

export const IDENTITY_SUBSECTIONS: IdentitySubsectionMeta[] = [
  {
    id: 'self-identity',
    order: 1,
    title: 'Who I Am',
    prompt: 'Who am I today? Capture your authentic personality, roots, strengths, and evolving story.',
    accent: '#38bdf8',
  },
  {
    id: 'ideal-self',
    order: 2,
    title: 'Who I Want to Be',
    prompt: 'Describe how your future self thinks, speaks, manages energy, and carries responsibility.',
    accent: '#a855f7',
  },
  {
    id: 'values-beliefs',
    order: 3,
    title: 'What Matters to Me',
    prompt: 'What matters most to you? Which core beliefs guide your choices when things get hard?',
    accent: '#14b8a6',
  },
  {
    id: 'principles-rules',
    order: 4,
    title: 'My Rules to Live By',
    prompt: 'Your personal non-negotiables, decision filters, and operating rules for everyday life.',
    accent: '#f59e0b',
  },
  {
    id: 'motivation-inspiration',
    order: 5,
    title: 'What Drives Me',
    prompt: 'People, books, moments, quotes, and images that rekindle your drive and purpose.',
    accent: '#ec4899',
  },
  {
    id: 'self-improvement',
    order: 6,
    title: 'Growth & Habits',
    prompt: 'Habits to build, blind spots to fix, and intentional changes you are actively practicing.',
    accent: '#10b981',
  },
  {
    id: 'achievements',
    order: 7,
    title: 'Wins & Proud Moments',
    prompt: 'Milestones big or small where you showed courage, discipline, or heart. Celebrate with photos.',
    accent: '#eab308',
  },
  {
    id: 'lessons',
    order: 8,
    title: 'Lessons Learned',
    prompt: 'Hard-earned truths and defining experiences that permanently expanded your perspective.',
    accent: '#6366f1',
  },
  {
    id: 'regrets-reflections',
    order: 9,
    title: 'Honest Reflections',
    prompt: 'Honest, compassionate reflections on what you wish you handled differently — and how you grew.',
    accent: '#f43f5e',
  },
  {
    id: 'periodic-reflection',
    order: 10,
    title: 'Check-Ins',
    prompt: 'Structured daily, weekly, monthly, and yearly check-ins to stay aligned with who you want to be.',
    accent: '#06b6d4',
  },
];

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
