'use client';

import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';
import { STATUTORY_REGIMES } from '@/lib/tools/tafm-taxonomies';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ComplianceCalendarPage() {
  const [siteName, setSiteName] = useState('Commercial Estate');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    STATUTORY_REGIMES.map((r) => r.id)
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeRegimes = STATUTORY_REGIMES.filter((r) => selectedIds.includes(r.id));

  const handleDownloadIcs = () => {
    const year = new Date().getFullYear();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TAFM//Compliance Calendar//EN',
    ];
    activeRegimes.forEach((reg) => {
      reg.monthOffsets.forEach((m) => {
        const mm = String(m).padStart(2, '0');
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:tafm-${reg.id}-${m}-${year}@tafm.co.uk`);
        lines.push(`DTSTART;VALUE=DATE:${year}${mm}01`);
        lines.push(`SUMMARY:TAFM Statutory Check — ${reg.name} (${siteName})`);
        lines.push(`DESCRIPTION:${reg.legislation} | ${reg.interval}`);
        lines.push('END:VEVENT');
      });
    });
    lines.push('END:VCALENDAR');

    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tafm-compliance-calendar.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const pdfPayload = {
    toolTitle: '12-Month Statutory Compliance Calendar',
    siteName,
    summaryMetrics: [
      { label: 'Active Regimes', value: `${activeRegimes.length}` },
      { label: 'Scheduled Checks / Yr', value: `${activeRegimes.reduce((s, r) => s + r.monthOffsets.length, 0)}` },
      { label: 'Governance Standard', value: 'TAFM CAFM Calendar' },
    ],
    sections: activeRegimes.map((r) => ({
      heading: `${r.name} (${r.interval})`,
      rows: [
        `Legislation: ${r.legislation}`,
        `Scheduled Months: ${r.monthOffsets.map((m) => MONTHS[m - 1]).join(', ')}`,
      ],
    })),
  };

  return (
    <ToolShell
      kicker="12-Month Statutory Roadmap"
      title="Statutory Compliance Calendar"
      description="Generate an interactive 12-month schedule of UK statutory testing milestones and export directly to Outlook, Google Calendar (.ics), or branded PDF."
    >
      <div className="space-y-8">
        <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-6">
          <label htmlFor="cal-site" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Site / Portfolio Name
          </label>
          <input
            id="cal-site"
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="mt-2 max-w-md w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          />

          <div className="mt-5 flex flex-wrap gap-2">
            {STATUTORY_REGIMES.map((r) => {
              const active = selectedIds.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => toggle(r.id)}
                  className={`rounded-[2px] border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0B132B]'
                      : 'border-white/15 bg-[#0B132B] text-[#8B96A7]'
                  }`}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-[4px] border border-white/10 bg-[#1C2541] p-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#8B96A7]">
                <th className="py-3 pr-4">Statutory Regime</th>
                {MONTHS.map((m) => (
                  <th key={m} className="px-2 py-3 text-center">{m}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {activeRegimes.map((reg) => (
                <tr key={reg.id}>
                  <td className="py-3 pr-4 text-sm text-white">{reg.name}</td>
                  {MONTHS.map((_, idx) => {
                    const due = reg.monthOffsets.includes(idx + 1);
                    return (
                      <td key={idx} className="px-2 py-3 text-center">
                        {due ? (
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF7A00]" />
                        ) : (
                          <span className="inline-block h-1 w-1 rounded-full bg-white/15" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ToolDeliveryBar
          payload={pdfPayload}
          extraAction={
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="btn-tafm-outline-dark"
            >
              <Calendar className="h-4 w-4 text-[#FF7A00]" />
              <span>Download .ICS Calendar</span>
            </button>
          }
        />
      </div>
    </ToolShell>
  );
}
