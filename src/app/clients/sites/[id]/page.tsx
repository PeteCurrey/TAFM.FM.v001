'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  Cpu,
  Database,
  FileText,
  History,
  Layers,
  Lock,
  Phone,
  Plus,
  PoundSterling,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import {
  INITIAL_ASSET_SERVICE_HISTORY,
  INITIAL_PPM_TASKS,
  INITIAL_SITE_DOCUMENTS,
  INITIAL_SITE_ZONES,
  INITIAL_TELEMETRY_STREAMS,
} from '@/data/tafm-portal-data';
import { computeSiteHealthAssessment } from '@/lib/portal/health-scoring';

type SiteSectionId =
  | 'OVERVIEW'
  | 'BUILDING'
  | 'ZONES'
  | 'PLANT_ROOMS'
  | 'ASSETS'
  | 'HISTORY'
  | 'WORK_ORDERS'
  | 'PPM'
  | 'COMPLIANCE'
  | 'DOCUMENTS'
  | 'CONTACTS'
  | 'FINANCIAL'
  | 'INTELLIGENCE';

const SECTIONS: Array<{ id: SiteSectionId; label: string }> = [
  { id: 'OVERVIEW', label: 'Overview' },
  { id: 'BUILDING', label: 'Building Info' },
  { id: 'ZONES', label: 'Floors & Zones' },
  { id: 'PLANT_ROOMS', label: 'Plant Rooms' },
  { id: 'ASSETS', label: 'Asset Register' },
  { id: 'HISTORY', label: 'Maintenance History' },
  { id: 'WORK_ORDERS', label: 'Open Work Orders' },
  { id: 'PPM', label: 'PPM Schedule' },
  { id: 'COMPLIANCE', label: 'Compliance' },
  { id: 'DOCUMENTS', label: 'Documents' },
  { id: 'CONTACTS', label: 'Site Contacts' },
  { id: 'FINANCIAL', label: 'Financials' },
  { id: 'INTELLIGENCE', label: 'Operational Intelligence' },
];

