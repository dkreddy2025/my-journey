export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonPreference = 'auto' | Season;
export type ThemeMode = 'dark' | 'light';

export type NavSectionId =
  | 'today'
  | 'work'
  | 'health'
  | 'money'
  | 'life'
  | 'fun'
  | 'calendar'
  | 'identity'
  | 'diary';

export type MoodTag =
  | 'Calm'
  | 'Happy'
  | 'Energized'
  | 'Focused'
  | 'Grateful'
  | 'Tired'
  | 'Stressed'
  | 'Reflective';

export interface PhotoMeta {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: string;
  remoteUrl?: string;
}

/* 1. TODAY */
export interface PriorityItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
  dueDate?: string;
  createdAt: string;
}

export interface TimeBlock {
  id: string;
  startTime: string;
  endTime: string;
  title: string;
  tag: string;
  done: boolean;
}

export interface HabitItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDates: string[]; // YYYY-MM-DD (IST)
}

export interface TodayData {
  prioritiesByDate: Record<string, PriorityItem[]>;
  todos: TodoItem[];
  scheduleByDate: Record<string, TimeBlock[]>;
  habits: HabitItem[];
  dailyNotesByDate: Record<string, string>;
}

/* 2. WORK & GROWTH */
export type JobStage = 'Applied' | 'Assessment' | 'Interview' | 'Offer' | 'Rejected';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  ctc: string;
  stage: JobStage;
  appliedDate: string;
  nextStepDate?: string;
  link?: string;
  notes: string;
}

export interface DsaProblem {
  id: string;
  name: string;
  platform: 'LeetCode' | 'GeeksforGeeks' | 'Codeforces' | 'HackerRank' | 'CodeChef' | 'Other';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  date: string;
  solved: boolean;
  link?: string;
  notes: string;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  progress: number; // 0-100
  targetDate?: string;
  status: 'Planned' | 'In Progress' | 'Completed';
  notes: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  status: 'Idea' | 'Active' | 'Paused' | 'Launched';
  techStack: string;
  repoUrl?: string;
  liveUrl?: string;
  updatedAt: string;
}

export interface WorkData {
  jobs: JobApplication[];
  dsa: DsaProblem[];
  courses: CourseItem[];
  projects: ProjectItem[];
}

/* 3. HEALTH & MIND */
export interface SleepLog {
  date: string;
  hours: number;
  bedTime: string;
  wakeTime: string;
  quality: number; // 1-5
}

export interface WaterLog {
  date: string;
  glasses: number; // each 250ml
  goal: number;
}

export interface WorkoutLog {
  id: string;
  date: string;
  type: string;
  durationMin: number;
  calories?: number;
  notes: string;
}

export interface BodyMetricLog {
  date: string;
  weightKg?: number;
  steps?: number;
}

export interface MoodCheckIn {
  date: string;
  mood: MoodTag;
  energy: number; // 1-5
  gratitude: string;
  reflection: string;
}

export interface HealthData {
  sleepLogs: Record<string, SleepLog>;
  waterLogs: Record<string, WaterLog>;
  workouts: WorkoutLog[];
  bodyMetrics: Record<string, BodyMetricLog>;
  moodLogs: Record<string, MoodCheckIn>;
}

/* 4. MONEY (INR strictly) */
export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMode: 'UPI' | 'Card' | 'Cash' | 'Bank Transfer';
}

export interface BudgetCategory {
  id: string;
  category: string;
  monthlyLimit: number;
}

export interface BillSubscription {
  id: string;
  name: string;
  amount: number;
  cycle: 'Monthly' | 'Quarterly' | 'Yearly' | 'One-time';
  dueDay: number; // 1-31
  category: string;
  paidMonths: string[]; // YYYY-MM
  autopay: boolean;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  kind: 'savings' | 'wishlist';
  priority: 'high' | 'medium' | 'low';
  notes: string;
}

export interface MoneyData {
  transactions: Transaction[];
  budgets: BudgetCategory[];
  bills: BillSubscription[];
  goals: SavingsGoal[];
}

/* 5. Friends & Family */
export interface ImportantDate {
  id: string;
  person: string;
  occasion: string;
  date: string; // YYYY-MM-DD (month/day used for annual recurrence)
  relation: string;
  notes: string;
}

export interface ContactItem {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email?: string;
  city?: string;
  notes: string;
}

export interface MealPlanDay {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  checked: boolean;
}

export interface ChoreItem {
  id: string;
  title: string;
  frequency: 'Daily' | 'Weekly' | 'Bi-weekly' | 'Monthly';
  dayHint: string;
  lastDoneDate?: string;
  done: boolean;
}

export interface LifeData {
  importantDates: ImportantDate[];
  contacts: ContactItem[];
  mealPlan: MealPlanDay[];
  groceries: GroceryItem[];
  chores: ChoreItem[];
}

