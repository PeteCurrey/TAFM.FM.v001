'use client';

import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import type {
  ExecutiveReportType,
  ReportingCadence,
} from '@/server/clients/executive-intelligence';

const REPORT_TYPES: Array<{ id: ExecutiveReportType; label: string; description: string }> = [
  { id: 'ESTATE_PERFORMANCE', label: 'Estate Performance Report', description: 'Portfolio health, site status, and occupancy overview.' },
  { id: 'SLA', label: 'SLA Performance Report', description: 'Priority response, attendance, and resolution adherence.' },
  { id: 'COMPLIANCE', label: 'Statutory Compliance Report', description: 'Certificate status, due dates, and outstanding risks.' },
  { id: 'PPM', label: 'PPM Schedule & Completion Report', description: '52-week SFG20 preventative maintenance adherence.' },
  { id: 'MAINTENANCE_EXPENDITURE', label: 'Maintenance Expenditure Report', description: 'Reactive, PPM, and CapEx lifecycle spend (commercial permission required).' },
  { id: 'SUPPLIER_PERFORMANCE', label: 'Supplier Performance Report', description: 'Contractor response times and work order completion.' },
  { id: 'ASSET_CONDITION', label: 'Asset Condition & Lifecycle Report', description: 'Plant condition grades (A–D) and replacement horizons.' },
];

const CADENCES: ReportingCadence[] = ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'];

export default function ClientReportsPage() {
  const [cadence, setCadence] = useState<ReportingCadence>('MONTHLY');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async (reportType: ExecutiveReportType, format: 'PDF' | 'CSV') => {
    setDownloadingKey(`${reportType}:${format}`);
    setError(null);
    try {
      const res = await fetch('/api/clients/reports/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType, cadence, format }),
      });

      if (!res.ok) {
        const body = await res.json();
        setError(body.error || 'Unable to export report.');
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tafm-${reportType.toLowerCase()}-${cadence.toLowerCase()}.${format.toLowerCase()}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Board &amp; Stakeholder Exports
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Executive Reporting Centre
          </h1>
          <p className="mt-1 text-xs text-[#465066]">
            Generate PDF executive briefs or CSV spreadsheets from your authorised portfolio records.
          </p>
        </div>

        <div className="inline-flex rounded-[2px] border border-[#0B132B]/15 bg-white p-0.5 text-xs">
          {CADENCES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCadence(c)}
              className={`rounded-[2px] px-3 py-1.5 ${
                cadence === c ? 'bg-[#0B132B] text-white' : 'text-[#465066] hover:text-[#0B132B]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-[4px] border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900">
          {error}
        </div>
      )}

      <div className="divide-y divide-[#0B132B]/10 overflow-hidden rounded-[4px] border border-[#0B132B]/12 bg-white">
        {REPORT_TYPES.map((rep) => (
          <div
            key={rep.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#FF7A00]">
                {cadence} Cadence
              </p>
              <h2 className="mt-0.5 text-base text-[#0B132B]">{rep.label}</h2>
              <p className="mt-0.5 text-xs text-[#465066]">{rep.description}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleExport(rep.id, 'PDF')}
                disabled={downloadingKey !== null}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#0B132B] px-3.5 py-2 text-xs text-white hover:bg-[#1C2541] disabled:opacity-50"
              >
                <FileText className="h-3.5 w-3.5 text-[#FF7A00]" />
                <span>{downloadingKey === `${rep.id}:PDF` ? 'Exporting...' : 'PDF'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleExport(rep.id, 'CSV')}
                disabled={downloadingKey !== null}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3.5 py-2 text-xs text-[#0B132B] hover:border-[#FF7A00] disabled:opacity-50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#FF7A00]" />
                <span>{downloadingKey === `${rep.id}:CSV` ? 'Exporting...' : 'CSV'}</span>
                <Download className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
