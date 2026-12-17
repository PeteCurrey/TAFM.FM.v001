'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { X, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';

export type LoginRole = 'CLIENT' | 'SUPPLIER' | 'ENGINEER';

interface LoginAuthModalProps {
  role: LoginRole | null;
  onClose: () => void;
  errorCode?: string | null;
  redirectParam?: string;
}

const ROLE_META: Record<
  LoginRole,
  {
    label: string;
    eyebrow: string;
    placeholder: string;
    demoEmail: string;
    accentColor: string;
    redirectHint: string;
  }
> = {
  CLIENT: {
    label: 'Client',
    eyebrow: 'CLIENT ACCESS',
    placeholder: 'client@meridianestates.co.uk',
    demoEmail: 'eleanor.vance@meridianestates.co.uk',
    accentColor: 'text-[#FF7A00]',
    redirectHint: 'You will be directed to the TAFM CAFM Client Portal after sign in.',
  },
  SUPPLIER: {
    label: 'Supplier',
    eyebrow: 'SUPPLIER PORTAL',
    placeholder: 'dispatch@partner-contractor.co.uk',
    demoEmail: 'dispatch@midlandshvac.co.uk',
    accentColor: 'text-[#CBD2DE]',
    redirectHint: 'You will be directed to the TAFM Partner & Supplier Workspace.',
  },
  ENGINEER: {
    label: 'Engineer',
    eyebrow: 'ENGINEER ACCESS',
    placeholder: 'engineer@tafm.co.uk',
    demoEmail: 'm.henderson@tafm.co.uk',
    accentColor: 'text-[#FF7A00]',
    redirectHint: 'You will be directed to the TAFM Field Engineer Workflow.',
  },
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Invalid email or password. Please try again.',
  '1': 'Invalid email or password. Please try again.',
  expired: 'Your session has expired. Please sign in again.',
  rate_limited: 'Too many sign-in attempts. Please wait 5 minutes and try again.',
  account_suspended: 'This account has been suspended. Contact your organisation administrator.',
  email_unverified: 'Please verify your email address before signing in.',
  auth_not_configured:
    'Live Supabase Auth credentials are not configured in this environment. Use the isolated Demonstration Environment below.',
  forbidden_client: 'Access denied. This account does not have Client access.',
  forbidden_contractor: 'Access denied. This account does not have Supplier access.',
  forbidden_engineer: 'Access denied. This account does not have Engineer access.',
  no_active_membership: 'No active organisation membership found. Contact TAFM Support.',
};

export function LoginAuthModal({ role, onClose, errorCode, redirectParam }: LoginAuthModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const open = role !== null;

  useEffect(() => {
    if (open && role) {
      setEmail('');
      setPassword('');
      setSubmitting(false);
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, role]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!role) return null;
  const meta = ROLE_META[role];
  const errorText = errorCode ? (ERROR_MESSAGES[errorCode] ?? null) : null;

  const handleDemoFillAndSubmit = () => {
    setEmail(meta.demoEmail);
    setPassword('TAFM-Portal-2026');
    setSubmitting(true);
    setTimeout(() => {
      formRef.current?.submit();
    }, 80);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.label} sign in`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#070D1F]/85 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[420px] overflow-hidden rounded-[4px] border border-white/15 bg-[#1C2541] shadow-2xl">
        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-7 pt-7 pb-5">
          <div>
            <span
              className={`mb-2 block text-[10px] uppercase tracking-[0.2em] ${meta.accentColor}`}
            >
              {meta.eyebrow}
            </span>
            <h2 className="text-2xl font-extralight tracking-tight text-white">
              Sign in as {meta.label}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-white/15 text-[#CBD2DE]/70 transition-colors hover:border-[#FF7A00] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          action="/api/auth/login"
          method="post"
          onSubmit={() => setSubmitting(true)}
          className="space-y-5 px-7 py-6"
        >
          <input type="hidden" name="role_hint" value={role} />
          {redirectParam && <input type="hidden" name="redirect" value={redirectParam} />}

          {/* Error banner */}
          {errorText && (
            <div className="rounded-[2px] border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {errorText}
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="modal-email"
              className="mb-1.5 block text-[10.5px] uppercase tracking-[0.14em] text-[#CBD2DE]/70"
            >
              Email Address
            </label>
            <input
              ref={inputRef}
              id="modal-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={meta.placeholder}
              className="w-full rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8B96A7]/50 transition-colors focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="modal-password"
                className="block text-[10.5px] uppercase tracking-[0.14em] text-[#CBD2DE]/70"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] text-[#FF7A00] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="modal-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-[#8B96A7]/50 transition-colors focus:border-[#FF7A00] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B96A7] transition-colors hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#FF7A00] py-2.5 text-sm text-[#0B132B] transition-colors hover:bg-[#ff8c1a] disabled:opacity-60"
          >
            <span>{submitting ? 'Signing in...' : `Continue as ${meta.label}`}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-[11px] leading-relaxed text-[#8B96A7]">
            {meta.redirectHint}
          </p>
        </form>

        {/* Isolated Demonstration Environment Form */}
        <form
          action="/api/auth/login"
          method="post"
          className="border-t border-white/10 bg-[#0B132B]/50 px-7 py-4"
        >
          <input type="hidden" name="mode" value="demo" />
          <input type="hidden" name="role_hint" value={role} />
          {redirectParam && <input type="hidden" name="redirect" value={redirectParam} />}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-white/20 bg-white/5 py-2 text-xs uppercase tracking-[0.12em] text-[#CBD2DE] transition-colors hover:border-[#FF7A00] hover:bg-white/10 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>Launch Isolated {meta.label} Demo</span>
          </button>
        </form>
      </div>
    </div>
  );
}
