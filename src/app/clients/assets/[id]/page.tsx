'use client';

import React, { use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  QrCode,
  Wrench,
  ShieldCheck,
  PoundSterling,
  History,
  CheckCircle2,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';
import {
  INITIAL_ASSET_SERVICE_HISTORY,
  type AssetLifecycleStage,
} from '@/data/tafm-portal-data';

const LIFECYCLE_STAGES: AssetLifecycleStage[] = [
  'INSTALLATION',
  'COMMISSIONING',
  'OPERATION',
  'MAINTENANCE',
  'INSPECTION',
  'REPAIR',
  'REPLACEMENT',
  'DECOMMISSIONING',
];

export default function AssetLifecycleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { assets } = usePortalStore();
  const asset = assets.find((a) => a.id === id);

  if (!asset) {
    return (
      <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-8 text-center">
        <p className="text-lg text-[#0B132B]">Asset record not found.</p>
        <Link
          href="/clients/assets"
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#FF7A00] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Asset Register
        </Link>
      </div>
    );
  }

  const history = INITIAL_ASSET_SERVICE_HISTORY.filter((h) => h.assetId === asset.id);
  const activeStageIndex = LIFECYCLE_STAGES.indexOf(asset.lifecycleStage);
  const currentYear = 2026;
  const remainingYears = Math.max(0, asset.replacementYear - currentYear);
  const spendRatioPct = Math.round(
    (asset.annualMaintenanceSpendGbp / Math.max(asset.replacementCostGbp, 1)) * 100
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/clients/assets"
          className="inline-flex items-center gap-1.5 text-xs text-[#465066] hover:text-[#0B132B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Asset Register</span>
        </Link>
        <Link
          href={`/clients/sites/${asset.siteId}`}
          className="text-xs text-[#FF7A00] hover:underline"
        >
          View Property: {asset.siteName} →
        </Link>
      </div>

      {/* Asset Header */}
      <div className="rounded-[4px] border border-white/10 bg-[#0B132B] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-[#FF7A00]">{asset.assetTag}</span>
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#CBD2DE]">
                <QrCode className="h-3 w-3 text-[#FF7A00]" />
                {asset.qrCode}
              </span>
              <span className="rounded-[2px] bg-[#FF7A00]/20 px-2 py-0.5 text-[10px] uppercase text-[#FF7A00]">
                {asset.criticality} Criticality
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extralight sm:text-3xl">{asset.name}</h1>
            <p className="mt-1 text-sm text-[#CBD2DE]">
              {asset.manufacturer} {asset.model} · S/N {asset.serialNumber} · {asset.siteName} (
              {asset.location})
            </p>
          </div>

          <div className="rounded-[4px] border border-white/15 bg-[#1C2541] px-4 py-3 text-xs">
            <p className="text-[#8B96A7]">Condition Grade</p>
            <p className="mt-0.5 text-lg text-white">{asset.condition}</p>
          </div>
        </div>
      </div>

      {/* 8-Stage Asset Lifecycle Pipeline */}
      <section className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
          End-to-End Asset Lifecycle
        </p>
        <h2 className="mt-1 text-lg text-[#0B132B]">
          Current Stage: {asset.lifecycleStage}
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {LIFECYCLE_STAGES.map((stage, idx) => {
            const isCurrent = idx === activeStageIndex;
            const isPassed = idx < activeStageIndex;
            return (
              <div
                key={stage}
                className={`rounded-[2px] border p-3 text-center text-[10px] uppercase tracking-[0.08em] ${
                  isCurrent
                    ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                    : isPassed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#0B132B]/10 bg-[#F5F4F0] text-[#465066]'
                }`}
              >
                <div className="mb-1 flex justify-center">
                  {isPassed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <span className="font-mono">{idx + 1}</span>
                  )}
                </div>
                {stage}
              </div>
            );
          })}
        </div>
      </section>

      {/* Lifecycle Financials & Technical Specs */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <PoundSterling className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-base text-[#0B132B]">Lifecycle &amp; CapEx Economics</h2>
          </div>
          <dl className="mt-4 divide-y divide-[#0B132B]/10 text-xs">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#465066]">Installation Date</dt>
              <dd className="text-[#0B132B]">{asset.installationDate}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#465066]">Warranty Expiry</dt>
              <dd className="text-[#0B132B]">{asset.warrantyExpiry}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#465066]">Expected Lifecycle</dt>
              <dd className="text-[#0B132B]">
                {asset.expectedLifecycleYears} yrs (Replace {asset.replacementYear} ·{' '}
                {remainingYears} yrs left)
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#465066]">Estimated Replacement Cost</dt>
              <dd className="text-[#0B132B]">
                £{asset.replacementCostGbp.toLocaleString('en-GB')}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#465066]">Annual Maintenance Spend</dt>
              <dd className="text-[#0B132B]">
                £{asset.annualMaintenanceSpendGbp.toLocaleString('en-GB')} ({spendRatioPct}% of
                CapEx)
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
              <Wrench className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-base text-[#0B132B]">
                SFG20 Maintenance Requirements ({asset.sfg20Code})
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#0B132B]">
              {asset.maintenanceRequirements}
            </p>
            {asset.associatedCertificateRef && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-[2px] bg-[#F5F4F0] px-3 py-1.5 text-xs text-[#0B132B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF7A00]" />
                Associated Certificate:{' '}
                <span className="font-mono">{asset.associatedCertificateRef}</span>
              </p>
            )}
          </div>

          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
              <History className="h-4 w-4 text-[#FF7A00]" />
              <h2 className="text-base text-[#0B132B]">Service &amp; Inspection History</h2>
            </div>
            {history.length === 0 ? (
              <p className="py-4 text-xs text-[#465066]">No service records logged yet.</p>
            ) : (
              <div className="mt-3 divide-y divide-[#0B132B]/10">
                {history.map((h) => (
                  <div key={h.id} className="flex justify-between gap-3 py-3 text-xs">
                    <div>
                      <span className="font-mono text-[#FF7A00]">{h.date}</span> · {h.type} ·{' '}
                      {h.engineer}
                      <p className="mt-0.5 text-[#0B132B]">{h.summary}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[#0B132B]">£{h.costGbp}</p>
                      <p className="text-[#465066]">Grade {h.conditionAfter}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
