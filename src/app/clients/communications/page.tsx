'use client';

import React, { useEffect, useState } from 'react';
import { MessageSquare, Search, Send } from 'lucide-react';

interface CommItem {
  id: string;
  category: string;
  subject: string;
  body: string;
  sender_name: string;
  reference_code?: string;
  created_at: string;
}

const CATEGORIES = [
  'ALL',
  'WORK_ORDER',
  'SUPPLIER',
  'SERVICE_UPDATE',
  'APPROVAL_REQUEST',
  'COMPLIANCE_NOTICE',
  'DOCUMENT',
  'ANNOUNCEMENT',
] as const;

export default function ClientCommunicationsPage() {
  const [items, setItems] = useState<CommItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const loadComms = async () => {
    const res = await fetch('/api/clients/communications', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setItems(data.communications ?? []);
    }
  };

  useEffect(() => {
    loadComms();
  }, []);

  const filtered = items.filter((item) => {
    const matchesCat = category === 'ALL' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.subject.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q) ||
      item.sender_name.toLowerCase().includes(q) ||
      (item.reference_code ?? '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/clients/communications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'SERVICE_UPDATE',
          subject: subject.trim(),
          body: body.trim(),
        }),
      });
      if (res.ok) {
        setItems((prev) => [
          {
            id: `local-${Date.now()}`,
            category: 'SERVICE_UPDATE',
            subject: subject.trim(),
            body: body.trim(),
            sender_name: 'You',
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setSubject('');
        setBody('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0B132B]/12 pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
            Centralised Service Correspondence
          </p>
          <h1 className="mt-1 text-2xl font-extralight text-[#0B132B] sm:text-3xl">
            Client Communications &amp; Notices
          </h1>
          <p className="mt-1 text-xs text-[#465066]">
            Searchable record of work order updates, supplier correspondence, approvals,
            compliance notices, and TAFM announcements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#465066]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject, ref, sender..."
              className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white pl-8 pr-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter communications category"
            className="h-9 rounded-[2px] border border-[#0B132B]/20 bg-white px-3 text-xs text-[#0B132B] focus:border-[#FF7A00] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? 'All Categories' : cat.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="divide-y divide-[#0B132B]/10 overflow-hidden rounded-[4px] border border-[#0B132B]/12 bg-white lg:col-span-8">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#465066]">
              No communications match your search criteria.
            </p>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[2px] bg-[#F5F4F0] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#0B132B]">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    {item.reference_code && (
                      <span className="font-mono text-[#FF7A00]">{item.reference_code}</span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-[#8B96A7]">
                    {String(item.created_at).slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
                <h2 className="mt-2 text-base text-[#0B132B]">{item.subject}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#465066]">{item.body}</p>
                <p className="mt-2 text-[11px] text-[#8B96A7]">From: {item.sender_name}</p>
              </div>
            ))
          )}
        </div>

        {/* Post Service Note */}
        <div className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-[#0B132B]/10 pb-3">
            <MessageSquare className="h-4 w-4 text-[#FF7A00]" />
            <h2 className="text-base text-[#0B132B]">Message TAFM Account Desk</h2>
          </div>
          <form onSubmit={handleSend} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-[#465066]">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Out-of-hours access confirmation"
                className="h-9 w-full rounded-[2px] border border-[#0B132B]/20 px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-[#465066]">Message</label>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Provide details for your TAFM account team..."
                className="w-full rounded-[2px] border border-[#0B132B]/20 p-3"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#0B132B] py-2.5 text-white hover:bg-[#1C2541] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5 text-[#FF7A00]" />
              <span>{sending ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
