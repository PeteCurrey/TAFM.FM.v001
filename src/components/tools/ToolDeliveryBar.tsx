'use client';

import React, { useState } from 'react';
import { CheckCircle2, Download, Mail, AlertCircle, Loader2 } from 'lucide-react';
import type { TafmPdfPayload } from '@/lib/pdf/tafm-pdf-builder';

interface ToolDeliveryBarProps {
  payload: TafmPdfPayload;
  extraAction?: React.ReactNode;
}

export function ToolDeliveryBar({ payload, extraAction }: ToolDeliveryBarProps) {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [emailMsg, setEmailMsg] = useState('');

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const res = await fetch('/api/tools/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = payload.toolTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.download = `tafm-${slug}-report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setEmailStatus('error');
      setEmailMsg('Could not generate PDF right now. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailStatus('sending');
    setEmailMsg('');
    try {
      const res = await fetch('/api/tools/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailStatus('error');
        setEmailMsg(data.error || 'Please check your email details.');
        return;
      }
      setEmailStatus('sent');
      setEmailMsg(data.message);
    } catch {
      setEmailStatus('error');
      setEmailMsg('Network error sending report.');
    }
  };

  return (
    <div className="rounded-[4px] border border-white/15 bg-[#070D1F] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-kicker text-[#FF7A00]">Export &amp; Share Results</p>
          <p className="mt-1 text-xs text-[#CBD2DE]">
            Download a branded TAFM PDF specification or email this report to your team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {extraAction}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
            className="btn-tafm-primary disabled:opacity-60"
          >
            {pdfLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>{pdfLoading ? 'Building PDF...' : 'Download Branded PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEmailOpen((v) => !v)}
            className="btn-tafm-outline-dark"
          >
            <Mail className="h-4 w-4 text-[#FF7A00]" />
            <span>Email Report</span>
          </button>
        </div>
      </div>

      {emailOpen && (
        <form
          onSubmit={handleSendEmail}
          className="mt-6 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-4"
        >
          <div>
            <label htmlFor="tool-email-name" className="block text-[11px] uppercase tracking-[0.14em] text-[#8B96A7]">
              Full Name *
            </label>
            <input
              id="tool-email-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tool-email-addr" className="block text-[11px] uppercase tracking-[0.14em] text-[#8B96A7]">
              Work Email *
            </label>
            <input
              id="tool-email-addr"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tool-email-company" className="block text-[11px] uppercase tracking-[0.14em] text-[#8B96A7]">
              Organisation *
            </label>
            <input
              id="tool-email-company"
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1.5 w-full rounded-[2px] border border-white/20 bg-[#0B132B] px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={emailStatus === 'sending'}
              className="btn-tafm-primary w-full"
            >
              {emailStatus === 'sending' ? 'Sending...' : 'Send Report'}
            </button>
          </div>
        </form>
      )}

      {emailStatus === 'sent' && (
        <div className="mt-4 flex items-start gap-2.5 rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/10 p-3 text-xs text-white">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
          <span>{emailMsg}</span>
        </div>
      )}

      {emailStatus === 'error' && (
        <div className="mt-4 flex items-start gap-2.5 rounded-[2px] border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{emailMsg}</span>
        </div>
      )}
    </div>
  );
}
