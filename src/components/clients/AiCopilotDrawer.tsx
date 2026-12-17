'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Sparkles, Send, ArrowRight, Bot, CheckCircle2, AlertTriangle } from 'lucide-react';
import { usePortalStore } from '@/components/clients/PortalStoreProvider';

interface Citation {
  type: string;
  ref: string;
  label: string;
  href: string;
}

interface SuggestedAction {
  actionType: string;
  title: string;
  description: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  providerStatus?: 'LIVE_MODEL' | 'UNAVAILABLE';
  modelVersion?: string;
  citations?: Citation[];
  suggestedActions?: SuggestedAction[];
}

function getContextualPrompts(pathname: string): string[] {
  if (pathname.includes('/compliance')) {
    return [
      'What compliance certificates expire in the next 30 days?',
      'Which sites have overdue statutory compliance?',
      'Summarise our compliance exposure',
    ];
  }
  if (pathname.includes('/assets')) {
    return [
      'Which assets have experienced repeated failures?',
      'Which equipment is approaching replacement?',
      'Show predictive maintenance signals',
    ];
  }
  if (pathname.includes('/commercial') || pathname.includes('/quotes')) {
    return [
      'Which buildings have the highest reactive expenditure?',
      'Summarise pending quotes awaiting approval',
      'What should our facilities team prioritise this week?',
    ];
  }
  return [
    'Show me all outstanding P1 and P2 jobs',
    'What compliance certificates expire in the next 30 days?',
    'Which assets have experienced repeated failures?',
    'What should our facilities team prioritise this week?',
  ];
}

export function AiCopilotDrawer() {
  const pathname = usePathname();
  const { orgName, aiDrawerOpen, setAiDrawerOpen } = usePortalStore();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello — I am the TAFM AI Estate Copilot for ${orgName}. All answers are grounded strictly in your organisation's authorised records with traceable citations.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmedActions, setConfirmedActions] = useState<Record<string, string>>({});
  const endRef = useRef<HTMLDivElement>(null);

  const quickPrompts = getContextualPrompts(pathname || '/clients');

  useEffect(() => {
    if (aiDrawerOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, aiDrawerOpen]);

  if (!aiDrawerOpen) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/clients/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, currentRoute: pathname }),
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || data.error || 'Unable to retrieve portfolio analysis.',
          providerStatus: data.providerStatus,
          modelVersion: data.modelVersion,
          citations: data.citations,
          suggestedActions: data.suggestedActions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Connection error while reaching TAFM AI.',
          providerStatus: 'UNAVAILABLE',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAction = async (msgId: string, action: SuggestedAction) => {
    const res = await fetch('/api/clients/ai-actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actionType: action.actionType,
        title: action.title,
        payload: { sourceRoute: pathname },
        confirm: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setConfirmedActions((prev) => ({
        ...prev,
        [`${msgId}:${action.actionType}`]: data.message || 'Confirmed',
      }));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TAFM AI Estate Copilot"
      className="fixed inset-0 z-50 flex justify-end bg-[#070D1F]/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAiDrawerOpen(false);
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#0B132B] text-[#F4F5F7] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#070D1F] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#FF7A00]/40 bg-[#FF7A00]/15 text-[#FF7A00]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
                Permission-Aware Estate Intelligence
              </p>
              <h2 className="text-base text-white">TAFM AI Estate Copilot</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAiDrawerOpen(false)}
            aria-label="Close AI Copilot"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/15 text-[#CBD2DE] hover:border-[#FF7A00] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-[4px] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'border border-[#FF7A00]/40 bg-[#FF7A00]/15 text-white'
                    : 'border border-white/10 bg-[#1C2541] text-[#CBD2DE]'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5 text-[#FF7A00]">
                      <Bot className="h-3 w-3" />
                      <span>TAFM Intelligence</span>
                    </span>
                    {msg.providerStatus === 'UNAVAILABLE' ? (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <AlertTriangle className="h-3 w-3" /> AI Unavailable (Data Summary)
                      </span>
                    ) : msg.modelVersion ? (
                      <span className="text-[#8B96A7]">{msg.modelVersion}</span>
                    ) : null}
                  </div>
                )}
                {msg.text}
              </div>

              {/* Traceable Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {msg.citations.map((cit, idx) => (
                    <Link
                      key={`${cit.ref}-${idx}`}
                      href={cit.href}
                      onClick={() => setAiDrawerOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#F4F5F7] hover:border-[#FF7A00] hover:text-[#FF7A00]"
                    >
                      <span className="font-mono text-[#FF7A00]">{cit.ref}</span>
                      <span>{cit.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Controlled AI Draft Actions (Require Human Confirmation) */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-2 w-full max-w-[92%] space-y-2">
                  {msg.suggestedActions.map((act) => {
                    const key = `${msg.id}:${act.actionType}`;
                    const confirmedMsg = confirmedActions[key];
                    return (
                      <div
                        key={act.actionType}
                        className="rounded-[4px] border border-[#FF7A00]/30 bg-[#070D1F] p-3 text-xs"
                      >
                        <p className="text-white">{act.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#8B96A7]">{act.description}</p>
                        {confirmedMsg ? (
                          <p className="mt-2 inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{confirmedMsg}</span>
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleConfirmAction(msg.id, act)}
                            className="mt-2 rounded-[2px] bg-[#FF7A00] px-3 py-1 text-[11px] text-[#0B132B] hover:bg-[#ff8c1a]"
                          >
                            Confirm &amp; Execute Draft
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-white/10 bg-[#1C2541] px-4 py-2.5 text-xs text-[#8B96A7]">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#FF7A00]" />
              <span>Retrieving authorised records...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Contextual Quick Prompts */}
        <div className="border-t border-white/10 bg-[#070D1F]/70 px-6 py-3">
          <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-[#8B96A7]">
            Contextual Suggestions
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-[2px] border border-white/10 bg-[#1C2541] px-2.5 py-1 text-[11px] text-[#CBD2DE] transition-colors hover:border-[#FF7A00] hover:text-white"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-[#070D1F] px-6 py-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about sites, SLAs, compliance, predictions..."
            className="flex-1 rounded-[2px] border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8B96A7]/60 focus:border-[#FF7A00] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] bg-[#FF7A00] text-[#0B132B] transition-colors hover:bg-[#ff8c1a] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
