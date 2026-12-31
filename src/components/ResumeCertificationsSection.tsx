import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Cloud,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Github,
  GraduationCap,
  HardDrive,
  Linkedin,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { PROFILE } from '../config/profile';
import { useLifeOS } from '../context/LifeOSContext';
import {
  deleteCustomCertificate,
  loadCustomCertificates,
  saveCustomCertificate,
  type CustomCertificateMeta,
} from '../lib/certificatesDb';
import {
  deleteStoredResume,
  formatFileSize,
  loadStoredResume,
  saveResumePdf,
  type StoredResumeMeta,
} from '../lib/resumeDb';
import { GitHubHeatmap } from './GitHubHeatmap';
import { GlassCard, Modal } from './ui/GlassCard';

function getCertUrl(filename: string): string {
  return `/certificates/${encodeURIComponent(filename)}`;
}

function formatUpdatedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface LoadedCustomCert {
  meta: CustomCertificateMeta;
  url: string;
  isObjectUrl: boolean;
}

export const ResumeCertificationsSection: React.FC<{ id?: string }> = ({
  id = 'resume-certifications',
}) => {
  const { user, notify } = useLifeOS();
  const resumeInputRef = useRef<HTMLInputElement | null>(null);
  const resumeUrlRef = useRef<string | null>(null);
  const certObjectUrlsRef = useRef<string[]>([]);

  const [resumeMeta, setResumeMeta] = useState<StoredResumeMeta | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string>(PROFILE.resumePath);
  const [resumeBusy, setResumeBusy] = useState(false);

  const [customCerts, setCustomCerts] = useState<LoadedCustomCert[]>([]);
  const [addCertOpen, setAddCertOpen] = useState(false);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certBusy, setCertBusy] = useState(false);

  const [copiedEmail, setCopiedEmail] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
    filename: string;
    hint: string;
  } | null>(null);

  // Load saved resume
  useEffect(() => {
    let active = true;
    loadStoredResume(user).then((loaded) => {
      if (!active) {
        if (loaded?.isObjectUrl) URL.revokeObjectURL(loaded.url);
        return;
      }
      if (resumeUrlRef.current) {
        URL.revokeObjectURL(resumeUrlRef.current);
        resumeUrlRef.current = null;
      }
      if (loaded) {
        setResumeMeta(loaded.meta);
        setResumeUrl(loaded.url);
        if (loaded.isObjectUrl) resumeUrlRef.current = loaded.url;
      } else {
        setResumeMeta(null);
        setResumeUrl(PROFILE.resumePath);
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  // Load custom uploaded certificates
  useEffect(() => {
    let active = true;
    loadCustomCertificates(user).then((rows) => {
      if (!active) {
        rows.forEach((r) => r.isObjectUrl && URL.revokeObjectURL(r.url));
        return;
      }
      certObjectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      certObjectUrlsRef.current = rows.filter((r) => r.isObjectUrl).map((r) => r.url);
      setCustomCerts(rows);
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    return () => {
      if (resumeUrlRef.current) URL.revokeObjectURL(resumeUrlRef.current);
      certObjectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      notify(`Copied ${PROFILE.email}`);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      notify(PROFILE.email, 'info');
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!(file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      notify('Please select a valid PDF file (.pdf).', 'error');
      return;
    }
    setResumeBusy(true);
    try {
      const saved = await saveResumePdf(file, user);
      if (resumeUrlRef.current) {
        URL.revokeObjectURL(resumeUrlRef.current);
        resumeUrlRef.current = null;
      }
      if (saved.isObjectUrl) resumeUrlRef.current = saved.url;
      setResumeMeta(saved.meta);
      setResumeUrl(saved.url);
      notify(
        saved.meta.mode === 'firebase'
          ? 'Resume uploaded to Firebase Storage'
          : 'Resume saved in IndexedDB'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to upload resume PDF.', 'error');
    } finally {
      setResumeBusy(false);
    }
  };

  const handleRemoveResume = async () => {
    setResumeBusy(true);
    try {
      await deleteStoredResume(user);
      if (resumeUrlRef.current) {
        URL.revokeObjectURL(resumeUrlRef.current);
        resumeUrlRef.current = null;
      }
      setResumeMeta(null);
      setResumeUrl(PROFILE.resumePath);
      notify(`Removed uploaded resume — using ${PROFILE.resumePath}`, 'info');
    } finally {
      setResumeBusy(false);
    }
  };

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certFile) {
      notify('Please attach a PDF file.', 'error');
      return;
    }
    if (!(certFile.type === 'application/pdf' || certFile.name.toLowerCase().endsWith('.pdf'))) {
      notify('Only PDF files are supported.', 'error');
      return;
    }
    setCertBusy(true);
    try {
      const saved = await saveCustomCertificate(certFile, certTitle, certIssuer, user);
      if (saved.isObjectUrl) certObjectUrlsRef.current.push(saved.url);
      setCustomCerts((prev) => [saved, ...prev]);
      setCertTitle('');
      setCertIssuer('');
      setCertFile(null);
      setAddCertOpen(false);
      notify('Certificate added');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save certificate.', 'error');
    } finally {
      setCertBusy(false);
    }
  };

  const handleDeleteCustomCert = async (item: LoadedCustomCert) => {
    await deleteCustomCertificate(item.meta, user);
    if (item.isObjectUrl) URL.revokeObjectURL(item.url);
    setCustomCerts((prev) => prev.filter((c) => c.meta.id !== item.meta.id));
    notify('Certificate removed', 'info');
  };

  const activeDownloadName = resumeMeta?.name || `${PROFILE.name.replace(/\s+/g, '_')}_Resume.pdf`;
  const activeHint = resumeMeta
    ? resumeMeta.mode === 'firebase'
      ? `Firebase Storage · users/${user?.uid}/resume.pdf`
      : `IndexedDB · ${resumeMeta.name}`
    : `Default fallback · public${PROFILE.resumePath}`;

  const totalCertsCount = PROFILE.certificates.length + customCerts.length;

  return (
    <section id={id} className="space-y-4 scroll-mt-24">
      <input
        ref={resumeInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={handleResumeUpload}
      />

      {/* Section Header */}
      <div className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Award className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-primary">
              Resume & Certifications
            </h2>
            <p className="text-xs text-secondary">
              Profile, technical stack, highlighted research build & verified PDFs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={resumeBusy}
            onClick={() => resumeInputRef.current?.click()}
            className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-primary hover:bg-white/10 transition disabled:opacity-60 whitespace-nowrap"
          >
            {resumeMeta ? (
              <RefreshCw className={`h-3.5 w-3.5 ${resumeBusy ? 'animate-spin' : ''}`} />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {resumeBusy ? 'Saving...' : resumeMeta ? 'Replace Resume' : 'Upload Resume (PDF)'}
          </button>

          <a
            href={resumeUrl}
            download={activeDownloadName}
            className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download Resume (PDF)
          </a>
        </div>
      </div>

      {/* Profile Header Card */}
      <GlassCard className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-primary">
              {PROFILE.name}
            </h3>
            <div className="flex items-start gap-2 text-xs sm:text-sm text-secondary">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
              <span>{PROFILE.education}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5" />
              <span>{PROFILE.location}</span>
            </div>
          </div>

          {/* Click-to-copy email + links */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition"
              title="Click to copy email"
            >
              <Mail className="h-3.5 w-3.5 text-muted" />
              <span>{PROFILE.email}</span>
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3 text-muted" />
              )}
            </button>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition"
            >
              <Github className="h-3.5 w-3.5 text-muted" />
              github.com/{PROFILE.githubUsername}
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition"
            >
              <Linkedin className="h-3.5 w-3.5 text-muted" />
              linkedin.com/in/kishorereddy945
            </a>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-400/15 pt-4 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <Code2 className="h-3.5 w-3.5" />
              Technical Skills
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PROFILE.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-slate-400/15 bg-slate-500/10 px-2.5 py-1 text-xs font-medium text-primary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-subtle h-full rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                Highlighted Project
              </div>
              <h4 className="font-display text-sm font-semibold text-primary">
                {PROFILE.highlightedProject.title}
              </h4>
              <p className="text-xs leading-relaxed text-secondary">
                {PROFILE.highlightedProject.description}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Live GitHub Activity Heatmap */}
      <GitHubHeatmap username={PROFILE.githubUsername} />

      {/* In-App Resume Upload & Management */}
      <GlassCard>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-primary">
                  {resumeMeta ? resumeMeta.name : `Default Resume (${PROFILE.resumePath})`}
                </p>
                {resumeMeta ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {resumeMeta.mode === 'firebase' ? (
                      <>
                        <Cloud className="h-3 w-3" /> Firebase Storage
                      </>
                    ) : (
                      <>
                        <HardDrive className="h-3 w-3" /> IndexedDB
                      </>
                    )}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-medium text-muted">
                    Fallback
                  </span>
                )}
              </div>
              {resumeMeta ? (
                <p className="tabular-nums text-xs text-secondary">
                  {formatFileSize(resumeMeta.size)} · Updated {formatUpdatedDate(resumeMeta.updatedAt)} IST
                </p>
              ) : (
                <p className="text-xs text-muted">
                  Upload a PDF to persist in {user?.mode === 'firebase' ? 'Firebase Storage' : 'IndexedDB'}, or place a file at{' '}
                  <code className="rounded bg-slate-500/15 px-1 py-0.5 text-primary">public{PROFILE.resumePath}</code>.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setPreviewDoc({
                  title: resumeMeta ? resumeMeta.name : `${PROFILE.name} — Resume`,
                  url: resumeUrl,
                  filename: activeDownloadName,
                  hint: activeHint,
                })
              }
              className="glass-subtle inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
            <a
              href={resumeUrl}
              download={activeDownloadName}
              className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </a>
            <button
              type="button"
              disabled={resumeBusy}
              onClick={() => resumeInputRef.current?.click()}
              className="glass-subtle inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition disabled:opacity-60"
            >
              {resumeMeta ? <RefreshCw className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
              {resumeMeta ? 'Replace' : 'Upload'}
            </button>
            {resumeMeta && (
              <button
                type="button"
                disabled={resumeBusy}
                onClick={handleRemoveResume}
                className="glass-subtle inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/15 transition"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Certifications & Documents Grid (Built-in + Custom Uploaded) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-muted" />
            <h3 className="font-display text-sm sm:text-base font-semibold text-primary">
              Certifications & Documents
            </h3>
            <span className="tabular-nums rounded-full bg-slate-500/15 px-2 py-0.5 text-[11px] font-medium text-secondary">
              {totalCertsCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAddCertOpen(true)}
            className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/10 transition"
          >
            <Plus className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            Add Certificate (PDF)
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Custom uploaded certificates first */}
          {customCerts.map((item) => (
            <GlassCard key={item.meta.id} className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Award className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-medium text-secondary">
                      {item.meta.mode === 'firebase' ? 'Synced' : 'Uploaded'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomCert(item)}
                      className="rounded p-1 text-muted hover:text-rose-400"
                      aria-label={`Delete ${item.meta.title}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div>
                  <h4 className="font-display text-sm font-semibold leading-snug text-primary">
                    {item.meta.title}
                  </h4>
                  <p className="mt-0.5 text-[11px] text-muted truncate">
                    {item.meta.issuer} · {formatFileSize(item.meta.size)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 border-t border-slate-400/15 pt-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewDoc({
                      title: item.meta.title,
                      url: item.url,
                      filename: item.meta.filename,
                      hint: item.meta.mode === 'firebase' ? 'Firebase Storage' : `IndexedDB · ${item.meta.filename}`,
                    })
                  }
                  className="glass-subtle inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-primary hover:bg-white/10 transition"
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-subtle inline-flex items-center justify-center rounded-lg p-1.5 text-primary hover:bg-white/10"
                  aria-label={`Open ${item.meta.title}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={item.url}
                  download={item.meta.filename}
                  className="glass-subtle inline-flex items-center justify-center rounded-lg p-1.5 text-primary hover:bg-white/10"
                  aria-label={`Download ${item.meta.title}`}
                >
                  <Download className="h-3.5 w-3.5" />
                </a>
              </div>
            </GlassCard>
          ))}

          {/* Built-in certificates from PROFILE.certificates */}
          {PROFILE.certificates.map((cert, idx) => {
            const url = getCertUrl(cert.filename);
            return (
              <GlassCard key={cert.id} className="flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/95"
                      style={{ background: cert.accent }}
                    >
                      <Award className="h-3.5 w-3.5" />
                    </span>
                    <span className="tabular-nums rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-medium text-secondary">
                      {String(idx + 1).padStart(2, '0')} · {cert.issuer}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-semibold leading-snug text-primary">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 truncate text-[11px] text-muted" title={cert.filename}>
                      {cert.filename}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 border-t border-slate-400/15 pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewDoc({
                        title: cert.title,
                        url,
                        filename: cert.filename,
                        hint: `public/certificates/${cert.filename}`,
                      })
                    }
                    className="glass-subtle inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-primary hover:bg-white/10 transition"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-subtle inline-flex items-center justify-center rounded-lg p-1.5 text-primary hover:bg-white/10"
                    title="Open PDF in new tab"
                    aria-label={`Open ${cert.title}`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={url}
                    download={cert.filename}
                    className="glass-subtle inline-flex items-center justify-center rounded-lg p-1.5 text-primary hover:bg-white/10"
                    title="Download PDF"
                    aria-label={`Download ${cert.title}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Add Certificate Modal */}
      <Modal
        open={addCertOpen}
        onClose={() => setAddCertOpen(false)}
        title="Add Certificate (PDF)"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddCertificate} className="space-y-3">
          <label className="block text-xs font-medium text-secondary">
            Certificate Title *
            <input
              value={certTitle}
              onChange={(e) => setCertTitle(e.target.value)}
              placeholder="e.g. AWS Cloud Practitioner"
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-xs font-medium text-secondary">
            Issuer / Category
            <input
              value={certIssuer}
              onChange={(e) => setCertIssuer(e.target.value)}
              placeholder="e.g. Coursera, AWS, NPTEL"
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-secondary">
            PDF File *
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setCertFile(e.target.files?.[0] || null)}
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-slate-500/20 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-primary"
              required
            />
          </label>
          <p className="text-[11px] text-muted">
            Saved persistently in {user?.mode === 'firebase' ? 'Firebase Storage (users/{uid}/certificates/)' : 'IndexedDB (local browser storage)'}.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddCertOpen(false)}
              className="glass-subtle rounded-xl px-3.5 py-2 text-xs font-medium text-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={certBusy}
              className="btn-accent rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {certBusy ? 'Uploading...' : 'Save Certificate'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PDF Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        maxWidthClass="max-w-4xl"
      >
        {previewDoc && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
              <span>
                Source: <code className="rounded bg-slate-500/20 px-1.5 py-0.5 text-primary">{previewDoc.hint}</code>
              </span>
              <div className="flex gap-2">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-subtle inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-primary hover:bg-white/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open in Tab
                </a>
                <a
                  href={previewDoc.url}
                  download={previewDoc.filename}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </a>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-400/20 bg-slate-950/40">
              <iframe
                src={previewDoc.url}
                title={previewDoc.title}
                className="h-[68vh] w-full"
              />
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
