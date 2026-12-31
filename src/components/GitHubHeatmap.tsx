import React, { useEffect, useState } from 'react';
import { ExternalLink, Github } from 'lucide-react';
import { PROFILE } from '../config/profile';
import { GlassCard } from './ui/GlassCard';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionResponse {
  total?: Record<string, number>;
  contributions?: ContributionDay[];
}

const LEVEL_CLASS = [
  'bg-slate-500/15',
  'bg-[#6e9f91]/30',
  'bg-[#6e9f91]/55',
  'bg-[#6e9f91]/80',
  'bg-[#6e9f91]',
];

export const GitHubHeatmap: React.FC<{ username?: string }> = ({
  username = PROFILE.githubUsername,
}) => {
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP error');
        return res.json() as Promise<ContributionResponse>;
      })
      .then((data) => {
        if (!active) return;
        const rows = data.contributions || [];
        const recent = rows.slice(-140); // crisp 20-week rolling window
        const sum = recent.reduce((acc, d) => acc + d.count, 0);
        setDays(recent);
        setTotal(data.total?.lastYear ?? sum);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [username]);

  // Group into 7-row columns (weeks)
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <GlassCard className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Github className="h-4 w-4 text-primary" />
          <h3 className="font-display text-sm font-semibold text-primary">
            GitHub Activity · @{username}
          </h3>
          {total !== null && (
            <span className="tabular-nums rounded-full bg-slate-500/15 px-2 py-0.5 text-[11px] font-medium text-secondary">
              {total.toLocaleString('en-IN')} contributions
            </span>
          )}
        </div>
        <a
          href={`https://github.com/${encodeURIComponent(username)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs text-secondary hover:text-primary transition"
        >
          View Profile <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {status === 'loading' && (
        <div className="h-24 animate-pulse rounded-xl bg-slate-500/10" />
      )}

      {status === 'error' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-400/20 px-4 py-4 text-xs text-muted">
          <span>Live contribution feed unavailable right now (offline or rate-limited).</span>
          <a
            href={`https://github.com/${encodeURIComponent(username)}`}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary hover:underline"
          >
            Open github.com/{username} →
          </a>
        </div>
      )}

      {status === 'ready' && (
        <div className="overflow-x-auto pb-1 no-scrollbar">
          <div className="flex gap-1 min-w-max">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                    className={`h-3 w-3 rounded-[3px] border border-white/5 transition-transform hover:scale-125 ${LEVEL_CLASS[day.level] || LEVEL_CLASS[0]}`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
            <span>Last 20 weeks</span>
            <div className="flex items-center gap-1">
              <span>Less</span>
              {LEVEL_CLASS.map((cls, i) => (
                <span key={i} className={`h-2.5 w-2.5 rounded-[2px] ${cls}`} />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      )}
    </GlassCard>
  );
};
