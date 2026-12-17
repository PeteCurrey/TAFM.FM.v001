'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { trackGaEvent } from '@/components/analytics/GoogleAnalytics';

interface FormState {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  scope: string;
  sitesCount: string;
  message: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  company: '',
  email: '',
  phone: '',
  scope: 'Integrated Facilities Management',
  sitesCount: '1 site',
  message: '',
};

export function EnquiryForm() {
  const pathname = usePathname();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          source: pathname?.includes('log-a-job') ? 'LOG_A_JOB' : 'CONTACT_FORM',
          sourcePage: pathname || '/contact',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Please check your details and try again.');
        return;
      }
      setStatus('success');
      trackGaEvent('enquiry_submit', {
        scope: form.scope,
        sites_count: form.sitesCount,
      });
      trackGaEvent('proposal_request', {
        scope: form.scope,
      });
      setFeedback(
        data.message ||
          'Your proposal request has been logged with the TAFM operations desk.'
      );
      setForm(INITIAL_STATE);
    } catch {
      setStatus('error');
      setFeedback('Unable to reach the server. Please call 020 4617 0228 directly.');
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-[4px] border border-[#FF7A00]/50 bg-[#1C2541] p-8 text-[#F4F5F7]">
        <CheckCircle2 className="h-8 w-8 text-[#FF7A00]" />
        <h3 className="type-h3 mt-4 text-white">Proposal Request Received</h3>
        <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[#CBD2DE]">
          {feedback}
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="btn-tafm-outline-dark mt-6"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[4px] border border-white/10 bg-[#1C2541] p-6 sm:p-8"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Full Name *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="company" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Organisation / Estate *
          </label>
          <input
            id="company"
            name="company"
            type="text"
            required
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Work Email *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Telephone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="scope" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Primary Requirement
          </label>
          <select
            id="scope"
            name="scope"
            value={form.scope}
            onChange={(e) => setForm({ ...form, scope: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          >
            <option>Integrated Facilities Management</option>
            <option>Technical &amp; Hard FM (M&amp;E / HVAC)</option>
            <option>Planned Preventative Maintenance (PPM)</option>
            <option>Soft Facilities Management</option>
            <option>Specialist Access / Statutory Audit</option>
          </select>
        </div>

        <div>
          <label htmlFor="sitesCount" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
            Portfolio Scale
          </label>
          <select
            id="sitesCount"
            name="sitesCount"
            value={form.sitesCount}
            onChange={(e) => setForm({ ...form, sitesCount: e.target.value })}
            className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
          >
            <option>1 site</option>
            <option>2 to 5 sites</option>
            <option>6 to 20 sites</option>
            <option>20+ national sites</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs uppercase tracking-[0.14em] text-[#CBD2DE]">
          Estate Details &amp; Scope *
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="mt-2 w-full rounded-[2px] border border-[#8B96A7]/35 bg-[#0B132B] px-3.5 py-3 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
        />
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2.5 rounded-[2px] border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-tafm-primary w-full sm:w-auto disabled:opacity-60"
      >
        {status === 'submitting' ? 'Submitting Request...' : 'Request a Proposal'}
        <ArrowRight className="btn-arrow h-4 w-4" />
      </button>
    </form>
  );
}
