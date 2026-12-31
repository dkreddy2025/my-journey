# My Journey

A minimal, editorial-style personal life OS workspace built with React, TypeScript, Vite, Tailwind CSS, and Firebase.

## Live Demo
- **Production:** myjourney-dk.vercel.app/(https://myjourney-dk.vercel.app/)

## Features
- **Editorial Login & Auth:** Clean login screen ("My Journey") powered by Firebase Google Sign-In, plus a Local Demo Mode fallback.
- **Overview Dashboard:** Unified home view bringing together daily progress, upcoming events, and quick actions.
- **Career:** Track career goals, applications, skills, and professional milestones.
- **Wellness:** Log daily health routines, fitness habits, and personal well-being metrics.
- **Finance & Investments:** Monitor personal finances, budgets, savings, and investments.
- **Friends & Family:** Keep track of important people, connections, and upcoming birthdays.
- **Birthday Reminders (`src/utils/birthdayReminders.ts`):** Automatic birthday tracking with one-click `mailto:` reminder link generation.
- **Daily Words (`src/components/DailyWordsCard.tsx` & `src/utils/dailyWords.ts`):** Daily English vocabulary builder to expand word usage and practice consistently.
- **Bucket List:** Organize long-term aspirations, travel goals, and life experiences.
- **Schedule:** Plan daily tasks, routines, and time-blocked commitments.
- **Self-Reflection & Journal:** Dedicated spaces for mindful reflection, gratitude, and daily journaling.
- **Cloud Sync & Storage:** Real-time data persistence and file uploads via Firebase Auth, Firestore, and Firebase Storage.

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend / Cloud:** Firebase Authentication, Firestore, Firebase Storage
- **Deployment:** Vercel

## Clone & Run Locally

git clone https://github.com/dkreddy2025/my-journey.git
cd my-journey
npm install
npm run dev

Build for production:

npm run build

## Firebase Setup
In your Firebase Console (`my-journey-e81a7`):
1. Enable **Google** under **Authentication -> Sign-in method**.
2. Add `localhost` and your live Vercel domain (`my-journey-.vercel.app`) under **Authentication -> Settings -> Authorized domains**.
3. Update `src/firebase.ts` if using your own Firebase project configuration.

## Author
- **Kishore Reddy Dudipala** — [GitHub](https://github.com/dkreddy2025) · [LinkedIn](https://linkedin.com/in/kishorereddy945)
