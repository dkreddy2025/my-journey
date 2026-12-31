import type { LifeOSState } from '../types/lifeos';
import { addDaysToDateKey, getTodayISTKey } from '../lib/ist';
import { PROFILE } from '../config/profile';
import { WEEKDAYS } from './constants';

export function createDefaultState(): LifeOSState {
  const today = getTodayISTKey();
  const yesterday = addDaysToDateKey(today, -1);
  const twoDaysAgo = addDaysToDateKey(today, -2);
  const monthKey = today.slice(0, 7);

  return {
    version: 2,
    lastUpdated: new Date().toISOString(),
    settings: {
      seasonPreference: 'auto',
      theme: 'dark',
      ownerName: PROFILE.greetingName,
      appName: PROFILE.appName,
      appSubtitle: PROFILE.appSubtitle,
    },
    today: {
      prioritiesByDate: {
        [today]: [
          { id: 'pri_1', text: 'Solve 2 medium DSA problems (Trees / DP)', done: false },
          { id: 'pri_2', text: 'Finish system design notes & apply to 2 target roles', done: false },
          { id: 'pri_3', text: '45 min evening workout + 20 min calm reading', done: false },
        ],
      },
      todos: [
        {
          id: 'todo_1',
          text: 'Review resume bullet points for backend role',
          done: false,
          priority: 'high',
          category: 'Career',
          dueDate: today,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'todo_2',
          text: 'Pay broadband bill before due date',
          done: false,
          priority: 'medium',
          category: 'Finance',
          dueDate: addDaysToDateKey(today, 2),
          createdAt: new Date().toISOString(),
        },
        {
          id: 'todo_3',
          text: 'Call Amma & Nanna in the evening',
          done: false,
          priority: 'high',
          category: 'Family',
          dueDate: today,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'todo_4',
          text: 'Backup monthly budget sheet',
          done: true,
          priority: 'low',
          category: 'Personal',
          dueDate: today,
          createdAt: new Date().toISOString(),
        },
      ],
      scheduleByDate: {
        [today]: [
          { id: 'blk_1', startTime: '06:30', endTime: '07:15', title: 'Morning walk & sunlight', tag: 'Health', done: true },
          { id: 'blk_2', startTime: '08:00', endTime: '09:30', title: 'DSA deep focus block', tag: 'Coding', done: false },
          { id: 'blk_3', startTime: '10:30', endTime: '13:00', title: 'Core project / work sprint', tag: 'Work', done: false },
          { id: 'blk_4', startTime: '18:00', endTime: '19:00', title: 'Strength workout', tag: 'Fitness', done: false },
          { id: 'blk_5', startTime: '21:30', endTime: '22:00', title: 'Personal diary & reset', tag: 'Mind', done: false },
        ],
      },
      habits: [
        { id: 'hab_1', name: 'Wake up by 6:30 AM', icon: '🌅', color: '#f59e0b', completedDates: [twoDaysAgo, yesterday] },
        { id: 'hab_2', name: 'DSA Practice (60m)', icon: '💻', color: '#38bdf8', completedDates: [twoDaysAgo, yesterday] },
        { id: 'hab_3', name: 'Exercise / Movement', icon: '🏃', color: '#10b981', completedDates: [yesterday] },
        { id: 'hab_4', name: 'Read 20 pages', icon: '📖', color: '#a855f7', completedDates: [twoDaysAgo, yesterday] },
        { id: 'hab_5', name: 'Evening Diary Check-in', icon: '📓', color: '#ec4899', completedDates: [yesterday] },
      ],
      dailyNotesByDate: {
        [today]: 'Stay calm, protect morning deep-work hours, and focus on one meaningful block at a time.',
      },
    },
    work: {
      jobs: [
        {
          id: 'job_1',
          company: 'Razorpay',
          role: 'Software Engineer (Frontend / Full-Stack)',
          location: 'Bengaluru',
          ctc: '₹22 – ₹28 LPA',
          stage: 'Interview',
          appliedDate: addDaysToDateKey(today, -10),
          nextStepDate: addDaysToDateKey(today, 3),
          link: 'https://razorpay.com/jobs/',
          notes: 'Prepare React performance, state architecture, and API resilience.',
        },
        {
          id: 'job_2',
          company: 'Atlassian',
          role: 'Product Engineer',
          location: 'Remote / Bengaluru',
          ctc: '₹30 – ₹38 LPA',
          stage: 'Assessment',
          appliedDate: addDaysToDateKey(today, -6),
          nextStepDate: addDaysToDateKey(today, 4),
          link: '',
          notes: 'Complete timed coding & UI architecture assignment.',
        },
        {
          id: 'job_3',
          company: 'PhonePe',
          role: 'Full-Stack Engineer',
          location: 'Hyderabad',
          ctc: '₹20 – ₹26 LPA',
          stage: 'Applied',
          appliedDate: addDaysToDateKey(today, -3),
          link: '',
          notes: 'Referral submitted via college senior.',
        },
      ],
      dsa: [
        {
          id: 'dsa_1',
          name: 'LRU Cache',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'HashMap + Doubly Linked List',
          date: yesterday,
          solved: true,
          link: 'https://leetcode.com/problems/lru-cache/',
          notes: 'Clean O(1) get/put using sentinel head & tail nodes.',
        },
        {
          id: 'dsa_2',
          name: 'Binary Tree Maximum Path Sum',
          platform: 'LeetCode',
          difficulty: 'Hard',
          topic: 'Trees / DFS',
          date: twoDaysAgo,
          solved: true,
          link: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
          notes: 'Clamp negative child contributions to 0; track global max.',
        },
        {
          id: 'dsa_3',
          name: 'Longest Increasing Subsequence',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Dynamic Programming',
          date: today,
          solved: false,
          link: 'https://leetcode.com/problems/longest-increasing-subsequence/',
          notes: 'Revisit patience sorting O(n log n) approach.',
        },
      ],
      courses: [
        {
          id: 'crs_1',
          title: 'System Design Primer & Distributed Systems',
          provider: 'Self-Study',
          category: 'Architecture',
          progress: 55,
          targetDate: addDaysToDateKey(today, 30),
          status: 'In Progress',
          notes: 'Currently covering caching strategies and consistent hashing.',
        },
        {
          id: 'crs_2',
          title: 'TypeScript Advanced Patterns',
          provider: 'Total TypeScript',
          category: 'Frontend',
          progress: 80,
          targetDate: addDaysToDateKey(today, 14),
          status: 'In Progress',
          notes: 'Finished generics and conditional types.',
        },
      ],
      projects: [
        {
          id: 'prj_1',
          name: PROFILE.highlightedProject.title,
          description: PROFILE.highlightedProject.description,
          status: 'Active',
          techStack: 'Python, Neural Networks, Automatic Differentiation, Integral Loss',
          repoUrl: PROFILE.github,
          liveUrl: '',
          updatedAt: today,
        },
      ],
    },
    health: {
      sleepLogs: {
        [yesterday]: { date: yesterday, hours: 7.5, bedTime: '23:00', wakeTime: '06:30', quality: 4 },
        [twoDaysAgo]: { date: twoDaysAgo, hours: 6.8, bedTime: '23:45', wakeTime: '06:35', quality: 3 },
      },
      waterLogs: {
        [today]: { date: today, glasses: 5, goal: 10 },
        [yesterday]: { date: yesterday, glasses: 9, goal: 10 },
      },
      workouts: [
        {
          id: 'wrk_1',
          date: yesterday,
          type: 'Strength Training (Upper Body)',
          durationMin: 50,
          calories: 320,
          notes: 'Felt strong on overhead press and pull-ups.',
        },
        {
          id: 'wrk_2',
          date: twoDaysAgo,
          type: 'Morning Run',
          durationMin: 30,
          calories: 280,
          notes: 'Easy 4.5 km pace in cool morning air.',
        },
      ],
      bodyMetrics: {
        [yesterday]: { date: yesterday, weightKg: 70.4, steps: 8450 },
        [twoDaysAgo]: { date: twoDaysAgo, weightKg: 70.6, steps: 7120 },
      },
      moodLogs: {
        [today]: {
          date: today,
          mood: 'Calm',
          energy: 4,
          gratitude: 'Grateful for peaceful mornings, good health, and supportive family.',
          reflection: 'Keep today simple and focused.',
        },
      },
    },
    money: {
      transactions: [
        { id: 'txn_1', type: 'income', amount: 85000, category: 'Salary', description: 'Monthly Salary', date: `${monthKey}-01`, paymentMode: 'Bank Transfer' },
        { id: 'txn_2', type: 'expense', amount: 16500, category: 'Rent & Utilities', description: 'Apartment rent', date: `${monthKey}-03`, paymentMode: 'UPI' },
        { id: 'txn_3', type: 'expense', amount: 3450, category: 'Groceries', description: 'Monthly groceries & fruits', date: `${monthKey}-06`, paymentMode: 'UPI' },
        { id: 'txn_4', type: 'expense', amount: 1199, category: 'Subscriptions', description: 'Fiber broadband plan', date: `${monthKey}-08`, paymentMode: 'Card' },
        { id: 'txn_5', type: 'expense', amount: 1850, category: 'Health & Fitness', description: 'Gym membership renewal', date: `${monthKey}-10`, paymentMode: 'UPI' },
        { id: 'txn_6', type: 'expense', amount: 980, category: 'Food & Dining', description: 'Weekend dinner with friends', date: yesterday, paymentMode: 'UPI' },
      ],
      budgets: [
        { id: 'bud_1', category: 'Rent & Utilities', monthlyLimit: 18000 },
        { id: 'bud_2', category: 'Groceries', monthlyLimit: 6000 },
        { id: 'bud_3', category: 'Food & Dining', monthlyLimit: 4000 },
        { id: 'bud_4', category: 'Transport & Fuel', monthlyLimit: 3000 },
        { id: 'bud_5', category: 'Subscriptions', monthlyLimit: 2000 },
        { id: 'bud_6', category: 'Health & Fitness', monthlyLimit: 2500 },
        { id: 'bud_7', category: 'Learning & Books', monthlyLimit: 2000 },
      ],
      bills: [
        { id: 'bill_1', name: 'Apartment Rent', amount: 16500, cycle: 'Monthly', dueDay: 5, category: 'Rent & Utilities', paidMonths: [monthKey], autopay: false },
        { id: 'bill_2', name: 'Fiber Broadband', amount: 1199, cycle: 'Monthly', dueDay: 18, category: 'Subscriptions', paidMonths: [monthKey], autopay: true },
        { id: 'bill_3', name: 'Mobile Postpaid', amount: 599, cycle: 'Monthly', dueDay: 22, category: 'Subscriptions', paidMonths: [], autopay: true },
        { id: 'bill_4', name: 'Term Health Insurance', amount: 14500, cycle: 'Yearly', dueDay: 15, category: 'Health & Fitness', paidMonths: [], autopay: false },
      ],
      goals: [
        {
          id: 'gol_1',
          title: 'Emergency Fund (6 Months)',
          targetAmount: 300000,
          currentAmount: 145000,
          targetDate: '2027-12-31',
          kind: 'savings',
          priority: 'high',
          notes: 'Keep liquid in high-yield FD / liquid fund.',
        },
        {
          id: 'gol_2',
          title: 'Ergonomic Chair & Desk Setup',
          targetAmount: 35000,
          currentAmount: 12000,
          targetDate: '2027-06-30',
          kind: 'wishlist',
          priority: 'medium',
          notes: 'Upgrade posture and home workspace comfort.',
        },
      ],
    },
    life: {
      importantDates: [
        { id: 'imp_1', person: 'Amma', occasion: 'Birthday', date: addDaysToDateKey(today, 9), relation: 'Mother', notes: 'Order her favorite silk saree & cake.' },
        { id: 'imp_2', person: 'Nanna', occasion: 'Birthday', date: '2027-05-14', relation: 'Father', notes: 'Plan a family dinner.' },
        { id: 'imp_3', person: 'Ravi', occasion: 'Birthday', date: addDaysToDateKey(today, 22), relation: 'Close Friend', notes: 'Send a thoughtful call and gift.' },
      ],
      contacts: [
        { id: 'cnt_1', name: 'Dr. Prasad Rao', relation: 'Family Physician', phone: '+91 98480 12345', city: 'Hyderabad', notes: 'Morning clinic 9:30 AM – 1:00 PM.' },
        { id: 'cnt_2', name: 'Karthik Reddy', relation: 'College Senior / Mentor', phone: '+91 90001 54321', city: 'Bengaluru', notes: 'Career advice & referrals.' },
      ],
      mealPlan: WEEKDAYS.map((day, idx) => ({
        day,
        breakfast: idx % 2 === 0 ? 'Idli & sambar + filter coffee' : 'Oats with banana & almonds',
        lunch: idx % 3 === 0 ? 'Rice, dal, seasonal veg curry & curd' : 'Chapati, paneer/chicken curry & salad',
        dinner: idx % 2 === 0 ? 'Dosa with peanut chutney' : 'Millet khichdi & sautéed veggies',
        snacks: 'Roasted makhana / seasonal fruit',
      })),
      groceries: [
        { id: 'gro_1', name: 'Milk & Curd', quantity: '2 L / 500g', category: 'Dairy', checked: false },
        { id: 'gro_2', name: 'Bananas & Apples', quantity: '1 dozen / 6 pcs', category: 'Fruits', checked: false },
        { id: 'gro_3', name: 'Toor Dal & Sona Masoori Rice', quantity: '1 kg / 5 kg', category: 'Pantry', checked: true },
        { id: 'gro_4', name: 'Eggs', quantity: '12 pcs', category: 'Protein', checked: false },
      ],
      chores: [
        { id: 'chr_1', title: 'Make bed & tidy study desk', frequency: 'Daily', dayHint: 'Morning', done: true, lastDoneDate: today },
        { id: 'chr_2', title: 'Laundry & folding clothes', frequency: 'Weekly', dayHint: 'Sunday', done: false },
        { id: 'chr_3', title: 'Deep clean kitchen & fridge check', frequency: 'Weekly', dayHint: 'Saturday', done: false },
        { id: 'chr_4', title: 'Clean AC filter & fan blades', frequency: 'Monthly', dayHint: '1st weekend', done: false },
      ],
    },
    fun: {
      bucketList: [
        { id: 'buc_1', title: 'Watch sunrise over Araku Valley', kind: 'Travel', location: 'Andhra Pradesh', estimatedBudgetInr: 12000, targetYear: '2027', status: 'Planned', notes: 'Winter road trip with close friends.' },
        { id: 'buc_2', title: 'Ladakh Bike Expedition', kind: 'Travel', location: 'Leh-Ladakh', estimatedBudgetInr: 65000, targetYear: '2028', status: 'Dreaming', notes: 'Build stamina and save up first.' },
        { id: 'buc_3', title: 'Run a sub-25 min 5K race', kind: 'Bucket List', location: 'Hyderabad', estimatedBudgetInr: 1500, targetYear: '2027', status: 'Planned', notes: 'Consistent morning runs 3x/week.' },
      ],
      watchlist: [
        { id: 'wtc_1', title: 'Interstellar', kind: 'Movie', genre: 'Sci-Fi', status: 'Completed', rating: 5, notes: 'Timeless soundtrack and emotion.' },
        { id: 'wtc_2', title: 'Severance', kind: 'TV Series', genre: 'Thriller', status: 'Watching', rating: 5, notes: 'Season 2 pacing is gripping.' },
        { id: 'wtc_3', title: 'Attack on Titan', kind: 'Anime', genre: 'Action / Drama', status: 'To Watch', notes: 'Recommended by friends.' },
      ],
      booksAndHobbies: [
        { id: 'bkh_1', title: 'Atomic Habits', kind: 'Book', authorOrFocus: 'James Clear', progress: 70, status: 'Active', notes: 'Focus on environment design & identity-based habits.' },
        { id: 'bkh_2', title: 'The Psychology of Money', kind: 'Book', authorOrFocus: 'Morgan Housel', progress: 100, status: 'Completed', notes: 'Wealth is what you don’t see.' },
        { id: 'bkh_3', title: 'Evening Landscape Photography', kind: 'Hobby', authorOrFocus: 'Golden hour & twilight shots', progress: 35, status: 'Active', notes: 'Practice composition around Hyderabad lakes.' },
      ],
    },
    calendar: {
      reviews: [
        {
          id: 'rev_1',
          periodType: 'yearly',
          periodKey: '2027',
          wins: 'Organizing habits, engineering preparation, Finance & Investments (₹), and long-term reflections in one calm workspace.',
          challenges: 'Staying consistent when motivation dips and avoiding doom-scrolling.',
          lessons: 'Systems beat intensity. Small daily promises build unshakeable self-trust.',
          nextFocus: 'Land a dream engineering role, maintain 6.5–7.5h sleep, save ₹3L emergency fund.',
          updatedAt: today,
        },
      ],
      challenges: [
        {
          id: 'chl_1',
          title: '21-Day Early Wake-Up & Deep Focus',
          template: '21-day',
          category: 'Early wake-up',
          startDate: addDaysToDateKey(today, -4),
          endDate: addDaysToDateKey(today, 16),
          totalDays: 21,
          completedDates: [addDaysToDateKey(today, -4), addDaysToDateKey(today, -3), twoDaysAgo, yesterday],
          reward: 'Buy a great hardcover book + weekend trek',
          status: 'active',
          notes: 'Phone stays outside arm’s reach overnight.',
        },
        {
          id: 'chl_2',
          title: '30-Day DSA Consistency Sprint',
          template: '30-day',
          category: 'Coding',
          startDate: addDaysToDateKey(today, -2),
          endDate: addDaysToDateKey(today, 27),
          totalDays: 30,
          completedDates: [twoDaysAgo, yesterday],
          reward: 'Upgrade mechanical keyboard keycaps',
          status: 'active',
          notes: 'Minimum 1 quality problem solved and documented daily.',
        },
      ],
      vision: {
        statement:
          'To live with clarity, courage, and quiet discipline — building impactful technology, honoring family, staying physically strong, and creating financial freedom while remaining deeply grounded and kind.',
        horizons: {
          '1-year': 'Secure a strong software engineering role, establish consistent fitness & sleep rhythms, build ₹3L emergency cushion, and travel to 2 new places.',
          '3-year': 'Become a senior engineer known for calm execution, support family milestones, invest consistently, and take an international trip.',
          '5-year': 'Lead high-impact systems or build a meaningful product, own a peaceful home base, and enjoy strong health and deep friendships.',
          '10-year': 'Complete location and financial flexibility, mentor younger engineers from Telugu towns, and live an intentional, joyful life.',
        },
        lifeAreas: {
          'Dream Lifestyle': 'Slow mornings with coffee, focused creative work, unhurried evenings with family, and seasonal travel.',
          Career: 'Master full-stack architecture and distributed systems; work with ambitious, kind teams.',
          Financial: 'Debt-free, automated SIP investing, 6-12 months emergency reserve, generous to parents.',
          Health: 'Strong athletic frame, 7.5h restorative sleep, low stress, consistent mobility and outdoor runs.',
          Relationship: 'Deeply loyal, emotionally present, honest communicator with partner, family, and close friends.',
          Travel: 'Explore India deeply (Ladakh, Kerala, Northeast) and experience Japan & Europe.',
          'Dream House': 'Sunlit modern home with a calm workspace, balcony plants, warm wood textures, and space for family.',
          'Dream Car': 'Reliable, refined SUV built for comfortable family highway trips.',
          'Ideal Future Self': 'Composed under pressure, disciplined in small habits, curious learner, and generous listener.',
        },
        valuesAndPriorities: ['Honesty & Integrity', 'Family First', 'Consistency over Hype', 'Physical & Mental Health', 'Lifelong Learning'],
        quotes: [
          { id: 'vq_1', text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard' },
          { id: 'vq_2', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
        ],
        boardItems: [],
        milestones: [
          { id: 'vm_1', title: 'Complete 150 curated DSA problems', horizon: '1-year', area: 'Career', progress: 42, done: false },
          { id: 'vm_2', title: 'Hit ₹3,00,000 Emergency Fund', horizon: '1-year', area: 'Financial', progress: 48, done: false },
          { id: 'vm_3', title: 'Take parents on a memorable vacation', horizon: '3-year', area: 'Relationship', progress: 15, done: false },
        ],
        letters: [
          {
            id: 'let_1',
            title: 'To Kishore, December 2027',
            writtenDate: today,
            openDate: '2027-12-31',
            content:
              'Dear future Kishore, I hope you stayed patient during the hard weeks and kept showing up even when progress felt invisible. Remember why you started: peace of mind, pride in your craft, and taking great care of the people you love.',
          },
        ],
      },
    },
    identity: {
      entries: [
        {
          id: 'ide_1',
          sectionId: 'self-identity',
          date: today,
          title: 'Who I Am Entering 2027',
          content:
            'I am Kishore — someone who values depth over noise, genuine Friends & Family over appearances, and quiet daily improvement. I care deeply about my family and take pride in solving hard problems calmly.',
          photos: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'ide_2',
          sectionId: 'principles-rules',
          date: today,
          title: 'My 3 Core Operating Rules',
          content:
            '1. Never skip two days in a row on a keystone habit.\n2. Sleep and morning clarity come before late-night scrolling.\n3. Spend intentionally in ₹ on health, learning, and experiences with loved ones.',
          photos: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
    diary: {
      entries: [
        {
          id: 'dry_1',
          date: today,
          time: '08:15',
          title: 'Setting Up a Calm, Intentional 2027',
          content:
            'Starting the new chapter with a clean mind and a focused workspace. Taking things one steady season at a time — consistency always brings lasting growth. Grateful for everyone cheering quietly from the sidelines.',
          mood: 'Reflective',
          favourite: true,
          photos: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'dry_2',
          date: yesterday,
          time: '21:40',
          title: 'Quiet Evening Walk & Good Conversation',
          content:
            'Finished an upper-body workout and had a long phone call with home. Felt lighter afterward. Tomorrow I want to protect the first 90 minutes of the morning for deep coding focus.',
          mood: 'Grateful',
          favourite: false,
          photos: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
  };
}
