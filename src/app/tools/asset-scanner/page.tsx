'use client';

import React, { useState } from 'react';
import { Upload, Scan, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolDeliveryBar } from '@/components/tools/ToolDeliveryBar';
import type { Sfg20AssetDef } from '@/lib/tools/tafm-taxonomies';

interface ScanResponse {
  success: boolean;
  engineUsed: string;
  processingTimeMs: number;
  confidenceBucket: 'high' | 'medium' | 'low';
  extracted: {
    assetType: string | null;
    manufacturer: string | null;
    model: string | null;
    serialNumber: string | null;
    confidenceScore: number;
    flaggedIssues: string[];
    technicalSpecs: {
      capacity: string | null;
      voltage: string | null;
      refrigerant: string | null;
    };
  };
  matchedAsset: Sfg20AssetDef | null;
}

export default function AssetScannerPage() {
  const [textInput, setTextInput] = useState('Daikin VRV IV Heat Recovery Condenser R410A 400V');
  const [filename, setFilename] = useState('plant-nameplate.txt');
  const [base64Data, setBase64Data] = useState<string | undefined>(undefined);
  const [mimeType, setMimeType] = useState<string>('text/plain');
  const [fileType, setFileType] = useState<'image' | 'pdf' | 'text'>('text');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    setMimeType(file.type || 'image/jpeg');
    setFileType(file.type.includes('pdf') ? 'pdf' : 'image');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBase64Data(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tools/asset-scanner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename,
          fileType,
          mimeType,
          base64Data,
          textContent: textInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed');
      setResult(data);
    } catch {
      setError('Could not process asset scan. Please check your input and try again.');
    } finally {
      setLoading(false);
    }
  };

  const pdfPayload = result
    ? {
        toolTitle: 'AI Plant & Asset Scanner Specification',
        siteName: result.extracted.assetType || result.matchedAsset?.name || filename,
        summaryMetrics: [
          { label: 'Confidence', value: `${result.extracted.confidenceScore}% (${result.confidenceBucket})` },
          { label: 'Matched Category', value: result.matchedAsset?.category || 'General M&E' },
          { label: 'Analysis Engine', value: result.engineUsed },
        ],
        sections: [
          {
            heading: 'Extracted Equipment Metadata',
            rows: [
              `Asset Type: ${result.extracted.assetType || 'Not detected'}`,
              `Manufacturer: ${result.extracted.manufacturer || 'Not legible'}`,
              `Model: ${result.extracted.model || 'Not legible'}`,
              `Serial Number: ${result.extracted.serialNumber || 'Not legible'}`,
              `Capacity / Voltage / Refrigerant: ${[
                result.extracted.technicalSpecs.capacity,
                result.extracted.technicalSpecs.voltage,
                result.extracted.technicalSpecs.refrigerant,
              ]
                .filter(Boolean)
                .join(' | ') || 'None specified'}`,
            ],
          },
          {
            heading: 'Matched SFG20 Maintenance Regime',
            rows: result.matchedAsset
              ? result.matchedAsset.tasks.map(
                  (t) => `${t.task} — ${t.frequency} (${t.basis}: ${t.reference})`
                )
              : ['No exact SFG20 asset matched. Recommend physical engineer survey.'],
          },
        ],
      }
    : null;

  return (
    <ToolShell
      kicker="AI Plant Identification"
      title="TAFM AI Asset Scanner"
      description="Upload a plant nameplate photo, compliance certificate PDF, or paste equipment details to extract specs and match against canonical SFG20 maintenance regimes."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleScan}
          className="grid gap-6 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-7">
            <div>
              <label htmlFor="asset-desc" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                Equipment Description / Nameplate Text
              </label>
              <textarea
                id="asset-desc"
                rows={3}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="mt-2 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="asset-file" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
                Upload Nameplate Photo or Certificate PDF (Optional)
              </label>
              <label
                htmlFor="asset-file"
                className="mt-2 flex cursor-pointer items-center justify-between rounded-[2px] border border-dashed border-white/25 bg-[#0B132B] px-4 py-4 text-sm text-[#CBD2DE] transition-colors hover:border-[#FF7A00]"
              >
                <span className="flex items-center gap-3">
                  <Upload className="h-4 w-4 text-[#FF7A00]" />
                  <span>{base64Data ? `Selected: ${filename}` : 'Choose image (JPG/PNG) or PDF'}</span>
                </span>
                <input
                  id="asset-file"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#0B132B] p-6 lg:col-span-5">
            <div>
              <p className="type-kicker text-[#FF7A00]">Multimodal SFG20 Engine</p>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD2DE]">
                Wired to Gemini 2.5 Flash vision extraction when `GEMINI_API_KEY` is configured, with
                deterministic SFG20 taxonomy matching always active.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-tafm-primary mt-6 w-full"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scan className="h-4 w-4" />}
              <span>{loading ? 'Analysing Asset...' : 'Scan & Match SFG20'}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-[4px] border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {result && pdfPayload && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5">
                <p className="type-kicker text-[#8B96A7]">Engine Used</p>
                <p className="mt-2 text-lg text-white">{result.engineUsed}</p>
              </div>
              <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5">
                <p className="type-kicker text-[#8B96A7]">Match Confidence</p>
                <p className="tabular-nums mt-2 text-lg text-[#FF7A00]">
                  {result.extracted.confidenceScore}% ({result.confidenceBucket})
                </p>
              </div>
              <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-5">
                <p className="type-kicker text-[#8B96A7]">SFG20 Category</p>
                <p className="mt-2 text-lg text-white">
                  {result.matchedAsset?.category || 'Unmatched'}
                </p>
              </div>
            </div>

            {result.matchedAsset && (
              <div className="rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-8">
                <p className="type-kicker text-[#FF7A00]">Matched SFG20 Asset</p>
                <h2 className="type-h3 mt-2 text-white">{result.matchedAsset.name}</h2>
                <ul className="mt-5 space-y-3">
                  {result.matchedAsset.tasks.map((t) => (
                    <li
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-white/10 bg-[#0B132B] px-4 py-3 text-sm"
                    >
                      <span className="flex items-center gap-2.5 text-white">
                        <CheckCircle2 className="h-4 w-4 text-[#FF7A00]" />
                        {t.task}
                      </span>
                      <span className="text-xs text-[#CBD2DE]">
                        {t.frequency} · {t.basis} ({t.reference})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.extracted.flaggedIssues.length > 0 && (
              <div className="rounded-[4px] border border-[#FF7A00]/40 bg-[#FF7A00]/10 p-4 text-xs text-[#F4F5F7]">
                {result.extracted.flaggedIssues.map((issue) => (
                  <p key={issue} className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF7A00]" />
                    <span>{issue}</span>
                  </p>
                ))}
              </div>
            )}

            <ToolDeliveryBar payload={pdfPayload} />
          </div>
        )}
      </div>
    </ToolShell>
  );
}
