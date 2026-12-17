'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Settings2, Users, ArrowRight } from 'lucide-react';

export default function ClientSettingsPage() {
  const [canEdit, setCanEdit] = useState(false);
  const [period, setPeriod] = useState<'30D' | '90D' | 'YTD'>('30D');
  const [p1Alerts, setP1Alerts] = useState(true);
  const [complianceReminders, setComplianceReminders] = useState(true);
  const [quoteApprovals, setQuoteApprovals] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [recipientsText, setRecipientsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/clients/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setCanEdit(Boolean(data.canEdit));
        const s = data.settings;
        if (s?.dashboard_preferences?.period) setPeriod(s.dashboard_preferences.period);
        if (s?.notification_settings) {
          setP1Alerts(Boolean(s.notification_settings.p1Alerts));
          setComplianceReminders(Boolean(s.notification_settings.complianceReminders));
          setQuoteApprovals(Boolean(s.notification_settings.quoteApprovals));
          setWeeklyDigest(Boolean(s.notification_settings.weeklyDigest));
        }
        if (Array.isArray(s?.reporting_recipients)) {
          setRecipientsText(s.reporting_recipients.join(', '));
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const recipients = recipientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/clients/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dashboardPreferences: {
            period,
            visibleKpis: [
              'health',
              'properties',
              'openJobs',
              'critical',
              'sla',
              'compliance',
              'ppm',
              'approvals',
              'spend',
              'renewals',
            ],
          },
          notificationSettings: {
            p1Alerts,
            complianceReminders,
            quoteApprovals,
            weeklyDigest,
          },
          reportingRecipients: recipients,
        }),
      });
      if (res.ok) {
        setSavedMsg('Organisation portal configuration saved.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0B132B]/12 pb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Client Administration
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Portal Configuration &amp; Governance
          </h1>
          <p className="mt-1 text-xs text-[#465066]">
            Configure dashboard defaults, notification alerts, reporting recipients, and user access.
          </p>
        </div>

        <Link
          href="/admin/users"
          className="inline-flex items-center gap-2 rounded-[2px] border border-[#0B132B]/20 bg-white px-4 py-2 text-xs text-[#0B132B] hover:border-[#FF7A00]"
        >
          <Users className="h-3.5 w-3.5 text-[#FF7A00]" />
          <span>Manage Users &amp; Site Visibility</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs"
      >
        <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
          <Settings2 className="h-4 w-4 text-[#FF7A00]" />
          <h2 className="text-base text-[#0B132B]">Dashboard &amp; Reporting Preferences</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[#465066]">Default Reporting Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as '30D' | '90D' | 'YTD')}
              disabled={!canEdit}
              className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 bg-[#F5F4F0] px-3"
            >
              <option value="30D">Rolling 30 Days</option>
              <option value="90D">Current Quarter (90 Days)</option>
              <option value="YTD">Year to Date (YTD)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[#465066]">
              Executive Reporting Recipients (comma-separated emails)
            </label>
            <input
              type="text"
              value={recipientsText}
              onChange={(e) => setRecipientsText(e.target.value)}
              disabled={!canEdit}
              placeholder="director@company.co.uk, finance@company.co.uk"
              className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
            />
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#0B132B]/10 pt-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
            Notification Settings
          </p>
          {[
            { label: 'P1 Emergency Incident Escalations', val: p1Alerts, set: setP1Alerts },
            { label: '30-Day Statutory Compliance Reminders', val: complianceReminders, set: setComplianceReminders },
            { label: 'Remedial Quote Approval Alerts', val: quoteApprovals, set: setQuoteApprovals },
            { label: 'Weekly Executive Estate Digest', val: weeklyDigest, set: setWeeklyDigest },
          ].map((item) => (
            <label key={item.label} className="flex items-center gap-2.5 text-[#0B132B]">
              <input
                type="checkbox"
                checked={item.val}
                disabled={!canEdit}
                onChange={(e) => item.set(e.target.checked)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#0B132B]/10 pt-4">
          {savedMsg ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </span>
          ) : (
            <span className="text-[#8B96A7]">
              {canEdit
                ? 'Changes apply to your organisation.'
                : 'Read-only: Client Admin role required to modify settings.'}
            </span>
          )}

          {canEdit && (
            <button
              type="submit"
              disabled={saving}
              className="rounded-[2px] bg-[#FF7A00] px-5 py-2 text-[#0B132B] hover:bg-[#ff8c1a] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
