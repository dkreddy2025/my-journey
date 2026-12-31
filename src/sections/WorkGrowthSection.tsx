import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Check,
  Code2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { JOB_STAGES } from '../data/constants';
import { uid } from '../lib/ist';
import type { DsaProblem, JobStage } from '../types/lifeos';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ResumeCertificationsSection } from '../components/ResumeCertificationsSection';

const STAGE_COLOR: Record<JobStage, string> = {
  Applied: '#38bdf8',
  Assessment: '#f59e0b',
  Interview: '#a855f7',
  Offer: '#10b981',
  Rejected: '#f43f5e',
};

export const WorkGrowthSection: React.FC = () => {
  const { state, updateState, ist, notify, activeWorkTab: tab, setActiveWorkTab: setTab } = useLifeOS();

  // Job form
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [ctc, setCtc] = useState('');
  const [jobStage, setJobStage] = useState<JobStage>('Applied');
  const [jobLink, setJobLink] = useState('');
  const [jobNotes, setJobNotes] = useState('');
  const [jobStageFilter, setJobStageFilter] = useState<JobStage | 'All'>('All');

  const addJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    updateState((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        jobs: [
          {
            id: uid('job'),
            company: company.trim(),
            role: role.trim(),
            location: location.trim() || 'India / Remote',
            ctc: ctc.trim() || 'TBD',
            stage: jobStage,
            appliedDate: ist.dateKey,
            link: jobLink.trim(),
            notes: jobNotes.trim(),
          },
          ...prev.work.jobs,
        ],
      },
    }));
    setCompany('');
    setRole('');
    setLocation('');
    setCtc('');
    setJobLink('');
    setJobNotes('');
    notify('Application added');
  };

  const moveJobStage = (id: string, stage: JobStage) => {
    updateState((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        jobs: prev.work.jobs.map((j) => (j.id === id ? { ...j, stage } : j)),
      },
    }));
  };

  const deleteJob = (id: string) => {
    updateState((prev) => ({
      ...prev,
      work: { ...prev.work, jobs: prev.work.jobs.filter((j) => j.id !== id) },
    }));
  };

  // DSA form
  const [dsaName, setDsaName] = useState('');
  const [dsaPlatform, setDsaPlatform] = useState<DsaProblem['platform']>('LeetCode');
  const [dsaDiff, setDsaDiff] = useState<DsaProblem['difficulty']>('Medium');
  const [dsaTopic, setDsaTopic] = useState('');
  const [dsaNotes, setDsaNotes] = useState('');
  const [dsaDiffFilter, setDsaDiffFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');

  const addDsa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsaName.trim()) return;
    updateState((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        dsa: [
          {
            id: uid('dsa'),
            name: dsaName.trim(),
            platform: dsaPlatform,
            difficulty: dsaDiff,
            topic: dsaTopic.trim() || 'General',
            date: ist.dateKey,
            solved: true,
            notes: dsaNotes.trim(),
          },
          ...prev.work.dsa,
        ],
      },
    }));
    setDsaName('');
    setDsaTopic('');
    setDsaNotes('');
    notify('DSA problem logged');
  };

  // Course form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseProvider, setCourseProvider] = useState('');
  const [courseCategory, setCourseCategory] = useState('Engineering');
  const [courseTarget, setCourseTarget] = useState('');

  const addCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        courses: [
          {
            id: uid('crs'),
            title: courseTitle.trim(),
            provider: courseProvider.trim() || 'Self-Study',
            category: courseCategory,
            progress: 0,
            targetDate: courseTarget || undefined,
            status: 'Planned',
            notes: '',
          },
          ...prev.work.courses,
        ],
      },
    }));
    setCourseTitle('');
    setCourseProvider('');
    setCourseTarget('');
    notify('Course added');
  };

  // Project form
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projStack, setProjStack] = useState('');
  const [projRepo, setProjRepo] = useState('');
  const [projLive, setProjLive] = useState('');

  const addProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    updateState((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        projects: [
          {
            id: uid('prj'),
            name: projName.trim(),
            description: projDesc.trim(),
            status: 'Active',
            techStack: projStack.trim(),
            repoUrl: projRepo.trim(),
            liveUrl: projLive.trim(),
            updatedAt: ist.dateKey,
          },
          ...prev.work.projects,
        ],
      },
    }));
    setProjName('');
    setProjDesc('');
    setProjStack('');
    setProjRepo('');
    setProjLive('');
    notify('Project added');
  };

  const dsaSolved = state.work.dsa.filter((p) => p.solved).length;
  const visibleJobs = state.work.jobs.filter((j) =>
    jobStageFilter === 'All' ? true : j.stage === jobStageFilter
  );

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Work & Growth"
        subtitle="Career pipeline, DSA practice, courses & active builds"
        badge={`${state.work.jobs.length} Applications · ${dsaSolved} DSA Solved`}
      />

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'jobs', label: 'Jobs & Interviews', icon: Briefcase },
            { id: 'dsa', label: 'DSA & Coding', icon: Code2 },
            { id: 'courses', label: 'Courses & Study', icon: GraduationCap },
            { id: 'projects', label: 'Active Projects', icon: FolderGit2 },
            { id: 'resume', label: 'Resume & Certifications', icon: Award },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === id ? 'btn-accent' : 'glass-subtle text-secondary hover:text-primary'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* JOBS BOARD */}
      {tab === 'jobs' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Job Application
            </h3>
            <form onSubmit={addJob} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Bengaluru)" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={ctc} onChange={(e) => setCtc(e.target.value)} placeholder="CTC (e.g. ₹22 LPA)" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <select value={jobStage} onChange={(e) => setJobStage(e.target.value as JobStage)} className="glass-input rounded-xl px-3 py-2 text-sm">
                {JOB_STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input value={jobLink} onChange={(e) => setJobLink(e.target.value)} placeholder="Job URL (optional)" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={jobNotes} onChange={(e) => setJobNotes(e.target.value)} placeholder="Notes / referral..." className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold">
                <Plus className="h-4 w-4" /> Add Role
              </button>
            </form>
          </GlassCard>

          {/* Stage summary pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setJobStageFilter('All')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${jobStageFilter === 'All' ? 'bg-white/25 text-primary' : 'glass-subtle text-muted'}`}
            >
              All ({state.work.jobs.length})
            </button>
            {JOB_STAGES.map((stage) => {
              const count = state.work.jobs.filter((j) => j.stage === stage).length;
              return (
                <button
                  key={stage}
                  onClick={() => setJobStageFilter(stage)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${jobStageFilter === stage ? 'ring-2 ring-white/40 text-primary' : 'glass-subtle text-secondary'}`}
                >
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: STAGE_COLOR[stage] }} />
                  {stage} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {visibleJobs.length === 0 && (
              <GlassCard className="md:col-span-2 text-center text-sm text-muted py-8">
                No job applications in this stage.
              </GlassCard>
            )}
            {visibleJobs.map((job) => (
              <GlassCard key={job.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-primary">{job.company}</h4>
                    <p className="text-sm text-secondary">{job.role}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {job.link && (
                      <a
                        href={job.link}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-primary"
                        aria-label="Open job link"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="rounded-lg p-1.5 text-muted hover:text-rose-400"
                      aria-label="Delete job"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-muted">
                  <span>{job.location}</span>
                  <span>·</span>
                  <span className="font-medium text-primary">{job.ctc}</span>
                  <span>·</span>
                  <span>Applied {job.appliedDate}</span>
                </div>
                {job.notes && <p className="text-xs text-secondary">{job.notes}</p>}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {JOB_STAGES.map((stage) => {
                    const active = job.stage === stage;
                    return (
                      <button
                        key={stage}
                        onClick={() => moveJobStage(job.id, stage)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                          active ? 'text-white shadow' : 'bg-slate-500/15 text-muted hover:text-primary'
                        }`}
                        style={active ? { background: STAGE_COLOR[stage] } : undefined}
                      >
                        {stage}
                      </button>
                    );
                  })}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* DSA TRACKER */}
      {tab === 'dsa' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Log DSA / Coding Problem
            </h3>
            <form onSubmit={addDsa} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <input value={dsaName} onChange={(e) => setDsaName(e.target.value)} placeholder="Problem name *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <select value={dsaPlatform} onChange={(e) => setDsaPlatform(e.target.value as DsaProblem['platform'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>LeetCode</option>
                <option>GeeksforGeeks</option>
                <option>Codeforces</option>
                <option>HackerRank</option>
                <option>CodeChef</option>
                <option>Other</option>
              </select>
              <select value={dsaDiff} onChange={(e) => setDsaDiff(e.target.value as DsaProblem['difficulty'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
              <input value={dsaTopic} onChange={(e) => setDsaTopic(e.target.value)} placeholder="Topic (DP, Trees...)" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent inline-flex items-center justify-center gap-1 rounded-xl py-2 text-sm font-semibold">
                <Plus className="h-4 w-4" /> Log
              </button>
              <input value={dsaNotes} onChange={(e) => setDsaNotes(e.target.value)} placeholder="Key intuition, time/space complexity notes..." className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2 lg:col-span-6" />
            </form>
          </GlassCard>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDsaDiffFilter(d)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${dsaDiffFilter === d ? 'bg-white/25 text-primary' : 'glass-subtle text-muted'}`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {state.work.dsa
              .filter((p) => (dsaDiffFilter === 'All' ? true : p.difficulty === dsaDiffFilter))
              .map((p) => (
                <GlassCard key={p.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          work: {
                            ...prev.work,
                            dsa: prev.work.dsa.map((x) =>
                              x.id === p.id ? { ...x, solved: !x.solved } : x
                            ),
                          },
                        }))
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        p.solved ? 'border-transparent bg-emerald-500 text-white' : 'border-slate-400/40'
                      }`}
                    >
                      {p.solved && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-primary">{p.name}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            p.difficulty === 'Easy'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : p.difficulty === 'Medium'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {p.difficulty}
                        </span>
                        <span className="text-[11px] text-muted">{p.platform} · {p.topic} · {p.date}</span>
                      </div>
                      {p.notes && <p className="mt-1 text-xs text-secondary">{p.notes}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        work: { ...prev.work, dsa: prev.work.dsa.filter((x) => x.id !== p.id) },
                      }))
                    }
                    className="self-end rounded-lg p-1.5 text-muted hover:text-rose-400 sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </GlassCard>
              ))}
          </div>
        </div>
      )}

      {/* COURSES & STUDY */}
      {tab === 'courses' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Course / Study Track
            </h3>
            <form onSubmit={addCourse} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Course / skill title *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <input value={courseProvider} onChange={(e) => setCourseProvider(e.target.value)} placeholder="Provider / resource" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input type="date" value={courseTarget} onChange={(e) => setCourseTarget(e.target.value)} className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add Course</button>
              <select value={courseCategory} onChange={(e) => setCourseCategory(e.target.value)} className="glass-input rounded-xl px-3 py-2 text-xs">
                <option>Engineering</option>
                <option>Architecture</option>
                <option>Frontend</option>
                <option>Backend</option>
                <option>AI / ML</option>
                <option>Communication</option>
              </select>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.work.courses.map((c) => (
              <GlassCard key={c.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-primary">{c.title}</h4>
                    <p className="text-xs text-muted">{c.provider} · {c.category}{c.targetDate ? ` · Target ${c.targetDate}` : ''}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        work: { ...prev.work, courses: prev.work.courses.filter((x) => x.id !== c.id) },
                      }))
                    }
                    className="rounded-lg p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary">{c.status}</span>
                    <span className="font-semibold text-primary">{c.progress}%</span>
                  </div>
                  <ProgressBar value={c.progress} />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={c.progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateState((prev) => ({
                        ...prev,
                        work: {
                          ...prev.work,
                          courses: prev.work.courses.map((x) =>
                            x.id === c.id
                              ? {
                                  ...x,
                                  progress: val,
                                  status: val === 100 ? 'Completed' : val > 0 ? 'In Progress' : 'Planned',
                                }
                              : x
                          ),
                        },
                      }));
                    }}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* PROJECTS */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Active Project
            </h3>
            <form onSubmit={addProject} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <input value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project name *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input value={projStack} onChange={(e) => setProjStack(e.target.value)} placeholder="Tech stack" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={projRepo} onChange={(e) => setProjRepo(e.target.value)} placeholder="GitHub / Repo URL" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={projLive} onChange={(e) => setProjLive(e.target.value)} placeholder="Live URL" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={projDesc} onChange={(e) => setProjDesc(e.target.value)} placeholder="Short description..." className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2 lg:col-span-3" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add Project</button>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.work.projects.map((pr) => (
              <GlassCard key={pr.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-primary">{pr.name}</h4>
                    <p className="mt-0.5 text-xs text-secondary">{pr.description}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        work: { ...prev.work, projects: prev.work.projects.filter((x) => x.id !== pr.id) },
                      }))
                    }
                    className="rounded-lg p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {pr.techStack && <p className="text-[11px] text-muted">Stack: {pr.techStack}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    value={pr.status}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        work: {
                          ...prev.work,
                          projects: prev.work.projects.map((x) =>
                            x.id === pr.id
                              ? { ...x, status: e.target.value as typeof pr.status, updatedAt: ist.dateKey }
                              : x
                          ),
                        },
                      }))
                    }
                    className="glass-input rounded-lg px-2.5 py-1 text-xs"
                  >
                    <option>Idea</option>
                    <option>Active</option>
                    <option>Paused</option>
                    <option>Launched</option>
                  </select>
                  <div className="flex gap-2">
                    {pr.repoUrl && (
                      <a href={pr.repoUrl} target="_blank" rel="noreferrer" className="glass-subtle rounded-lg px-2.5 py-1 text-xs text-primary hover:bg-white/15">
                        Repo ↗
                      </a>
                    )}
                    {pr.liveUrl && (
                      <a href={pr.liveUrl} target="_blank" rel="noreferrer" className="glass-subtle rounded-lg px-2.5 py-1 text-xs text-primary hover:bg-white/15">
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* RESUME & CERTIFICATIONS */}
      {tab === 'resume' && <ResumeCertificationsSection />}
    </div>
  );
};
