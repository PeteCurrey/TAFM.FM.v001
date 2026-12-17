'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Map as MapIcon,
  Table2,
  Users,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import { PortfolioUkMap } from '@/components/clients/PortfolioUkMap';
import type { BuildingCategory } from '@/data/tafm-portal-data';

const BUILDING_CATEGORIES: BuildingCategory[] = [
  'Commercial Office',
  'Retail Premises',
  'Industrial Facility',
  'Warehouse & Distribution',
  'Education Facility',
  'Healthcare Property',
  'Hospitality',
  'Residential Block',
  'Mixed-Use Development',
];

export default function ClientSitesPage() {
  const { sites, workOrders } = usePortalStore();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'ARCHITECTURAL' | 'TABLE'>('ARCHITECTURAL');

  const filtered = sites.filter((s) => {
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const matchesCat = categoryFilter === 'ALL' || s.buildingCategory === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q) ||
      s.siteCode.toLowerCase().includes(q) ||
      s.postcode.toLowerCase().includes(q) ||
      s.contractRef.toLowerCase().includes(q);
    return matchesStatus && matchesCat && matchesQuery;
  });

  const totalGia = filtered.reduce((acc, s) => acc + s.giaSqFt, 0);
  const totalOccupancy = filtered.reduce((acc, s) => acc + s.occupancyCount, 0);

  return (
    <div className="space-y-7">
      {/* Header & Filter Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Estate &amp; Property Intelligence
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Property Portfolio Directory
          </h1>
          <p className="mt-1 text-sm text-[#465066]">
            {filtered.length} properties · {totalGia.toLocaleString('en-GB')} sq ft GIA ·{' '}
            {totalOccupancy.toLocaleString('en-GB')} total occupants
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#465066]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search site, postcode, contract..."
              className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white pl-8 pr-3 text-xs text-[#0B132B] placeholder:text-[#465066]/60 focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by building type"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            <option value="ALL">All Building Types</option>
            {BUILDING_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by site status"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            <option value="ALL">All Health Statuses</option>
            <option value="Operational">Operational</option>
            <option value="Attention Required">Attention Required</option>
            <option value="Critical Alert">Critical Alert</option>
          </select>

          <div className="inline-flex rounded-[2px] border border-[#0B132B]/15 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('ARCHITECTURAL')}
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1.5 text-xs ${
                viewMode === 'ARCHITECTURAL' ? 'bg-[#0B132B] text-white' : 'text-[#465066]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Map &amp; Estates</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1.5 text-xs ${
                viewMode === 'TABLE' ? 'bg-[#0B132B] text-white' : 'text-[#465066]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Geographical Map */}
      {filtered.length > 0 && viewMode === 'ARCHITECTURAL' && (
        <PortfolioUkMap sites={filtered} />
      )}

      {filtered.length === 0 ? (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-10 text-center">
          <Building2 className="mx-auto h-8 w-8 text-[#8B96A7]" />
          <p className="mt-3 text-base text-[#0B132B]">No properties match the selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategoryFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="mt-3 text-xs text-[#FF7A00] hover:underline"
          >
            Reset all portfolio filters
          </button>
        </div>
      ) : viewMode === 'TABLE' ? (
        <div className="overflow-x-auto rounded-[4px] border border-[#0B132B]/12 bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#0B132B]/10 bg-[#F5F4F0] text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                <th className="px-4 py-3">Site Code</th>
                <th className="px-4 py-3">Property &amp; Address</th>
                <th className="px-4 py-3">Building Type</th>
                <th className="px-4 py-3">GIA / Occupancy</th>
                <th className="px-4 py-3">Contract</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">360°</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B132B]/8">
              {filtered.map((site) => (
                <tr key={site.id} className="hover:bg-[#F5F4F0]/60">
                  <td className="px-4 py-3.5 font-mono text-[#FF7A00]">{site.siteCode}</td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm text-[#0B132B]">{site.name}</p>
                    <p className="text-[#465066]">
                      {site.address}, {site.city} {site.postcode}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-[#0B132B]">{site.buildingCategory}</td>
                  <td className="px-4 py-3.5 text-[#465066]">
                    {site.giaSqFt.toLocaleString('en-GB')} sq ft · {site.occupancyCount} occ.
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[#465066]">{site.contractRef}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                        site.status === 'Critical Alert'
                          ? 'bg-rose-100 text-rose-800'
                          : site.status === 'Attention Required'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {site.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/clients/sites/${site.id}`}
                      className="inline-flex items-center gap-1 text-[#0B132B] hover:text-[#FF7A00]"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="divide-y divide-[#0B132B]/12 overflow-hidden rounded-[4px] border border-[#0B132B]/12 bg-white">
          {filtered.map((site) => {
            const openCount = workOrders.filter(
              (w) => w.siteId === site.id && w.status !== 'COMPLETED'
            ).length;

            return (
              <Link
                key={site.id}
                href={`/clients/sites/${site.id}`}
                className="group grid gap-5 p-5 transition-colors hover:bg-[#F5F4F0]/60 md:grid-cols-12 md:items-center"
              >
                <div className="relative h-28 overflow-hidden rounded-[2px] bg-[#0B132B] md:col-span-3">
                  <Image
                    src={site.imageSrc}
                    alt={site.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="md:col-span-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[11px] text-[#FF7A00]">{site.siteCode}</span>
                    <span className="rounded-[2px] bg-[#F5F4F0] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#465066]">
                      {site.buildingCategory}
                    </span>
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                        site.status === 'Critical Alert'
                          ? 'bg-rose-100 text-rose-800'
                          : site.status === 'Attention Required'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {site.status}
                    </span>
                  </div>

                  <h2 className="mt-1.5 text-lg text-[#0B132B] group-hover:text-[#FF7A00]">
                    {site.name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#465066]">
                    <MapPin className="h-3.5 w-3.5 text-[#FF7A00]" />
                    <span>
                      {site.address}, {site.city} {site.postcode}
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#465066]">
                    {site.operatingHours} · Contract:{' '}
                    <span className="font-mono text-[#0B132B]">{site.contractRef}</span>
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-2 border-t border-[#0B132B]/10 pt-3 text-xs md:col-span-3 md:items-end md:border-t-0 md:pt-0">
                  <div className="flex items-center gap-3 text-[#465066]">
                    <span>{site.giaSqFt.toLocaleString('en-GB')} sq ft</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {site.occupancyCount}
                    </span>
                  </div>
                  <p className="text-[#0B132B]">
                    Compliance: <strong>{site.complianceScore}%</strong> · {openCount} open jobs
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#FF7A00]">
                    <span>Enter Site 360°</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