/* 6. Bucket List */
export interface BucketTravelItem {
  id: string;
  title: string;
  kind: 'Bucket List' | 'Travel';
  location?: string;
  estimatedBudgetInr?: number;
  targetYear?: string;
  status: 'Dreaming' | 'Planned' | 'Completed';
  notes: string;
}

export interface WatchItem {
  id: string;
  title: string;
  kind: 'Movie' | 'TV Series' | 'Anime' | 'Documentary';
  genre: string;
  status: 'To Watch' | 'Watching' | 'Completed';
  rating?: number; // 1-5
  notes: string;
}

export interface BookHobbyItem {
  id: string;
  title: string;
  kind: 'Book' | 'Hobby';
  authorOrFocus: string;
  progress: number; // 0-100
  status: 'Planned' | 'Active' | 'Completed';
  notes: string;
}

export interface FunData {
  bucketList: BucketTravelItem[];
  watchlist: WatchItem[];
  booksAndHobbies: BookHobbyItem[];
}

/* 7. CALENDAR & RESET (Calendar + Challenges + Vision) */
export interface ReviewEntry {
  id: string;
  periodType: 'monthly' | 'yearly';
  periodKey: string; // e.g., 2026-12 or 2027
  wins: string;
  challenges: string;
  lessons: string;
  nextFocus: string;
  updatedAt: string;
}

export type ChallengeTemplate =
  | '7-day'
  | '21-day'
  | '30-day'
  | '60-day'
  | '90-day'
  | 'Yearly'
  | 'Custom';

export type ChallengeCategory =
  | 'Fitness'
  | 'Coding'
  | 'Reading'
  | 'Learning'
  | 'Discipline'
  | 'Productivity'
  | 'No-spending'
  | 'Early wake-up'
  | 'Social media detox'
  | 'Daily consistency';

export interface ChallengeItem {
  id: string;
  title: string;
  template: ChallengeTemplate;
  category: ChallengeCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  completedDates: string[];
  reward: string;
  status: 'active' | 'completed';
  notes: string;
}

export type VisionAreaKey =
  | 'Dream Lifestyle'
  | 'Career'
  | 'Financial'
  | 'Health'
  | 'Relationship'
  | 'Travel'
  | 'Dream House'
  | 'Dream Car'
  | 'Ideal Future Self';

export interface VisionBoardItem {
  id: string;
  title: string;
  area: VisionAreaKey;
  caption: string;
  photo?: PhotoMeta;
  createdAt: string;
}

export interface VisionMilestone {
  id: string;
  title: string;
  horizon: '1-year' | '3-year' | '5-year' | '10-year';
  area: VisionAreaKey;
  progress: number;
  done: boolean;
}

export interface FutureLetter {
  id: string;
  title: string;
  writtenDate: string;
  openDate: string;
  content: string;
}

export interface VisionData {
  statement: string;
  horizons: {
    '1-year': string;
    '3-year': string;
    '5-year': string;
    '10-year': string;
  };
  lifeAreas: Record<VisionAreaKey, string>;
  valuesAndPriorities: string[];
  quotes: { id: string; text: string; author: string }[];
  boardItems: VisionBoardItem[];
  milestones: VisionMilestone[];
  letters: FutureLetter[];
}

export interface CalendarResetData {
  reviews: ReviewEntry[];
  challenges: ChallengeItem[];
  vision: VisionData;
}

/* 8. Self-Reflection */
export type IdentitySectionId =
  | 'self-identity'
  | 'ideal-self'
  | 'values-beliefs'
  | 'principles-rules'
  | 'motivation-inspiration'
  | 'self-improvement'
  | 'achievements'
  | 'lessons'
  | 'regrets-reflections'
  | 'periodic-reflection';

export interface IdentityEntry {
  id: string;
  sectionId: IdentitySectionId;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  promptTag?: string; // e.g., Daily, Weekly, Monthly, Yearly
  photos: PhotoMeta[];
  createdAt: string;
  updatedAt: string;
}

export interface IdentityData {
  entries: IdentityEntry[];
}

/* 9. PERSONAL DIARY (Date-by-Date) */
export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD (IST)
  time: string; // HH:mm
  title: string;
  content: string;
  mood: MoodTag;
  favourite: boolean;
  photos: PhotoMeta[];
  createdAt: string;
  updatedAt: string;
}

export interface DiaryData {
  entries: DiaryEntry[];
}

export interface AppSettings {
  seasonPreference: SeasonPreference;
  theme: ThemeMode;
  ownerName: string;
  appName?: string;
  appSubtitle?: string;
}

export interface LifeOSState {
  version: number;
  settings: AppSettings;
  today: TodayData;
  work: WorkData;
  health: HealthData;
  money: MoneyData;
  life: LifeData;
  fun: FunData;
  calendar: CalendarResetData;
  identity: IdentityData;
  diary: DiaryData;
  lastUpdated: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  mode: 'firebase' | 'local';
}
