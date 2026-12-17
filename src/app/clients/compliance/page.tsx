'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  CalendarCheck2,
  Download,
  Sparkles,
  FileWarning,
  Clock,
} from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';

type RadarFilter =
  | 'ALL'
  | 'COMPLIANT'
  | 'DUE_SOON'
  | 'OVERDUE'
  | 'FAILED_INSPECTION'
  | 'AWAITING_EVIDENCE'
  | 'REMEDIAL_ACTION_OUTSTANDING'
  | 'NOT_APPLICABLE';

export default function ClientCompliancePage() {
  const { complianceItems, sites, bookComplianceInspection } = usePortalStore();

  const [radarFilter, setRadarFilter] = useState<RadarFilter>('ALL');
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [supplierFilter, setSupplierFilter] = useState('ALL');
  const [riskOnly, setRiskOnly] = useState(false);
  const [justBooked, setJustBooked] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // AI Advisory Certificate Interpreter state
  const [showInterpreter, setShowInterpreter] = useState(false);
  const [certText, setCertText] = useState('');
  const [interpreting, setInterpreting] = useState(false);
  const [aiResult, setAiResult] = useState<{
    extractedCertificateNumber: string | null;
    detectedDates: string[];
    suggestedFindings: string;
    missingFields: string[];
    canCertifyCompliance: boolean;
    advisoryNotice: string;
  } | null>(null);

  const categories = Array.from(new Set(complianceItems.map((c) => c.category)));
  const suppliers = Array.from(new Set(complianceItems.map((c) => c.responsibleParty)));

  const filtered = complianceItems.filter((c) => {
    const matchesRadar = radarFilter === 'ALL' || c.status === radarFilter;
    const matchesSite = siteFilter === 'ALL' || c.siteId === siteFilter;
    const matchesCat = categoryFilter === 'ALL' || c.category === categoryFilter;
    const matchesSupplier = supplierFilter === 'ALL' || c.responsibleParty === supplierFilter;
    const matchesRisk = !riskOnly || c.status !== 'COMPLIANT';
    return matchesRadar && matchesSite && matchesCat && matchesSupplier && matchesRisk;
  });

  const radarCounts = {
    COMPLIANT: complianceItems.filter((c) => c.status === 'COMPLIANT').length,
    DUE_SOON: complianceItems.filter((c) => c.status === 'DUE_SOON').length,
    OVERDUE: complianceItems.filter((c) => c.status === 'OVERDUE').length,
    FAILED_INSPECTION: 0,
    AWAITING_EVIDENCE: 0,
    REMEDIAL_ACTION_OUTSTANDING: 0,
    NOT_APPLICABLE: 0,
  };

  const handleBook = (id: string) => {
    bookComplianceInspection(id);
    setJustBooked(id);
    setTimeout(() => setJustBooked(null), 3000);
  };

  const handleDownloadReport = async () => {
    setDownloadingPdf(true);
    try {
      const selectedSiteName =
        siteFilter === 'ALL'
          ? 'Full Portfolio'
          : sites.find((s) => s.id === siteFilter)?.name || 'Selected Site';

      const res = await fetch('/api/clients/compliance/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scopeLabel: selectedSiteName,
          siteFilter: selectedSiteName,
          categoryFilter: categoryFilter === 'ALL' ? 'All Applicable' : categoryFilter,
          supplierFilter: supplierFilter === 'ALL' ? 'All Suppliers' : supplierFilter,
          outstandingRiskOnly: riskOnly,
          rows: filtered.map((r) => ({
            siteName: r.siteName,
            title: r.title,
            regulation: r.regulation,
            status: r.status,
            nextDueAt: r.nextDueAt,
            certificateRef: r.certificateRef,
            responsibleParty: r.responsibleParty,
          })),
        }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tafm-compliance-assurance-report.pdf';
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleInterpretCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (certText.trim().length < 10) return;
    setInterpreting(true);
    try {
      const res = await fetch('/api/clients/compliance/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificateText: certText }),
      });
      if (res.ok) {
        setAiResult(await res.json());
      }
    } finally {
      setInterpreting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Report Export */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Centralised Statutory Assurance
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Compliance Radar &amp; Evidence Vault
          </h1>
          <p className="mt-1 max-w-3xl text-xs text-[#465066]">
            Requirements are configured per property type, installed asset, legislation, and
            client obligation — never assumed universal. Every compliant status requires traceable
            competent-person evidence.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowInterpreter((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3.5 text-xs text-[#0B132B] hover:border-[#FF7A00]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>AI Certificate Check</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            disabled={downloadingPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-[#0B132B] px-3.5 text-xs text-white hover:bg-[#1C2541] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>{downloadingPdf ? 'Generating PDF...' : 'Download Compliance Report'}</span>
          </button>
        </div>
      </div>

      {/* 7-State Portfolio Compliance Radar */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {(
          [
            { key: 'COMPLIANT', label: 'Compliant', count: radarCounts.COMPLIANT, tone: 'text-emerald-700' },
            { key: 'DUE_SOON', label: 'Due Soon', count: radarCounts.DUE_SOON, tone: 'text-amber-700' },
            { key: 'OVERDUE', label: 'Overdue', count: radarCounts.OVERDUE, tone: 'text-rose-700' },
            { key: 'FAILED_INSPECTION', label: 'Failed', count: radarCounts.FAILED_INSPECTION, tone: 'text-rose-700' },
            { key: 'AWAITING_EVIDENCE', label: 'Awaiting Evidence', count: radarCounts.AWAITING_EVIDENCE, tone: 'text-[#465066]' },
            { key: 'REMEDIAL_ACTION_OUTSTANDING', label: 'Remedials', count: radarCounts.REMEDIAL_ACTION_OUTSTANDING, tone: 'text-[#B45309]' },
            { key: 'NOT_APPLICABLE', label: 'Not Applicable', count: radarCounts.NOT_APPLICABLE, tone: 'text-[#8B96A7]' },
          ] as const
        ).map((tile) => {
          const active = radarFilter === tile.key;
          return (
            <button
              key={tile.key}
              type="button"
              onClick={() => setRadarFilter(active ? 'ALL' : tile.key)}
              className={`rounded-[4px] border p-3 text-left transition-colors ${
                active
                  ? 'border-[#FF7A00] bg-[#0B132B] text-white'
                  : 'border-[#0B132B]/12 bg-white hover:border-[#FF7A00]'
              }`}
            >
              <p className={`text-[10px] uppercase tracking-[0.1em] ${active ? 'text-[#CBD2DE]' : 'text-[#465066]'}`}>
                {tile.label}
              </p>
              <p className={`mt-1 text-xl ${active ? 'text-[#FF7A00]' : tile.tone}`}>{tile.count}</p>
            </button>
          );
        })}
      </div>

      {/* Multi-Dimensional Report & Register Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-[4px] border border-[#0B132B]/12 bg-white p-3.5 text-xs">
        <select
          value={siteFilter}
          onChange={(e) => setSiteFilter(e.target.value)}
          aria-label="Filter by site"
          className="h-8 rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0] px-2.5"
        >
          <option value="ALL">All Properties</option>
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by compliance category"
          className="h-8 rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0] px-2.5"
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={supplierFilter}
          onChange={(e) => setSupplierFilter(e.target.value)}
          aria-label="Filter by supplier"
          className="h-8 rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0] px-2.5"
        >
          <option value="ALL">All Competent Contractors</option>
          {suppliers.map((sup) => (
            <option key={sup} value={sup}>
              {sup}
            </option>
          ))}
        </select>

        <label className="ml-auto inline-flex items-center gap-1.5 text-[#0B132B]">
          <input
            type="checkbox"
            checked={riskOnly}
            onChange={(e) => setRiskOnly(e.target.checked)}
          />
          <span>Outstanding Risk Only</span>
        </label>
      </div>

      {/* AI Advisory Certificate Interpreter */}
      {showInterpreter && (
        <section className="rounded-[4px] border border-[#0B132B]/15 bg-[#0B132B] p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
                Advisory Metadata Extraction Only
              </p>
              <h2 className="mt-1 text-lg">AI Certificate Interpreter</h2>
              <p className="mt-1 text-xs text-[#CBD2DE]">
                Paste certificate or inspection report text to extract reference numbers, dates,
                and spot missing fields. AI never certifies compliance or overrides competent
                persons.
              </p>
            </div>
          </div>

          <form onSubmit={handleInterpretCertificate} className="mt-4 space-y-3">
            <textarea
              rows={3}
              value={certText}
              onChange={(e) => setCertText(e.target.value)}
              placeholder="Paste EICR, Gas Safe CP15, F-Gas, or ACOP L8 certificate text..."
              className="w-full rounded-[2px] border border-white/15 bg-[#070D1F] p-3 text-xs text-white placeholder:text-[#8B96A7]/60 focus:border-[#FF7A00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={interpreting || certText.trim().length < 10}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-4 py-2 text-xs text-[#0B132B] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{interpreting ? 'Extracting...' : 'Extract & Check Gaps'}</span>
            </button>
          </form>

          {aiResult && (
            <div className="mt-4 rounded-[4px] border border-white/15 bg-[#1C2541] p-4 text-xs">
              <p className="text-[#FF7A00]">{aiResult.advisoryNotice}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <p>
                  Extracted Cert Ref:{' '}
                  <strong className="font-mono">
                    {aiResult.extractedCertificateNumber || 'Not detected'}
                  </strong>
                </p>
                <p>
                  Detected Dates:{' '}
                  <strong className="font-mono">
                    {aiResult.detectedDates.join(', ') || 'None'}
                  </strong>
                </p>
              </div>
              <p className="mt-2 text-[#CBD2DE]">{aiResult.suggestedFindings}</p>
              {aiResult.missingFields.length > 0 && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-amber-300">
                  <FileWarning className="h-3.5 w-3.5" />
                  Missing fields: {aiResult.missingFields.join(', ')}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Register List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-8 text-center text-xs text-[#465066]">
            No compliance records match the selected Radar or filter criteria.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-[4px] border border-[#0B132B]/12 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                {item.status === 'OVERDUE' ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                ) : item.status === 'DUE_SOON' ? (
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7A00]" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                        item.status === 'OVERDUE'
                          ? 'bg-rose-100 text-rose-800'
                          : item.status === 'DUE_SOON'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-[#465066]">{item.siteName}</span>
                    <span className="text-xs text-[#8B96A7]">· {item.category}</span>
                  </div>
                  <h2 className="mt-1 text-base text-[#0B132B]">{item.title}</h2>
                  <p className="mt-0.5 text-xs text-[#465066]">
                    {item.regulation} · Cert Ref:{' '}
                    <span className="font-mono text-[#0B132B]">{item.certificateRef}</span> ·
                    Competent Org: {item.responsibleParty}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                <div className="text-xs text-[#465066] sm:text-right">
                  <p>
                    Next Due: <strong className="text-[#0B132B]">{item.nextDueAt}</strong>
                  </p>
                  <p>Last Completed: {item.lastCompletedAt}</p>
                </div>

                {item.status !== 'COMPLIANT' ? (
                  <button
                    type="button"
                    onClick={() => handleBook(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF7A00] px-3 py-1.5 text-xs text-[#0B132B] hover:bg-[#ff8c1a]"
                  >
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    <span>Schedule &amp; Record Evidence</span>
                  </button>
                ) : justBooked === item.id ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" /> Evidence Verified ✓
                  </span>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
