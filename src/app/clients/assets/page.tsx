'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Database, Search, ArrowRight, AlertCircle } from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import type { AssetCategory } from '@/data/tafm-portal-data';

const ASSET_CATEGORIES: AssetCategory[] = [
  'HVAC',
  'Boilers',
  'Chillers',
  'Pumps',
  'Electrical Distribution',
  'Emergency Lighting',
  'Fire Systems',
  'Lifts',
  'Water Systems',
  'Access Control',
];

export default function ClientAssetsPage() {
  const { assets } = usePortalStore();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [criticalityFilter, setCriticalityFilter] = useState('ALL');

  const filtered = assets.filter((a) => {
    const matchesCat = categoryFilter === 'ALL' || a.category === categoryFilter;
    const matchesCrit = criticalityFilter === 'ALL' || a.criticality === criticalityFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.assetTag.toLowerCase().includes(q) ||
      a.qrCode.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.siteName.toLowerCase().includes(q) ||
      a.manufacturer.toLowerCase().includes(q) ||
      a.sfg20Code.toLowerCase().includes(q);
    return matchesCat && matchesCrit && matchesQuery;
  });

  const totalReplacementValue = filtered.reduce((acc, a) => acc + a.replacementCostGbp, 0);
  const approachingReplacement = filtered.filter((a) => a.replacementYear <= 2029).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            SFG20 Plant &amp; Lifecycle Intelligence
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Relational Asset Register
          </h1>
          <p className="mt-1 text-sm text-[#465066]">
            {filtered.length} assets · Total Replacement Value £
            {totalReplacementValue.toLocaleString('en-GB')} · {approachingReplacement} approaching
            replacement (≤2029)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#465066]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tag, QR, SFG20, model..."
              className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white pl-8 pr-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by asset category"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {ASSET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={criticalityFilter}
            onChange={(e) => setCriticalityFilter(e.target.value)}
            aria-label="Filter by criticality"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            <option value="ALL">All Criticality</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[4px] border border-[#0B132B]/12 bg-white">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#0B132B]/10 bg-[#F5F4F0] text-[10px] uppercase tracking-[0.14em] text-[#465066]">
              <th className="px-4 py-3">Asset Tag / QR</th>
              <th className="px-4 py-3">Equipment &amp; Category</th>
              <th className="px-4 py-3">Site &amp; Location</th>
              <th className="px-4 py-3">Criticality</th>
              <th className="px-4 py-3">Lifecycle Stage</th>
              <th className="px-4 py-3">Replace / CapEx</th>
              <th className="px-4 py-3">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B132B]/8">
            {filtered.map((a) => {
              const nearEnd = a.replacementYear <= 2029;
              return (
                <tr key={a.id} className="hover:bg-[#F5F4F0]/50">
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[#FF7A00]">
                      <Database className="h-3.5 w-3.5" />
                      {a.assetTag}
                    </span>
                    <p className="mt-0.5 font-mono text-[10px] text-[#8B96A7]">{a.qrCode}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm text-[#0B132B]">{a.name}</p>
                    <p className="text-[#465066]">
                      {a.category} · {a.manufacturer} {a.model}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[#0B132B]">{a.siteName}</p>
                    <p className="text-[#465066]">{a.location}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                        a.criticality === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800'
                          : a.criticality === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#F5F4F0] text-[#465066]'
                      }`}
                    >
                      {a.criticality}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#0B132B]">{a.lifecycleStage}</td>
                  <td className="px-4 py-3.5">
                    <p className="inline-flex items-center gap-1 text-[#0B132B]">
                      {nearEnd && <AlertCircle className="h-3.5 w-3.5 text-[#FF7A00]" />}
                      <span>{a.replacementYear}</span>
                    </p>
                    <p className="text-[#465066]">£{a.replacementCostGbp.toLocaleString('en-GB')}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/clients/assets/${a.id}`}
                      className="inline-flex items-center gap-1 text-[#0B132B] hover:text-[#FF7A00]"
                    >
                      <span>Lifecycle</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
