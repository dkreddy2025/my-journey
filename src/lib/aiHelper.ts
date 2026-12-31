import type { MoodTag, TodoItem } from '../types/lifeos';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant';

export const hasGroqKey = Boolean(import.meta.env.VITE_GROQ_API_KEY);

export interface DiaryInsightResult {
  reflection: string;
  moodInsight: string;
  tomorrowTip: string;
  source: 'groq' | 'local';
}

export interface PrioritySuggestionResult {
  picks: string[];
  note: string;
  source: 'groq' | 'local';
}

async function callGroq(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  if (!apiKey) throw new Error('Missing VITE_GROQ_API_KEY');

  const res = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.55,
      max_tokens: 260,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq request failed (${res.status})`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content?.trim() || '';
}

export async function reflectOnDiaryEntry(
  title: string,
  content: string,
  mood: MoodTag
): Promise<DiaryInsightResult> {
  if (hasGroqKey) {
    try {
      const raw = await callGroq(
        'You are a calm, grounded personal reflection companion. Respond strictly as JSON with keys "reflection" (exactly 2 warm, thoughtful sentences), "moodInsight" (1 concise sentence interpreting the mood), and "tomorrowTip" (1 practical, gentle action tip for tomorrow). No markdown fences.',
        `Title: ${title}\nMood: ${mood}\nEntry: ${content}`
      );
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleaned) as Partial<DiaryInsightResult>;
      if (parsed.reflection && parsed.moodInsight && parsed.tomorrowTip) {
        return {
          reflection: parsed.reflection,
          moodInsight: parsed.moodInsight,
          tomorrowTip: parsed.tomorrowTip,
          source: 'groq',
        };
      }
    } catch {
      // fall through gracefully to local insight
    }
  }

  // Smart local fallback when VITE_GROQ_API_KEY is absent or offline
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const moodMap: Record<MoodTag, { insight: string; tip: string }> = {
    Calm: {
      insight: 'A calm state is a strong signal of nervous-system balance and intentional pacing.',
      tip: 'Protect the first 60 minutes tomorrow morning before checking notifications.',
    },
    Happy: {
      insight: 'Moments of genuine lightness anchor long-term motivation and emotional resilience.',
      tip: 'Repeat one small habit from today that contributed to this energy.',
    },
    Energized: {
      insight: 'High momentum works best when directed at one concrete, high-leverage outcome.',
      tip: 'Channel tomorrow’s peak morning energy into your hardest creative or coding task.',
    },
    Focused: {
      insight: 'Clarity compounds quickly when you remove distractions and honor single-tasking.',
      tip: 'Lock in a dedicated 90-minute focus block tomorrow with your phone out of reach.',
    },
    Grateful: {
      insight: 'Noticing what is already going well shifts attention from scarcity to steady confidence.',
      tip: 'Send a quick appreciative message to someone who crossed your mind today.',
    },
    Tired: {
      insight: 'Fatigue is honest feedback — steady recovery keeps consistency sustainable.',
      tip: 'Prioritize an earlier wind-down tonight and trim tomorrow’s list to essentials.',
    },
    Stressed: {
      insight: 'Pressure often peaks when too many open loops compete for attention at once.',
      tip: 'Write down the single smallest next step tomorrow and let the rest wait.',
    },
    Reflective: {
      insight: 'Stepping back to observe your patterns turns daily experience into lasting self-knowledge.',
      tip: 'Pick one lesson from this entry and translate it into a tiny action tomorrow.',
    },
  };

  const info = moodMap[mood] || moodMap.Reflective;
  return {
    reflection: `You captured "${title}" with ${wordCount} thoughtful word${wordCount === 1 ? '' : 's'}, pausing to give this moment honest space. Taking time to process days like this builds quiet clarity over the long run.`,
    moodInsight: info.insight,
    tomorrowTip: info.tip,
    source: 'local',
  };
}

export async function suggestTopThreePriorities(
  todos: TodoItem[]
): Promise<PrioritySuggestionResult> {
  const open = todos.filter((t) => !t.done);
  if (open.length === 0) {
    return {
      picks: [],
      note: 'All tasks are already done — add a few to-dos to generate suggestions.',
      source: 'local',
    };
  }

  if (hasGroqKey) {
    try {
      const list = open
        .map((t, i) => `${i + 1}. [${t.priority.toUpperCase()} | ${t.category}] ${t.text}`)
        .join('\n');
      const raw = await callGroq(
        'Pick the 3 highest-impact tasks from this to-do list for today. Respond strictly as JSON with keys "picks" (array of up to 3 exact task strings) and "note" (1 brief encouraging sentence). No markdown fences.',
        list
      );
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleaned) as Partial<PrioritySuggestionResult>;
      if (Array.isArray(parsed.picks) && parsed.picks.length > 0) {
        return {
          picks: parsed.picks.slice(0, 3).map(String),
          note: parsed.note || 'Prioritized by impact and urgency.',
          source: 'groq',
        };
      }
    } catch {
      // fall through gracefully
    }
  }

  const rank = { high: 3, medium: 2, low: 1 };
  const sorted = [...open].sort((a, b) => rank[b.priority] - rank[a.priority]);
  return {
    picks: sorted.slice(0, 3).map((t) => t.text),
    note: 'Ranked locally by task priority (high → medium → low). Set VITE_GROQ_API_KEY in .env for live AI ranking.',
    source: 'local',
  };
}
