# My Journey — Kishore

A modular, responsive, glassmorphic personal operating system built with **React + TypeScript + Vite + Tailwind CSS**, featuring a live **IST (`Asia/Kolkata`) clock**, an animated **Seasonal Twilight Mountain Canvas** (Spring, Summer, Autumn, Winter + Auto), Dark/Light modes, persistent local storage (`localStorage` + `IndexedDB` for uploaded photos), optional **Firebase Auth / Firestore / Storage** sync, global search (`Ctrl+K` / `⌘K`), reminders badge, and one-click JSON/CSV backup & restore.

## Sections (Exact 9)
1. **Today** — Top 3 priorities, to-do list with filters, daily schedule time blocks, habit tracker with streaks, quick daily note, shortcut to today's diary, and **Daily Telugu Quote** widget (auto-rotates by IST date + shuffle button).
2. **Work & Growth** — Job applications board (`Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), DSA & coding practice log, courses & study planner, active projects tracker.
3. **Health & Mind** — Daily water intake tracker (250 ml glasses + goal), sleep tracker, workout log (plus optional weight & steps), mood check-in & gratitude note.
4. **Money (₹)** — Strictly INR (`₹`) income & expense ledger, monthly budget planner, bills & subscriptions tracker, savings goals & wishlist.
5. **Life & People** — Birthdays & important dates with upcoming reminders, quick contacts, weekly meal planner & grocery list, household chores schedule.
6. **Fun & Wishlist** — Bucket list & travel planner, watchlist (movies/TV/anime/doc), books & hobbies tracker.
7. **Calendar & Reset** — Month / Week / Day calendar views with Diary entry & photo indicator dots, monthly/yearly reviews, **Challenges** sub-section (7/21/30/60/90/Yearly/Custom, 10 categories, streaks, checklist, rewards), and **Vision** sub-section (statement, 1/3/5/10-year horizons, 9 life areas, values, vision board with photo uploads, quotes, milestones, letters to future self).
8. **Personal Identity & Reflection** — *"Understand yourself · Reflect · Evolve"* with 10 editable journal subsections supporting dated entries and optional photo uploads.
9. **Personal Diary (Date-by-Date)** — Date picker + calendar history view with dots, multiple entries per date, mood tags, favourites toggle, multiple photo uploads with gallery strip & lightbox, search and mood filtering.

## Quick Start
```bash
npm install
npm run dev
```

## Optional Firebase Setup
Copy `.env.example` to `.env` and fill in your Firebase project keys to enable cloud Email/Password Auth and Firestore sync. If left blank, the app runs smoothly in **Local Persistence Mode** (`localStorage` + `IndexedDB`).
