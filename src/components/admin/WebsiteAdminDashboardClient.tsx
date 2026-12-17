'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  Globe,
  Inbox,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { TafmLogo } from '@/components/brand/TafmLogo';

interface WebsiteLead {
  id: string;
  full_name: string;
  company: string;
  email: string;
  phone: string;
  scope: string;
  sites_count: string;
  message: string;
  source: string;
  source_page: string;
  status: 'NEW' | 'REVIEWED' | 'QUALIFIED' | 'ARCHIVED';
  is_read: boolean;
  admin_notes: string;
  created_at: string;
}

interface WebsiteSettings {
  announcement_active: boolean;
  announcement_text: string;
  maintenance_mode: boolean;
  primary_phone: string;
  primary_email: string;
  helpdesk_email: string;
}

export default function WebsiteAdminDashboardPage() {
  const [leads, setLeads] = useState<WebsiteLead[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedLead, setSelectedLead] = useState<WebsiteLead | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'INBOX' | 'WEBSITE'>('INBOX');
  const [bellOpen, setBellOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState<WebsiteSettings>({
    announcement_active: false,
    announcement_text: '',
    maintenance_mode: false,
    primary_phone: '020 4617 0228',
    primary_email: 'enquiries@tafm.co.uk',
    helpdesk_email: 'helpdesk@tafm.co.uk',
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const [leadsRes, siteRes] = await Promise.all([
        fetch('/api/admin/leads', { cache: 'no-store' }),
        fetch('/api/admin/website', { cache: 'no-store' }),
      ]);

      if (leadsRes.status === 401 || leadsRes.status === 403) {
        const body = await leadsRes.json();
        setAuthError(body.error || 'TAFM_ADMIN sign-in required.');
        return;
      }

      if (leadsRes.ok) {
        const data = await leadsRes.json();
        setLeads(data.leads ?? []);
        setUnreadCount(data.unreadCount ?? 0);
      }

      if (siteRes.ok) {
        const sData = await siteRes.json();
        if (sData.settings) setSettings(sData.settings);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleSelectLead = async (lead: WebsiteLead) => {
    setSelectedLead(lead);
    setNotesDraft(lead.admin_notes || '');
    if (!lead.is_read) {
      await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE', id: lead.id, isRead: true }),
      });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, is_read: true } : l)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
  };

  const handleMarkAllRead = async () => {
    const res = await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'MARK_ALL_READ' }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => ({ ...l, is_read: true })));
      setUnreadCount(0);
      setBellOpen(false);
    }
  };

  const handleUpdateLead = async (status: WebsiteLead['status']) => {
    if (!selectedLead) return;
    const res = await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'UPDATE',
        id: selectedLead.id,
        status,
        adminNotes: notesDraft,
      }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === selectedLead.id ? { ...l, status, admin_notes: notesDraft } : l
        )
      );
      setSelectedLead({ ...selectedLead, status, admin_notes: notesDraft });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(false);
    const res = await fetch('/api/admin/website', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchStatus = statusFilter === 'ALL' || l.status === statusFilter;
    const matchSource = sourceFilter === 'ALL' || l.source === sourceFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      l.full_name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.scope.toLowerCase().includes(q);
    return matchStatus && matchSource && matchQuery;
  });

  const unreadLeads = leads.filter((l) => !l.is_read);

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B132B]">
      <div className="h-1 bg-[#FF7A00]" />

      {/* Top Admin Header with Notification Bell */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B132B] px-6 py-3.5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <TafmLogo variant="dark" />
            </Link>
            <span className="rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FF7A00]">
              Website Admin &amp; Lead Inbox
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link href="/admin/users" className="hidden items-center gap-1 text-[#CBD2DE] hover:text-white sm:inline-flex">
              <Users className="h-3.5 w-3.5" />
              <span>Users</span>
            </Link>
            <Link href="/operations" className="hidden items-center gap-1 text-[#CBD2DE] hover:text-white sm:inline-flex">
              <Wrench className="h-3.5 w-3.5" />
              <span>Operations</span>
            </Link>
            <Link href="/" className="hidden items-center gap-1 text-[#CBD2DE] hover:text-white md:inline-flex">
              <Globe className="h-3.5 w-3.5" />
              <span>View Live Site</span>
            </Link>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((v) => !v)}
                aria-label="Lead notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/15 bg-white/5 text-white hover:border-[#FF7A00]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF7A00] px-1 text-[10px] font-medium text-[#0B132B]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-[4px] border border-[#0B132B]/15 bg-white p-4 text-[#0B132B] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#0B132B]/10 pb-2.5">
                    <span className="text-xs font-medium">
                      Unread Leads ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-[11px] text-[#FF7A00] hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-64 divide-y divide-[#0B132B]/10 overflow-y-auto">
                    {unreadLeads.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#465066]">
                        All website leads have been read.
                      </p>
                    ) : (
                      unreadLeads.slice(0, 8).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setTab('INBOX');
                            handleSelectLead(u);
                            setBellOpen(false);
                          }}
                          className="block w-full py-2.5 text-left hover:bg-[#F5F4F0]"
                        >
                          <p className="text-xs text-[#0B132B]">
                            <strong>{u.full_name}</strong> · {u.company}
                          </p>
                          <p className="text-[11px] text-[#465066]">
                            {u.source} · {u.scope}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-white/15 px-3 text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        {authError ? (
          <div className="rounded-[4px] border border-rose-300 bg-rose-50 p-6 text-xs text-rose-900">
            <p className="font-medium">Website Admin Authentication Required</p>
            <p className="mt-1">{authError}</p>
            <Link
              href="/admin/login"
              className="mt-4 inline-block rounded-[2px] bg-[#0B132B] px-4 py-2 text-white"
            >
              Sign In to Website Admin
            </Link>
          </div>
        ) : (
          <>
            {/* Navigation & Refresh */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B132B]/12 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('INBOX')}
                  className={`inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-xs ${
                    tab === 'INBOX'
                      ? 'border-[#0B132B] bg-[#0B132B] text-white'
                      : 'border-[#0B132B]/15 bg-white text-[#465066]'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5 text-[#FF7A00]" />
                  <span>Lead Inbox ({leads.length})</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#FF7A00] px-1.5 py-0.2 text-[10px] text-[#0B132B]">
                      {unreadCount} new
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setTab('WEBSITE')}
                  className={`inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-xs ${
                    tab === 'WEBSITE'
                      ? 'border-[#0B132B] bg-[#0B132B] text-white'
                      : 'border-[#0B132B]/15 bg-white text-[#465066]'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5 text-[#FF7A00]" />
                  <span>Website Management</span>
                </button>
              </div>

              <button
                type="button"
                onClick={loadAdminData}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0B132B]/20 bg-white px-3.5 py-2 text-xs hover:border-[#FF7A00]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Inbox</span>
              </button>
            </div>

            {tab === 'INBOX' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2.5 rounded-[4px] border border-[#0B132B]/12 bg-white p-3.5 text-xs">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#465066]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search name, company, email, scope..."
                      className="h-8 w-full rounded-[2px] border border-[#0B132B]/15 bg-[#F5F4F0] pl-8 pr-3"
                    />
                  </div>
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    aria-label="Filter by source"
                    className="h-8 rounded-[2px] border border-[#0B132B]/15 bg-[#F5F4F0] px-2.5"
                  >
                    <option value="ALL">All Sources</option>
                    <option value="CONTACT_FORM">Contact Form</option>
                    <option value="LOG_A_JOB">Log a Job</option>
                    <option value="FM_TOOL_REPORT">FM Tool Reports</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="h-8 rounded-[2px] border border-[#0B132B]/15 bg-[#F5F4F0] px-2.5"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="REVIEWED">Reviewed</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Lead List */}
                  <div className="divide-y divide-[#0B132B]/10 overflow-hidden rounded-[4px] border border-[#0B132B]/12 bg-white lg:col-span-7">
                    {filteredLeads.length === 0 ? (
                      <div className="p-10 text-center text-xs text-[#465066]">
                        No captured leads yet. Submissions from `/contact`, `/log-a-job`, and `/tools/*`
                        appear here automatically — even without Resend email configured.
                      </div>
                    ) : (
                      filteredLeads.map((lead) => {
                        const isSelected = selectedLead?.id === lead.id;
                        return (
                          <button
                            key={lead.id}
                            type="button"
                            onClick={() => handleSelectLead(lead)}
                            className={`flex w-full items-start justify-between gap-3 p-4 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#FF7A00]/10'
                                : !lead.is_read
                                ? 'bg-[#0B132B]/[0.03] hover:bg-[#F5F4F0]'
                                : 'hover:bg-[#F5F4F0]/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.12em]">
                                {!lead.is_read && (
                                  <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />
                                )}
                                <span className="rounded-[2px] bg-[#F5F4F0] px-1.5 py-0.5 text-[#0B132B]">
                                  {lead.source.replace(/_/g, ' ')}
                                </span>
                                <span className="text-[#465066]">{lead.status}</span>
                              </div>
                              <p className="mt-1 truncate text-sm text-[#0B132B]">
                                {lead.full_name} — <span className="text-[#465066]">{lead.company}</span>
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#465066]">
                                {lead.scope} · {lead.sites_count}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[#8B96A7]">
                              {String(lead.created_at).slice(0, 10)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Lead Detail Inspector */}
                  <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-5">
                    {selectedLead ? (
                      <div className="space-y-4 text-xs">
                        <div className="border-b border-[#0B132B]/10 pb-3">
                          <span className="font-mono text-[11px] text-[#FF7A00]">
                            {selectedLead.source} · {selectedLead.source_page || '/contact'}
                          </span>
                          <h2 className="mt-1 text-lg text-[#0B132B]">{selectedLead.full_name}</h2>
                          <p className="text-[#465066]">{selectedLead.company}</p>
                        </div>

                        <div className="space-y-1.5">
                          <p className="flex items-center gap-2 text-[#0B132B]">
                            <Mail className="h-3.5 w-3.5 text-[#FF7A00]" />
                            <span>{selectedLead.email}</span>
                          </p>
                          {selectedLead.phone && (
                            <p className="flex items-center gap-2 text-[#0B132B]">
                              <Phone className="h-3.5 w-3.5 text-[#FF7A00]" />
                              <span>{selectedLead.phone}</span>
                            </p>
                          )}
                        </div>

                        <div className="rounded-[4px] border border-[#0B132B]/10 bg-[#F5F4F0] p-3.5">
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#465066]">
                            Enquiry / Tool Payload ({selectedLead.scope})
                          </p>
                          <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[#0B132B]">
                            {selectedLead.message}
                          </p>
                        </div>

                        <div>
                          <label className="mb-1 block text-[#465066]">Admin Triage Notes</label>
                          <textarea
                            rows={3}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                            placeholder="Record follow-up call, CRM ref, or quote status..."
                            className="w-full rounded-[2px] border border-[#0B132B]/20 p-2.5"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateLead('REVIEWED')}
                            className="rounded-[2px] border border-[#0B132B]/20 py-2 text-[#0B132B] hover:border-[#FF7A00]"
                          >
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateLead('QUALIFIED')}
                            className="rounded-[2px] bg-[#FF7A00] py-2 text-[#0B132B] hover:bg-[#ff8c1a]"
                          >
                            Qualify Lead
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateLead('ARCHIVED')}
                            className="rounded-[2px] border border-[#0B132B]/20 py-2 text-[#465066] hover:bg-[#F5F4F0]"
                          >
                            Archive
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="py-12 text-center text-xs text-[#465066]">
                        Select a lead from the inbox to inspect details, record notes, and update status.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'WEBSITE' && (
              <form
                onSubmit={handleSaveSettings}
                className="space-y-6 rounded-[4px] border border-[#0B132B]/12 bg-white p-6 text-xs"
              >
                <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
                  <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
                  <h2 className="text-base text-[#0B132B]">Website Configuration &amp; Controls</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[#465066]">Primary Telephone</label>
                    <input
                      type="text"
                      value={settings.primary_phone}
                      onChange={(e) => setSettings({ ...settings, primary_phone: e.target.value })}
                      className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[#465066]">Enquiries Email</label>
                    <input
                      type="email"
                      value={settings.primary_email}
                      onChange={(e) => setSettings({ ...settings, primary_email: e.target.value })}
                      className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[#465066]">Helpdesk Email</label>
                    <input
                      type="email"
                      value={settings.helpdesk_email}
                      onChange={(e) => setSettings({ ...settings, helpdesk_email: e.target.value })}
                      className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#0B132B]/10 pt-4">
                  <label className="flex items-center gap-2 text-[#0B132B]">
                    <input
                      type="checkbox"
                      checked={settings.announcement_active}
                      onChange={(e) =>
                        setSettings({ ...settings, announcement_active: e.target.checked })
                      }
                    />
                    <span>Enable Website Announcement Banner</span>
                  </label>
                  <input
                    type="text"
                    value={settings.announcement_text}
                    onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                    placeholder="e.g. 24/7 Winter Emergency Engineering Cover Active Nationwide"
                    className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-[#0B132B]/10 pt-4">
                  <span className="text-emerald-700">
                    {settingsSaved ? 'Website settings saved to Supabase ✓' : ''}
                  </span>
                  <button
                    type="submit"
                    className="rounded-[2px] bg-[#FF7A00] px-5 py-2 text-[#0B132B] hover:bg-[#ff8c1a]"
                  >
                    Save Website Settings
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}
