'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process reset request.');
      } else {
        setDoneMessage(data.message);
      }
    } catch {
      setError('Network error while requesting password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070D1F] px-4 py-12 text-[#F4F5F7]">
      <div className="w-full max-w-[420px] rounded-[4px] border border-white/15 bg-[#1C2541] p-7 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <TafmLogo variant="dark" />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-[#CBD2DE] hover:text-[#FF7A00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>

        <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">Account Recovery</p>
        <h1 className="mt-1.5 text-2xl font-extralight text-white">Reset Password</h1>
        <p className="mt-2 text-xs leading-relaxed text-[#CBD2DE]">
          Enter your registered work email address. If an active account exists, we will send a
          secure password recovery link.
        </p>

        {doneMessage ? (
          <div className="mt-6 rounded-[2px] border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Request Processed</span>
            </div>
            <p className="mt-1.5 leading-relaxed">{doneMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-[2px] border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-[10.5px] uppercase tracking-[0.14em] text-[#CBD2DE]/70"
              >
                Work Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.co.uk"
                className="w-full rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8B96A7]/50 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF7A00] py-2.5 text-sm text-[#0B132B] hover:bg-[#ff8c1a] disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              <span>{submitting ? 'Sending...' : 'Send Recovery Link'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
