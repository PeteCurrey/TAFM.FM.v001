'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';
import { SFG20_ASSETS } from '@/lib/tools/tafm-taxonomies';

export default function PpmScheduleBuilderPage() {
  const [siteName, setSiteName] = useState('Commercial Headquarters');
  const [sector, setSector] = useState('Commercial Offices');
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'hvac-vrf',
    'elec-lv-db',
    'elec-em-light',
    'fire-alarm',
    'water-booster',
  ]);

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeAssets = useMemo(
    () => SFG20_ASSETS.filter((a) => selectedIds.includes(a.id)),
    [selectedIds]
  );

  const allTasks = useMemo(
    () =>
      activeAssets.flatMap((asset) =>
        asset.tasks.map((task) => ({ assetName: asset.name, category: asset.category, ...task }))
      ),
    [activeAssets]
  );

  const statutoryCount = allTasks.filter((t) => t.basis === 'Statutory').length;

  const handleExportCsv = () => {
    const header = 'Asset,Category,Task,Frequency,Basis,Reference\n';
    const rows = allTasks
      .map(
        (t) =>
          `"${t.assetName}","${t.category}","${t.task}","${t.frequency}","${t.basis}","${t.reference}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tafm-ppm-schedule.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const pdfPayload = {
    toolTitle: 'SFG20 Planned Maintenance Schedule',
    siteName: `${siteName} (${sector})`,
    summaryMetrics: [
      { label: 'Selected Asset Groups', value: `${activeAssets.length}` },
      { label: 'Total PPM Activities', value: `${allTasks.length}` },
      { label: 'Statutory Duties', value: `${statutoryCount}` },
    ],
    sections: activeAssets.map((a) => ({
      heading: `${a.name} (${a.category})`,
      rows: a.tasks.map((t) => `${t.task} — ${t.frequency} [${t.basis}: ${t.reference}]`),
    })),
  };

  return (
    <ToolShell
      kicker="Maintenance Planning"
      title="SFG20 PPM Schedule Builder"
      description="Select the building plant installed across your estate to generate an asset-led 52-week maintenance matrix with statutory classifications."
    >
      <div className="space-y-8">
        <div className="grid gap-5 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:grid-cols-2">
          <div>
            <label htmlFor="ppm-site" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
              Site / Property Name
            </label>
            <input
              id="ppm-site"
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="mt-2 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ppm-sector" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
              Estate Sector
            </label>
            <select
              id="ppm-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="mt-2 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            >
              <option>Commercial Offices</option>
              <option>Industrial &amp; Manufacturing</option>
              <option>Logistics &amp; Distribution</option>
              <option>Retail &amp; Shopping Centres</option>
              <option>Healthcare &amp; Education</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SFG20_ASSETS.map((asset) => {
            const active = selectedIds.includes(asset.id);
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => toggle(asset.id)}
                className={`touch-target flex items-start justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#FF7A00] bg-[#1C2541] text-white'
                    : 'border-white/10 bg-[#070D1F] text-[#8B96A7] hover:border-white/30'
                }`}
              >
                <div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#FF7A00]">
                    {asset.category}
                  </span>
                  <p className="mt-1 text-sm text-white">{asset.name}</p>
                </div>
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[#FF7A00]' : 'text-white/20'}`}
                />
              </button>
            );
          })}
        </div>

        <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <h2 className="type-h3 text-white">
              Generated Maintenance Matrix ({allTasks.length} Tasks · {statutoryCount} Statutory)
            </h2>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-[0.12em] text-[#8B96A7]">
                  <th className="py-3 pr-4">Asset</th>
                  <th className="py-3 pr-4">Task</th>
                  <th className="py-3 pr-4">Frequency</th>
                  <th className="py-3">Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {allTasks.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 pr-4 text-white">{t.assetName}</td>
                    <td className="py-3 pr-4 text-[#CBD2DE]">{t.task}</td>
                    <td className="py-3 pr-4 text-[#FF7A00]">{t.frequency}</td>
                    <td className="py-3 text-xs text-[#8B96A7]">
                      {t.basis} ({t.reference})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ToolDeliveryBar
          payload={pdfPayload}
          extraAction={
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-tafm-outline-dark"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#FF7A00]" />
              <span>Export CSV</span>
            </button>
          }
        />
      </div>
    </ToolShell>
  );
}