export default function Site360DetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { sites, workOrders, complianceItems, assets, quotes, setAiDrawerOpen } = usePortalStore();
  const [activeSection, setActiveSection] = useState<SiteSectionId>('OVERVIEW');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const site = sites.find((s) => s.id === id);

  if (!site) {
    return (
      <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-8 text-center">
        <p className="text-lg text-[#0B132B]">Property not found in your portfolio scope.</p>
        <Link
          href="/clients/sites"
          className="mt-4 inline-flex items-center gap-2 text-xs text-[#FF7A00] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Portfolio Directory
        </Link>
      </div>
    );
  }

  const siteZones = INITIAL_SITE_ZONES.filter((z) => z.siteId === site.id);
  const plantRooms = siteZones.filter((z) => z.isPlantRoom);
  const siteAssets = assets.filter((a) => a.siteId === site.id);
  const siteAssetIds = new Set(siteAssets.map((a) => a.id));
  const siteHistory = INITIAL_ASSET_SERVICE_HISTORY.filter((h) => siteAssetIds.has(h.assetId));
  const siteWorkOrders = workOrders.filter((w) => w.siteId === site.id);
  const openWorkOrders = siteWorkOrders.filter((w) => w.status !== 'COMPLETED');
  const sitePpm = INITIAL_PPM_TASKS.filter((p) => p.siteId === site.id);
  const siteCompliance = complianceItems.filter((c) => c.siteId === site.id);
  const siteDocs = INITIAL_SITE_DOCUMENTS.filter((d) => d.siteId === site.id);
  const siteQuotes = quotes.filter((q) => q.siteId === site.id);
  const siteTelemetry = INITIAL_TELEMETRY_STREAMS.filter((t) => t.siteId === site.id);

  const health = computeSiteHealthAssessment(
    site,
    workOrders,
    complianceItems,
    assets,
    INITIAL_TELEMETRY_STREAMS
  );

  const activeZone =
    siteZones.find((z) => z.id === selectedZoneId) ?? siteZones[0] ?? null;

  const totalYtdSpend = site.ytdReactiveSpendGbp + site.ytdCapexSpendGbp;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/clients/sites"
          className="inline-flex items-center gap-1.5 text-xs text-[#465066] hover:text-[#0B132B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio Directory</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 py-1.5 text-xs text-[#0B132B] hover:border-[#FF7A00]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>AI Site Diagnostics</span>
          </button>
          <Link
            href={`/clients/log-a-job?siteId=${site.id}`}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-3.5 py-1.5 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log Job for Site</span>
          </Link>
        </div>
      </div>

      {/* Architectural Site 360 Hero */}
      <div className="overflow-hidden rounded-[4px] border border-white/10 bg-[#0B132B] text-white">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[210px] lg:col-span-4">
            <Image
              src={site.imageSrc}
              alt={site.name}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0B132B]/85" />
          </div>

          <div className="p-6 sm:p-8 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF7A00]">
                {site.siteCode} · Site 360°
              </span>
              <span className="rounded-[2px] border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#CBD2DE]">
                {site.buildingCategory}
              </span>
              <span
                className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                  site.status === 'Critical Alert'
                    ? 'bg-rose-600 text-white'
                    : site.status === 'Attention Required'
                    ? 'bg-amber-400 text-[#0B132B]'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {site.status}
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extralight sm:text-3xl">{site.name}</h1>
            <p className="mt-1 text-sm text-[#CBD2DE]">
              {site.address}, {site.city} {site.postcode} · Contract {site.contractRef}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#8B96A7]">Building Health</p>
                <p className="mt-0.5 text-lg text-white">
                  {health.overallScore}/100{' '}
                  <span className="text-xs text-[#FF7A00]">(Grade {health.grade})</span>
                </p>
              </div>
              <div>
                <p className="text-[#8B96A7]">GIA / Floors</p>
                <p className="mt-0.5 text-lg text-white">
                  {site.giaSqFt.toLocaleString('en-GB')} sq ft · {site.floorsCount}F
                </p>
              </div>
              <div>
                <p className="text-[#8B96A7]">SLA Adherence</p>
                <p className="mt-0.5 text-lg text-white">{site.slaAdherence}%</p>
              </div>
              <div>
                <p className="text-[#8B96A7]">TAFM Site Lead</p>
                <p className="mt-0.5 text-lg text-white">{site.siteLead}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 13-Section Navigation Rail */}
      <div className="overflow-x-auto rounded-[4px] border border-[#0B132B]/12 bg-white px-2">
        <div className="flex items-center gap-1">
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`shrink-0 border-b-2 px-3 py-3 text-xs transition-colors ${
                  isActive
                    ? 'border-[#FF7A00] text-[#0B132B]'
                    : 'border-transparent text-[#465066] hover:text-[#0B132B]'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: OVERVIEW + TRANSPARENT BUILDING HEALTH ASSESSMENT */}
      {activeSection === 'OVERVIEW' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
                  Transparent Scoring Model
                </p>
                <h2 className="mt-1 text-lg text-[#0B132B]">
                  Building Health Assessment ({health.overallScore}/100 · Grade {health.grade})
                </h2>
              </div>
              <span className="rounded-[2px] bg-[#F5F4F0] px-2.5 py-1 text-xs text-[#465066]">
                Computed from live records
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {health.criteria.map((c) => (
                <div key={c.label} className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0]/60 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sm text-[#0B132B]">
                      {c.label}{' '}
                      <span className="text-xs text-[#465066]">(Weight {c.weightPct}%)</span>
                    </span>
                    <span className="font-mono text-[#0B132B]">{c.score}/100</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B132B]/10">
                    <div
                      className={`h-full ${
                        c.score >= 85
                          ? 'bg-emerald-600'
                          : c.score >= 65
                          ? 'bg-[#FF7A00]'
                          : 'bg-rose-600'
                      }`}
                      style={{ width: `${c.score}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#0B132B]">{c.metricSummary}</p>
                  <p className="mt-0.5 text-[11px] text-[#465066]">{c.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#465066]">
                Site Snapshot
              </p>
              <dl className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#465066]">Open Work Orders</dt>
                  <dd className="text-[#0B132B]">{openWorkOrders.length}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#465066]">Registered Plant Assets</dt>
                  <dd className="text-[#0B132B]">{siteAssets.length}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#465066]">Zones &amp; Plant Rooms</dt>
                  <dd className="text-[#0B132B]">
                    {siteZones.length} zones ({plantRooms.length} plant)
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#465066]">YTD Reactive + CapEx</dt>
                  <dd className="text-[#0B132B]">£{totalYtdSpend.toLocaleString('en-GB')}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#465066]">Energy Rating</dt>
                  <dd className="text-[#0B132B]">{site.energyRating}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: BUILDING INFORMATION */}
      {activeSection === 'BUILDING' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-4">
            <Building2 className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Building Specification &amp; Access</h2>
          </div>
          <dl className="mt-5 grid gap-5 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-[#465066]">Building Category</dt>
              <dd className="mt-1 text-sm text-[#0B132B]">{site.buildingCategory}</dd>
            </div>
            <div>
              <dt className="text-[#465066]">Architectural Profile</dt>
              <dd className="mt-1 text-sm text-[#0B132B]">{site.siteType}</dd>
            </div>
            <div>
              <dt className="text-[#465066]">Gross Internal Area (GIA)</dt>
              <dd className="mt-1 text-sm text-[#0B132B]">
                {site.giaSqFt.toLocaleString('en-GB')} sq ft ({site.floorsCount} floors)
              </dd>
            </div>
            <div>
              <dt className="text-[#465066]">Typical Occupancy</dt>
              <dd className="mt-1 text-sm text-[#0B132B]">{site.occupancyCount} occupants</dd>
            </div>
            <div>
              <dt className="text-[#465066]">Operating Hours</dt>
              <dd className="mt-1 text-sm text-[#0B132B]">{site.operatingHours}</dd>
            </div>
            <div>
              <dt className="text-[#465066]">Contract Allocation</dt>
              <dd className="mt-1 font-mono text-sm text-[#0B132B]">{site.contractRef}</dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-[#465066]">Contractor &amp; Plant Access Arrangements</dt>
              <dd className="mt-1 rounded-[2px] border border-[#0B132B]/10 bg-[#F5F4F0] p-3.5 text-sm text-[#0B132B]">
                {site.accessArrangements}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* SECTION 3: FLOORS & ZONES (INTERACTIVE FLOOR DIAGRAM) */}
      {activeSection === 'ZONES' && (
        <div className="grid gap-6 rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-lg text-[#0B132B]">Interactive Floor &amp; Zone Schematic</h2>
            </div>
            <div className="relative h-[300px] w-full overflow-hidden rounded-[4px] border border-[#0B132B]/15 bg-[#070D1F]">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full opacity-25">
                <rect x="8" y="10" width="84" height="80" fill="none" stroke="#CBD2DE" strokeWidth="0.6" />
                <line x1="8" y1="50" x2="92" y2="50" stroke="#CBD2DE" strokeWidth="0.3" strokeDasharray="2 2" />
                <line x1="50" y1="10" x2="50" y2="90" stroke="#CBD2DE" strokeWidth="0.3" strokeDasharray="2 2" />
              </svg>
              {siteZones.map((z) => {
                const isSelected = activeZone?.id === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setSelectedZoneId(z.id)}
                    style={{ left: `${z.floorPlanX}%`, top: `${z.floorPlanY}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-left focus:outline-none"
                  >
                    <span
                      className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 text-[10px] transition-colors ${
                        isSelected
                          ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                          : z.isPlantRoom
                          ? 'border-[#FF7A00]/60 bg-[#0B132B] text-white'
                          : 'border-white/25 bg-[#1C2541] text-[#CBD2DE]'
                      }`}
                    >
                      {z.zoneCode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-5 lg:col-span-5">
            {activeZone ? (
              <div className="space-y-3 text-xs">
                <span className="font-mono text-[#FF7A00]">{activeZone.zoneCode}</span>
                <h3 className="text-lg text-[#0B132B]">{activeZone.name}</h3>
                <p className="text-[#465066]">
                  Floor: <strong className="text-[#0B132B]">{activeZone.floorLevel}</strong> ·{' '}
                  {activeZone.isPlantRoom ? 'Dedicated Plant Room' : 'Occupied / Common Zone'}
                </p>
                {activeZone.accessRestricted && (
                  <p className="inline-flex items-center gap-1.5 rounded-[2px] bg-amber-100 px-2.5 py-1 text-[11px] text-amber-900">
                    <Lock className="h-3 w-3" /> Restricted Authorised Access
                  </p>
                )}
                <p className="text-[#0B132B]">{activeZone.notes}</p>
              </div>
            ) : (
              <p className="text-xs text-[#465066]">No zones mapped for this site yet.</p>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: PLANT ROOMS */}
      {activeSection === 'PLANT_ROOMS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <h2 className="border-b border-[#0B132B]/10 pb-3 text-lg text-[#0B132B]">
            Plant Rooms ({plantRooms.length})
          </h2>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {plantRooms.map((pr) => {
              const housed = siteAssets.filter((a) => a.zoneId === pr.id);
              return (
                <div key={pr.id} className="py-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[#FF7A00]">{pr.zoneCode}</span>
                      <h3 className="mt-0.5 text-base text-[#0B132B]">{pr.name}</h3>
                    </div>
                    <span className="rounded-[2px] bg-[#F5F4F0] px-2.5 py-1 text-[#465066]">
                      {pr.floorLevel} · {housed.length} critical assets
                    </span>
                  </div>
                  <p className="mt-1 text-[#465066]">{pr.notes}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 5: ASSET REGISTER */}
      {activeSection === 'ASSETS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-lg text-[#0B132B]">Site Asset Register ({siteAssets.length})</h2>
            </div>
            <Link href="/clients/assets" className="text-xs text-[#FF7A00] hover:underline">
              Full Portfolio Register
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {siteAssets.map((a) => (
              <Link
                key={a.id}
                href={`/clients/assets/${a.id}`}
                className="flex flex-col justify-between gap-2 py-3.5 text-xs hover:bg-[#F5F4F0]/60 sm:flex-row sm:items-center sm:px-2"
              >
                <div>
                  <span className="font-mono text-[#FF7A00]">{a.assetTag}</span> ·{' '}
                  <span className="text-[#465066]">{a.category}</span>
                  <p className="mt-0.5 text-sm text-[#0B132B]">{a.name}</p>
                  <p className="text-[#465066]">
                    {a.manufacturer} {a.model} · Stage: {a.lifecycleStage}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[#0B132B]">
                  Lifecycle <ArrowRight className="h-3.5 w-3.5 text-[#FF7A00]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: MAINTENANCE HISTORY */}
      {activeSection === 'HISTORY' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <History className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Maintenance &amp; Service History</h2>
          </div>
          {siteHistory.length === 0 ? (
            <p className="py-6 text-xs text-[#465066]">No historical service logs recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#0B132B]/10">
              {siteHistory.map((h) => (
                <div key={h.id} className="flex flex-col justify-between gap-2 py-3.5 text-xs sm:flex-row">
                  <div>
                    <span className="font-mono text-[#FF7A00]">{h.date}</span> ·{' '}
                    <span className="uppercase text-[#465066]">{h.type}</span>
                    <p className="mt-1 text-sm text-[#0B132B]">{h.summary}</p>
                    <p className="text-[#465066]">Engineer: {h.engineer}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#0B132B]">£{h.costGbp.toLocaleString('en-GB')}</p>
                    <p className="text-[#465066]">Condition: {h.conditionAfter}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 7: OPEN WORK ORDERS */}
      {activeSection === 'WORK_ORDERS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-lg text-[#0B132B]">Site Work Orders ({siteWorkOrders.length})</h2>
            </div>
            <Link href="/clients/work-orders" className="text-xs text-[#FF7A00] hover:underline">
              Manage All
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {siteWorkOrders.map((wo) => (
              <div key={wo.id} className="py-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#0B132B]">{wo.number}</span>
                  <span className="text-[#465066]">{wo.status.replace('_', ' ')}</span>
                </div>
                <p className="mt-1 text-sm text-[#0B132B]">{wo.title}</p>
                <p className="text-[#465066]">
                  {wo.trade} · {wo.assignedEngineer} · {wo.slaRemaining}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 8: PPM SCHEDULE */}
      {activeSection === 'PPM' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <CalendarClock className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">52-Week SFG20 PPM Schedule</h2>
          </div>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {sitePpm.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3.5 text-xs">
                <div>
                  <span className="font-mono text-[#FF7A00]">{p.sfg20Code}</span> ·{' '}
                  <span className="text-[#465066]">{p.frequency}</span>
                  <p className="mt-0.5 text-sm text-[#0B132B]">{p.title}</p>
                  <p className="text-[#465066]">{p.trade}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#0B132B]">{p.nextDueDate}</p>
                  <p className="text-[#465066]">{p.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 9: COMPLIANCE */}
      {activeSection === 'COMPLIANCE' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-lg text-[#0B132B]">Statutory Compliance</h2>
            </div>
            <Link href="/clients/compliance" className="text-xs text-[#FF7A00] hover:underline">
              Compliance Radar
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {siteCompliance.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3.5 text-xs">
                <div>
                  <p className="text-sm text-[#0B132B]">{c.title}</p>
                  <p className="text-[#465066]">
                    {c.regulation} · Cert: {c.certificateRef} · Next Due: {c.nextDueAt}
                  </p>
                </div>
                <span
                  className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                    c.status === 'OVERDUE'
                      ? 'bg-rose-100 text-rose-800'
                      : c.status === 'DUE_SOON'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {c.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 10: DOCUMENTS */}
      {activeSection === 'DOCUMENTS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <FileText className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Site Documentation &amp; Drawings</h2>
          </div>
          <div className="mt-4 divide-y divide-[#0B132B]/10">
            {siteDocs.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-3.5 text-xs">
                <div>
                  <p className="text-sm text-[#0B132B]">{d.title}</p>
                  <p className="text-[#465066]">
                    {d.category} · {d.fileSize} · Uploaded {d.uploadedAt} · Origin: {d.origin}
                  </p>
                </div>
                <span className="rounded-[2px] border border-[#0B132B]/15 px-2.5 py-1 text-[#465066]">
                  Vault Archived
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 11: SITE CONTACTS */}
      {activeSection === 'CONTACTS' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <Phone className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Responsible Contacts</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.contacts.map((ct) => (
              <div key={ct.email} className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4 text-xs">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#FF7A00]">{ct.role}</p>
                <p className="mt-1 text-base text-[#0B132B]">{ct.name}</p>
                <p className="mt-1 text-[#465066]">{ct.email}</p>
                <p className="text-[#0B132B]">{ct.phone}</p>
                <p className="mt-1 text-[11px] text-[#8B96A7]">{ct.availability}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 12: FINANCIAL PERFORMANCE */}
      {activeSection === 'FINANCIAL' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <PoundSterling className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-lg text-[#0B132B]">Financial Performance &amp; Quotes</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                Annual PPM Contract
              </p>
              <p className="mt-1 text-2xl text-[#0B132B]">
                £{site.annualPpmBudgetGbp.toLocaleString('en-GB')}
              </p>
            </div>
            <div className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                YTD Reactive Spend
              </p>
              <p className="mt-1 text-2xl text-[#0B132B]">
                £{site.ytdReactiveSpendGbp.toLocaleString('en-GB')}
              </p>
            </div>
            <div className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                YTD CapEx &amp; Remedial
              </p>
              <p className="mt-1 text-2xl text-[#0B132B]">
                £{site.ytdCapexSpendGbp.toLocaleString('en-GB')}
              </p>
            </div>
          </div>

          {siteQuotes.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm text-[#0B132B]">Site Quotations ({siteQuotes.length})</h3>
              <div className="mt-2 divide-y divide-[#0B132B]/10">
                {siteQuotes.map((q) => (
                  <div key={q.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <span className="font-mono text-[#FF7A00]">{q.quoteNumber}</span> · {q.title}
                    </div>
                    <span>
                      £{q.amountGbp.toLocaleString('en-GB')} ({q.status.replace('_', ' ')})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 13: OPERATIONAL INTELLIGENCE (HONEST TELEMETRY PROVENANCE) */}
      {activeSection === 'INTELLIGENCE' && (
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B132B]/10 pb-4">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#FF7A00]" />
              <div>
                <h2 className="text-lg text-[#0B132B]">
                  Building Intelligence &amp; Telemetry Streams
                </h2>
                <p className="text-xs text-[#465066]">
                  Every BMS, IoT, energy, and environmental stream is explicitly labelled as
                  Connected, Simulated, Stale, or Unavailable.
                </p>
              </div>
            </div>
          </div>

          {siteTelemetry.length === 0 ? (
            <div className="mt-4 rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-5 text-xs text-[#465066]">
              Status: <strong className="text-[#0B132B]">UNAVAILABLE</strong> — No BMS or IoT
              telemetry feeds are currently connected to this property.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#0B132B]/10">
              {siteTelemetry.map((t) => (
                <div key={t.id} className="flex flex-col justify-between gap-3 py-4 text-xs sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                          t.connectionStatus === 'CONNECTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.connectionStatus === 'SIMULATED'
                            ? 'bg-blue-100 text-blue-800'
                            : t.connectionStatus === 'STALE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {t.connectionStatus}
                      </span>
                      <span className="font-mono text-[11px] text-[#465066]">{t.streamType}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#0B132B]">{t.label}</p>
                    <p className="text-[#465066]">
                      Provider: {t.providerName} · Updated: {t.lastUpdated}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xl text-[#0B132B]">{t.readingValue}</p>
                    <p className="text-[#465066]">{t.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
