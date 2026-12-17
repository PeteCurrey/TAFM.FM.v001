'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  Navigation,
  RefreshCw,
  Sparkles,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface EngineerJob {
  id: string;
  wo_number: string;
  title: string;
  description: string;
  trade: string;
  priority: string;
  status: string;
  sla_due_at: string;
  site?: {
    name?: string;
    address_line1?: string;
    city?: string;
    postcode?: string;
    access_arrangements?: string;
  };
}

interface OfflineSyncItem {
  jobId: string;
  payload: Record<string, unknown>;
  queuedAt: string;
}

const OFFLINE_QUEUE_KEY = 'tafm_engineer_offline_queue_v1';

export default function EngineerFieldPage() {
  const [jobs, setJobs] = useState<EngineerJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<EngineerJob | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<OfflineSyncItem[]>([]);
  const [notes, setNotes] = useState('');
  const [labourHours, setLabourHours] = useState('1.5');
  const [partDesc, setPartDesc] = useState('');
  const [partCost, setPartCost] = useState('0');
  const [checklist, setChecklist] = useState([
    { label: 'Site risk assessment & isolation verified', checked: false },
    { label: 'Plant safety & statutory labels intact', checked: false },
    { label: 'Functional test completed post-repair', checked: false },
  ]);
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [hasSignature, setHasSignature] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGuidance, setAiGuidance] = useState<{
    advisoryNotice: string;
    faultSummary: string;
    requiredDocumentation: string[];
    procedureSteps: string[];
    draftCompletionNotes: string;
    missingEvidence: string[];
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const loadJobs = async () => {
    try {
      const res = await fetch('/api/engineer/jobs', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setIsDemo(data.source === 'DEMONSTRATION');
        setJobs(data.jobs ?? []);
      }
    } catch {
      // Offline mode
    }
  };

  useEffect(() => {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    try {
      const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (raw) setOfflineQueue(JSON.parse(raw));
    } catch {
      // Ignore
    }

    loadJobs();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const persistQueue = (next: OfflineSyncItem[]) => {
    setOfflineQueue(next);
    window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
  };

  const syncOfflineQueue = async () => {
    if (!isOnline || offlineQueue.length === 0) return;
    const remaining: OfflineSyncItem[] = [];
    for (const item of offlineQueue) {
      try {
        const res = await fetch(`/api/engineer/jobs/${encodeURIComponent(item.jobId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...item.payload, capturedOffline: true }),
        });
        if (!res.ok) remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }
    persistQueue(remaining);
    setSyncMessage(
      remaining.length === 0
        ? 'All offline job sheets synchronised to Supabase.'
        : `${remaining.length} item(s) still pending sync.`
    );
    await loadJobs();
  };

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitFieldUpdate = async (toStatus?: 'ACCEPTED' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED') => {
    if (!selectedJob) return;
    const materials = [];
    if (Number(labourHours) > 0) {
      materials.push({
        itemType: 'LABOUR',
        description: 'Field Engineer Attendance & Labour',
        quantity: Number(labourHours),
        unitCostGbp: 65,
      });
    }
    if (partDesc.trim()) {
      materials.push({
        itemType: 'MATERIAL',
        description: partDesc.trim(),
        quantity: 1,
        unitCostGbp: Number(partCost) || 0,
      });
    }

    const payload = {
      toStatus,
      completionNotes: notes || undefined,
      checklist,
      materials: materials.length > 0 ? materials : undefined,
      beforePhotoDataUrl: beforePhoto || undefined,
      afterPhotoDataUrl: afterPhoto || undefined,
      signatureDataUrl: hasSignature ? canvasRef.current?.toDataURL() : undefined,
    };

    if (!isOnline) {
      persistQueue([
        ...offlineQueue,
        { jobId: selectedJob.id, payload, queuedAt: new Date().toISOString() },
      ]);
      setSyncMessage('Offline: Job sheet queued safely on device for sync.');
      return;
    }

    const res = await fetch(`/api/engineer/jobs/${encodeURIComponent(selectedJob.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setSyncMessage('Job sheet saved to Supabase.');
      await loadJobs();
    }
  };

  const handleRunEngineerAi = async () => {
    if (!selectedJob) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/engineer/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woNumber: selectedJob.wo_number,
          title: selectedJob.title,
          trade: selectedJob.trade,
          description: selectedJob.description,
          hasBeforePhoto: Boolean(beforePhoto),
          hasAfterPhoto: Boolean(afterPhoto),
          hasSignature,
          checklistComplete: checklist.every((c) => c.checked),
        }),
      });
      if (res.ok) {
        setAiGuidance(await res.json());
      }
    } finally {
      setAiLoading(false);
    }
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const drawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.strokeStyle = '#0B132B';
    ctx.lineWidth = 2;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      {isDemo && (
        <div className="bg-[#FF7A00] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.12em] text-[#0B132B]">
          Demonstration Field Sandbox · Isolated from Production
        </div>
      )}
      <div className="h-1 bg-[#FF7A00]" />
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0B132B] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-3">
            <TafmLogo variant="dark" />
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#FF7A00]">
              Field App
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-1 text-[10px] ${
                isOnline ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'
              }`}
            >
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {isOnline ? 'Online' : 'Offline'}
            </span>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                aria-label="Sign out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/15 text-[#CBD2DE]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        {offlineQueue.length > 0 && (
          <div className="flex items-center justify-between rounded-[4px] border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <span>{offlineQueue.length} offline job update(s) queued on device.</span>
            <button
              type="button"
              onClick={syncOfflineQueue}
              disabled={!isOnline}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#0B132B] px-3 py-1.5 text-white disabled:opacity-50"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Sync Now</span>
            </button>
          </div>
        )}

        {syncMessage && (
          <div className="rounded-[4px] border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
            {syncMessage}
          </div>
        )}

        {!selectedJob ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-extralight text-[#0B132B]">
                Assigned Field Jobs ({jobs.length})
              </h1>
              <Link href="/login" className="text-xs text-[#FF7A00] hover:underline">
                Switch Role
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs text-[#465066]">
                No work orders are currently assigned to your engineer profile in Supabase.
              </div>
            ) : (
              jobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="w-full rounded-[4px] border border-[#0B132B]/12 bg-white p-4 text-left hover:border-[#FF7A00]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#FF7A00]">{job.wo_number}</span>
                    <span className="rounded-[2px] bg-[#F5F4F0] px-2 py-0.5 text-[#0B132B]">
                      {job.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base text-[#0B132B]">{job.title}</p>
                  <p className="mt-1 text-xs text-[#465066]">
                    {job.site?.name} · {job.site?.postcode} · {job.trade}
                  </p>
                </button>
              ))
            )}
          </section>
        ) : (
          <section className="space-y-5 rounded-[4px] border border-[#0B132B]/12 bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-3">
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="text-xs text-[#465066] hover:text-[#0B132B]"
              >
                ← All Jobs
              </button>
              <span className="font-mono text-xs text-[#FF7A00]">{selectedJob.wo_number}</span>
            </div>

            <div>
              <h2 className="text-lg text-[#0B132B]">{selectedJob.title}</h2>
              <p className="mt-1 text-xs text-[#465066]">{selectedJob.description}</p>
              {selectedJob.site?.postcode && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    `${selectedJob.site.address_line1 || ''} ${selectedJob.site.postcode}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 px-3 py-1.5 text-xs text-[#0B132B]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#FF7A00]" />
                  <span>Navigate to {selectedJob.site.postcode}</span>
                </a>
              )}
            </div>

            {/* Engineer AI Intelligence */}
            <div className="rounded-[4px] border border-[#0B132B]/15 bg-[#0B132B] p-4 text-xs text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Engineer Field Intelligence
                </span>
                <button
                  type="button"
                  onClick={handleRunEngineerAi}
                  disabled={aiLoading}
                  className="rounded-[2px] bg-[#FF7A00] px-3 py-1 text-[11px] text-[#0B132B] hover:bg-[#ff8c1a] disabled:opacity-50"
                >
                  {aiLoading ? 'Analysing...' : 'Get AI Job Guidance & Check Evidence'}
                </button>
              </div>

              {aiGuidance && (
                <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                  <p className="text-[11px] text-amber-300">{aiGuidance.advisoryNotice}</p>
                  <p className="text-[#CBD2DE]">
                    <strong>Required Docs:</strong> {aiGuidance.requiredDocumentation.join(', ')}
                  </p>
                  {aiGuidance.missingEvidence.length > 0 && (
                    <p className="text-rose-300">
                      <strong>Missing Evidence:</strong> {aiGuidance.missingEvidence.join(', ')}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotes(aiGuidance.draftCompletionNotes)}
                    className="rounded-[2px] border border-white/20 px-2.5 py-1 text-[11px] text-white hover:border-[#FF7A00]"
                  >
                    Insert Draft Completion Notes
                  </button>
                </div>
              )}
            </div>

            {/* Quick Status Transitions */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['ACCEPTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => submitFieldUpdate(st)}
                  className="rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0] py-2 text-xs text-[#0B132B] hover:border-[#FF7A00] hover:bg-[#FF7A00] hover:text-[#0B132B]"
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Inspection Checklist */}
            <div className="space-y-2 border-t border-[#0B132B]/10 pt-4">
              <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#465066]">
                <ClipboardCheck className="h-3.5 w-3.5 text-[#FF7A00]" />
                <span>Inspection Checklist</span>
              </p>
              {checklist.map((item, i) => (
                <label key={item.label} className="flex items-center gap-2.5 text-xs text-[#0B132B]">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => {
                      const next = [...checklist];
                      next[i] = { ...item, checked: e.target.checked };
                      setChecklist(next);
                    }}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            {/* Before & After Photos */}
            <div className="grid grid-cols-2 gap-3 border-t border-[#0B132B]/10 pt-4 text-xs">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[4px] border border-dashed border-[#0B132B]/25 p-3 text-center">
                <Camera className="h-4 w-4 text-[#FF7A00]" />
                <span>{beforePhoto ? 'Before Photo Ready ✓' : 'Capture Before Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e, setBeforePhoto)}
                />
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[4px] border border-dashed border-[#0B132B]/25 p-3 text-center">
                <Camera className="h-4 w-4 text-[#FF7A00]" />
                <span>{afterPhoto ? 'After Photo Ready ✓' : 'Capture After Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e, setAfterPhoto)}
                />
              </label>
            </div>

            {/* Labour & Materials */}
            <div className="grid gap-3 border-t border-[#0B132B]/10 pt-4 text-xs sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[#465066]">Labour Hours</label>
                <input
                  type="number"
                  step="0.5"
                  value={labourHours}
                  onChange={(e) => setLabourHours(e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[#465066]">Parts / Materials Used</label>
                <input
                  type="text"
                  value={partDesc}
                  onChange={(e) => setPartDesc(e.target.value)}
                  placeholder="e.g. Contactor 25A"
                  className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[#465066]">Material Cost (£)</label>
                <input
                  type="number"
                  value={partCost}
                  onChange={(e) => setPartCost(e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-2.5"
                />
              </div>
            </div>

            {/* Completion Notes & Customer Signature */}
            <div className="space-y-3 border-t border-[#0B132B]/10 pt-4 text-xs">
              <div>
                <label className="mb-1 block text-[#465066]">Digital Job Sheet Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record fault findings, tests carried out, and follow-up actions..."
                  className="w-full rounded-[2px] border border-[#0B132B]/20 p-2.5"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[#465066]">Customer / Site Rep Signature</span>
                  <button
                    type="button"
                    onClick={() => {
                      const ctx = canvasRef.current?.getContext('2d');
                      if (ctx && canvasRef.current) {
                        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                        setHasSignature(false);
                      }
                    }}
                    className="text-[11px] text-[#FF7A00]"
                  >
                    Clear
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={520}
                  height={110}
                  onPointerDown={startDraw}
                  onPointerMove={drawMove}
                  onPointerUp={() => {
                    drawingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    drawingRef.current = false;
                  }}
                  className="w-full touch-none rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => submitFieldUpdate('COMPLETED')}
              className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF7A00] py-3 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Digital Job Sheet &amp; Complete</span>
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
