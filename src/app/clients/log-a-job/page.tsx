'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Wrench,
  Clock,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import type { WorkOrderPriority, PortalWorkOrder } from '@/data/tafm-portal-data';

const SAMPLE_PROMPTS = [
  'Water leak from calorifier return pipe in Manchester basement plant room',
  'Chiller fault alarm E4 on Birmingham roof plant deck — server suite warming up',
  'Speed gate #2 in London Bishopsgate reception stuck open after badge swipe',
];

function LogAJobContent() {
  const searchParams = useSearchParams();
  const preselectedSiteId = searchParams.get('siteId') || '';

  const { sites, assets, createWorkOrder } = usePortalStore();

  const [mode, setMode] = useState<'AI' | 'FORM'>('AI');
  const [aiPrompt, setAiPrompt] = useState('');
  const [triaging, setTriaging] = useState(false);
  const [containmentAdvice, setContainmentAdvice] = useState('');
  const [createdOrder, setCreatedOrder] = useState<PortalWorkOrder | null>(null);

  // Structured fields (populated by AI or manual form)
  const [siteId, setSiteId] = useState(preselectedSiteId || sites[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [trade, setTrade] = useState('HVAC & Refrigeration');
  const [priority, setPriority] = useState<WorkOrderPriority>('P2_URGENT');
  const [assetTag, setAssetTag] = useState('');
  const [accessNotes, setAccessNotes] = useState('');
  const [triagedReady, setTriagedReady] = useState(false);

  const siteAssets = assets.filter((a) => a.siteId === siteId);

  const slaForPriority = (p: WorkOrderPriority) => {
    if (p === 'P1_EMERGENCY') return '4h Emergency';
    if (p === 'P2_URGENT') return '24h Urgent';
    if (p === 'P3_ROUTINE') return '5d Routine';
    return '14d Planned';
  };

  const handleRunTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (aiPrompt.trim().length < 4) return;
    setTriaging(true);
    try {
      const res = await fetch('/api/clients/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!preselectedSiteId && data.siteId) setSiteId(data.siteId);
        setTitle(data.title || aiPrompt.slice(0, 72));
        setDescription(aiPrompt);
        setTrade(data.trade || 'Building Fabric & General');
        setPriority(data.priority || 'P2_URGENT');
        setContainmentAdvice(data.containmentAdvice || '');
        setAccessNotes(data.accessRecommendation || '');
        setTriagedReady(true);
      }
    } finally {
      setTriaging(false);
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const order = createWorkOrder({
      siteId,
      title: title.trim(),
      description: description.trim() || title.trim(),
      trade,
      priority,
      slaTarget: slaForPriority(priority),
      assetTag: assetTag || undefined,
      accessNotes: accessNotes || undefined,
    });
    setCreatedOrder(order);
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl rounded-[4px] border border-[#0B132B]/12 bg-white p-8">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
          <span className="text-xs uppercase tracking-[0.18em]">Work Order Dispatched</span>
        </div>
        <h1 className="mt-3 text-2xl font-extralight text-[#0B132B]">
          Ticket <span className="font-mono text-[#FF7A00]">{createdOrder.number}</span> Created
        </h1>
        <p className="mt-2 text-sm text-[#465066]">
          Your request for <strong>{createdOrder.siteName}</strong> has been triaged as{' '}
          <strong>{createdOrder.priority.replace('_', ' ')}</strong> ({createdOrder.slaTarget}) and
          routed to the regional engineering desk.
        </p>

        <div className="mt-6 rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4 text-xs text-[#0B132B]">
          <p className="font-mono text-[#FF7A00]">{createdOrder.number}</p>
          <p className="mt-1 text-sm">{createdOrder.title}</p>
          <p className="mt-1 text-[#465066]">
            Trade: {createdOrder.trade} · SLA: {createdOrder.slaRemaining}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/clients/work-orders"
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#FF7A00] px-4 py-2 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
          >
            <span>View in Jobs &amp; SLAs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreatedOrder(null);
              setAiPrompt('');
              setTitle('');
              setDescription('');
              setTriagedReady(false);
            }}
            className="rounded-[2px] border border-[#0B132B]/20 px-4 py-2 text-xs text-[#0B132B] hover:border-[#FF7A00]"
          >
            Log Another Job
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Intelligent Service Desk
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Log a Job &amp; AI Fault Triage
          </h1>
          <p className="mt-1 text-sm text-[#465066]">
            Describe an issue in plain English for instant trade classification, SLA assignment, and
            safety containment advice.
          </p>
        </div>

        <div className="inline-flex rounded-[2px] border border-[#0B132B]/15 bg-white p-1">
          <button
            type="button"
            onClick={() => setMode('AI')}
            className={`inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-xs ${
              mode === 'AI' ? 'bg-[#0B132B] text-white' : 'text-[#465066]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>AI Triage</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('FORM');
              setTriagedReady(true);
            }}
            className={`rounded-[2px] px-3 py-1.5 text-xs ${
              mode === 'FORM' ? 'bg-[#0B132B] text-white' : 'text-[#465066]'
            }`}
          >
            Standard Form
          </button>
        </div>
      </div>

      {mode === 'AI' && (
        <div className="rounded-[4px] border border-[#0B132B]/15 bg-[#0B132B] p-6 text-white">
          <form onSubmit={handleRunTriage} className="space-y-4">
            <label className="block text-[10px] uppercase tracking-[0.18em] text-[#FF7A00]">
              Describe the fault, location, and symptoms
            </label>
            <textarea
              rows={3}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Chiller unit on roof of Birmingham Colmore Hub is showing fault code E4 and 4th floor is warming up..."
              className="w-full rounded-[2px] border border-white/15 bg-[#070D1F] p-3.5 text-sm text-white placeholder:text-[#8B96A7]/60 focus:border-[#FF7A00] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setAiPrompt(sample)}
                    className="rounded-[2px] border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
                  >
                    {sample.slice(0, 44)}...
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={triaging || aiPrompt.trim().length < 4}
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#FF7A00] px-4 py-2 text-xs text-[#0B132B] hover:bg-[#ff8c1a] disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{triaging ? 'Triaging...' : 'Analyse & Triage'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {(mode === 'FORM' || triagedReady) && (
        <form
          onSubmit={handleSubmitOrder}
          className="space-y-5 rounded-[4px] border border-[#0B132B]/12 bg-white p-6"
        >
          {containmentAdvice && (
            <div className="flex items-start gap-3 rounded-[4px] border border-[#FF7A00]/35 bg-[#FF7A00]/10 p-4 text-xs text-[#0B132B]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#B45309]">
                  AI Immediate Containment Advice
                </p>
                <p className="mt-1">{containmentAdvice}</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                Property / Site
              </label>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                Trade Discipline
              </label>
              <select
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
              >
                <option>HVAC &amp; Refrigeration</option>
                <option>Electrical Engineering</option>
                <option>Water Hygiene &amp; Plumbing</option>
                <option>Fire &amp; Life Safety</option>
                <option>Security &amp; Access Control</option>
                <option>Building Fabric &amp; General</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                Priority &amp; SLA Band
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as WorkOrderPriority)}
                className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
              >
                <option value="P1_EMERGENCY">P1 Emergency (4h Attendance)</option>
                <option value="P2_URGENT">P2 Urgent (24h Attendance)</option>
                <option value="P3_ROUTINE">P3 Routine (5 Working Days)</option>
                <option value="P4_PLANNED">P4 Planned (14 Days)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                Linked Plant Asset (Optional)
              </label>
              <select
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
              >
                <option value="">General / Non-Asset Specific</option>
                {siteAssets.map((a) => (
                  <option key={a.id} value={a.assetTag}>
                    {a.assetTag} — {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
              Job Summary Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Concise fault headline"
              className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#465066]">
              Access Instructions &amp; Notes
            </label>
            <input
              type="text"
              value={accessNotes}
              onChange={(e) => setAccessNotes(e.target.value)}
              placeholder="Reception sign-in, roof key, out-of-hours contact..."
              className="h-10 w-full rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-sm text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#0B132B]/10 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#465066]">
              <Clock className="h-3.5 w-3.5 text-[#FF7A00]" />
              Target SLA: {slaForPriority(priority)}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-[2px] bg-[#FF7A00] px-5 py-2.5 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Dispatch Work Order</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ClientLogAJobPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#465066]">Loading AI Service Desk...</div>}>
      <LogAJobContent />
    </Suspense>
  );
}
