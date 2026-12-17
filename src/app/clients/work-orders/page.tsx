'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, Plus, Search, Wrench, ChevronRight, X } from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import type { PortalWorkOrder } from '@/data/tafm-portal-data';

export default function ClientWorkOrdersPage() {
  const { workOrders } = usePortalStore();
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [selectedWo, setSelectedWo] = useState<PortalWorkOrder | null>(null);

  const filtered = workOrders.filter((wo) => {
    const matchesPriority = priorityFilter === 'ALL' || wo.priority === priorityFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      wo.number.toLowerCase().includes(q) ||
      wo.title.toLowerCase().includes(q) ||
      wo.siteName.toLowerCase().includes(q) ||
      wo.trade.toLowerCase().includes(q);
    return matchesPriority && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Reactive &amp; Planned Operations
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Jobs &amp; SLA Tracking
          </h1>
          <p className="mt-1 text-sm text-[#465066]">
            Monitor live engineering dispatch, SLA countdowns, and field engineer updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#465066]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ticket, site, trade..."
              className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white pl-8 pr-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="P1_EMERGENCY">P1 Emergency (4h)</option>
            <option value="P2_URGENT">P2 Urgent (24h)</option>
            <option value="P3_ROUTINE">P3 Routine (5d)</option>
            <option value="P4_PLANNED">P4 Planned</option>
          </select>
          <Link
            href="/clients/log-a-job"
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-3.5 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log a Job</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div
          className={`rounded-[4px] border border-[#0B132B]/12 bg-white p-5 ${
            selectedWo ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <div className="space-y-3">
            {filtered.map((wo) => {
              const isSelected = selectedWo?.id === wo.id;
              return (
                <button
                  key={wo.id}
                  type="button"
                  onClick={() => setSelectedWo(wo)}
                  className={`flex w-full flex-col justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors sm:flex-row sm:items-center ${
                    isSelected
                      ? 'border-[#FF7A00] bg-[#FF7A00]/5'
                      : 'border-[#0B132B]/10 bg-[#F5F4F0]/50 hover:border-[#0B132B]/30'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#0B132B]">{wo.number}</span>
                      <span
                        className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                          wo.priority === 'P1_EMERGENCY'
                            ? 'bg-rose-100 text-rose-800'
                            : wo.priority === 'P2_URGENT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-white text-[#465066]'
                        }`}
                      >
                        {wo.priority.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-[#465066]">{wo.siteName}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#0B132B]">{wo.title}</p>
                    <p className="mt-1 text-xs text-[#465066]">
                      {wo.trade} · {wo.assignedEngineer}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right text-xs">
                      <p className="text-[#0B132B]">{wo.status.replace('_', ' ')}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#465066]">
                        <Clock className="h-3 w-3 text-[#FF7A00]" />
                        {wo.slaRemaining}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#465066]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {selectedWo && (
          <div className="rounded-[4px] border border-[#0B132B]/15 bg-[#0B132B] p-6 text-[#F4F5F7] lg:col-span-5">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs text-[#FF7A00]">{selectedWo.number}</span>
                <h2 className="mt-1 text-lg text-white">{selectedWo.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWo(null)}
                aria-label="Close job details"
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-white/15 text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <p className="leading-relaxed text-[#CBD2DE]">{selectedWo.description}</p>

              <div className="grid grid-cols-2 gap-3 rounded-[2px] border border-white/10 bg-[#1C2541] p-3.5">
                <div>
                  <p className="text-[#8B96A7]">Site</p>
                  <p className="mt-0.5 text-white">{selectedWo.siteName}</p>
                </div>
                <div>
                  <p className="text-[#8B96A7]">SLA Target</p>
                  <p className="mt-0.5 text-white">{selectedWo.slaTarget}</p>
                </div>
                <div>
                  <p className="text-[#8B96A7]">Engineer</p>
                  <p className="mt-0.5 text-white">{selectedWo.assignedEngineer}</p>
                </div>
                <div>
                  <p className="text-[#8B96A7]">Asset Tag</p>
                  <p className="mt-0.5 font-mono text-[#FF7A00]">
                    {selectedWo.assetTag || 'General Fabric'}
                  </p>
                </div>
              </div>

              {selectedWo.accessNotes && (
                <div className="rounded-[2px] border border-[#FF7A00]/30 bg-[#FF7A00]/10 p-3 text-[#F4F5F7]">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#FF7A00]">
                    Access Instructions
                  </p>
                  <p className="mt-1">{selectedWo.accessNotes}</p>
                </div>
              )}

              <div className="pt-2">
                <p className="mb-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#8B96A7]">
                  <Wrench className="h-3 w-3 text-[#FF7A00]" />
                  Audit Timeline
                </p>
                <ul className="space-y-3 border-l border-white/15 pl-4">
                  {selectedWo.timeline.map((ev, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[#FF7A00]" />
                      <p className="text-[11px] text-[#8B96A7]">
                        {ev.timestamp} · {ev.actor}
                      </p>
                      <p className="mt-0.5 text-xs text-white">{ev.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
