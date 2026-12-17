'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ASSETS,
  INITIAL_COMPLIANCE_ITEMS,
  INITIAL_PORTAL_SITES,
  INITIAL_QUOTES,
  INITIAL_WORK_ORDERS,
  type PortalAsset,
  type PortalComplianceItem,
  type PortalQuote,
  type PortalSite,
  type PortalWorkOrder,
  type WorkOrderPriority,
} from '@/data/tafm-portal-data';

interface NewWorkOrderInput {
  siteId: string;
  title: string;
  description: string;
  trade: string;
  priority: WorkOrderPriority;
  slaTarget: string;
  assetTag?: string;
  accessNotes?: string;
}

interface PortalStoreContextValue {
  orgName: string;
  userName: string;
  sites: PortalSite[];
  workOrders: PortalWorkOrder[];
  complianceItems: PortalComplianceItem[];
  assets: PortalAsset[];
  quotes: PortalQuote[];
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  createWorkOrder: (input: NewWorkOrderInput) => PortalWorkOrder;
  updateQuoteStatus: (quoteId: string, status: 'APPROVED' | 'QUERIED') => void;
  bookComplianceInspection: (complianceId: string) => void;
  resetDemoData: () => void;
}

const PortalStoreContext = createContext<PortalStoreContextValue | null>(null);
const STORAGE_KEY = 'tafm_client_portal_state_v1';

export function PortalStoreProvider({
  children,
  orgName,
  userName,
  isDemo = false,
}: {
  children: React.ReactNode;
  orgName: string;
  userName: string;
  isDemo?: boolean;
}) {
  const [sites, setSites] = useState<PortalSite[]>(isDemo ? INITIAL_PORTAL_SITES : []);
  const [workOrders, setWorkOrders] = useState<PortalWorkOrder[]>(isDemo ? INITIAL_WORK_ORDERS : []);
  const [complianceItems, setComplianceItems] = useState<PortalComplianceItem[]>(
    isDemo ? INITIAL_COMPLIANCE_ITEMS : []
  );
  const [assets, setAssets] = useState<PortalAsset[]>(isDemo ? INITIAL_ASSETS : []);
  const [quotes, setQuotes] = useState<PortalQuote[]>(isDemo ? INITIAL_QUOTES : []);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!isDemo) {
        try {
          const res = await fetch('/api/clients/portfolio', { cache: 'no-store' });
          if (res.ok && !cancelled) {
            const data = await res.json();
            setSites(data.sites ?? []);
            setWorkOrders(data.workOrders ?? []);
            setComplianceItems(data.complianceItems ?? []);
            setAssets(data.assets ?? []);
            setQuotes(data.quotes ?? []);
          }
        } catch {
          // Keep empty production state rather than falling back to demo data
        } finally {
          if (!cancelled) setHydrated(true);
        }
        return;
      }

      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && !cancelled) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.workOrders)) setWorkOrders(parsed.workOrders);
          if (Array.isArray(parsed.quotes)) setQuotes(parsed.quotes);
          if (Array.isArray(parsed.complianceItems)) setComplianceItems(parsed.complianceItems);
          if (Array.isArray(parsed.sites)) setSites(parsed.sites);
        }
      } catch {
        // Ignore corrupt localStorage
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, [isDemo]);

  useEffect(() => {
    if (!hydrated || !isDemo) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ workOrders, quotes, complianceItems, sites })
      );
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, isDemo, workOrders, quotes, complianceItems, sites]);

  const createWorkOrder = (input: NewWorkOrderInput): PortalWorkOrder => {
    const site = sites.find((s) => s.id === input.siteId) || sites[0];
    const nextNum = 4830 + workOrders.length;
    const nowIso = new Date().toISOString();
    const timeShort = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const newWo: PortalWorkOrder = {
      id: `wo-${Date.now()}`,
      number: `TAFM-WO-${nextNum}`,
      siteId: site.id,
      siteName: site.name,
      title: input.title,
      description: input.description,
      trade: input.trade,
      priority: input.priority,
      status: 'DISPATCHED',
      slaTarget: input.slaTarget,
      slaRemaining:
        input.priority === 'P1_EMERGENCY'
          ? '3h 55m remaining'
          : input.priority === 'P2_URGENT'
          ? '23h 50m remaining'
          : '4d 23h remaining',
      assignedEngineer: 'TAFM Regional Duty Engineer',
      assetTag: input.assetTag,
      accessNotes: input.accessNotes,
      createdAt: nowIso,
      updatedAt: nowIso,
      timeline: [
        {
          timestamp: timeShort,
          actor: 'TAFM AI Dispatch',
          note: `Triaged as ${input.priority.replace('_', ' ')} (${input.trade}) and routed to ${site.city} duty desk.`,
        },
        {
          timestamp: timeShort,
          actor: userName,
          note: 'Logged via TAFM Client Portal.',
        },
      ],
    };

    setWorkOrders((prev) => [newWo, ...prev]);

    if (!isDemo) {
      fetch('/api/clients/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId: site.id,
          title: input.title,
          description: input.description,
          trade: input.trade,
          priority: input.priority,
          accessNotes: input.accessNotes,
        }),
      }).catch(() => {});
    }

    return newWo;
  };

  const updateQuoteStatus = (quoteId: string, status: 'APPROVED' | 'QUERIED') => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, status } : q))
    );
    if (!isDemo) {
      fetch(`/api/clients/quotes/${encodeURIComponent(quoteId)}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
  };

  const bookComplianceInspection = (complianceId: string) => {
    setComplianceItems((prev) =>
      prev.map((item) =>
        item.id === complianceId
          ? {
              ...item,
              status: 'COMPLIANT',
              lastCompletedAt: new Date().toISOString().slice(0, 10),
              nextDueAt: '2027-12-17',
              certificateRef: `CERT-TAFM-${Math.floor(1000 + Math.random() * 9000)}`,
            }
          : item
      )
    );
  };

  const resetDemoData = () => {
    setSites(INITIAL_PORTAL_SITES);
    setWorkOrders(INITIAL_WORK_ORDERS);
    setComplianceItems(INITIAL_COMPLIANCE_ITEMS);
    setQuotes(INITIAL_QUOTES);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <PortalStoreContext.Provider
      value={{
        orgName,
        userName,
        sites,
        workOrders,
        complianceItems,
        assets,
        quotes,
        aiDrawerOpen,
        setAiDrawerOpen,
        createWorkOrder,
        updateQuoteStatus,
        bookComplianceInspection,
        resetDemoData,
      }}
    >
      {children}
    </PortalStoreContext.Provider>
  );
}

export function usePortalStore() {
  const ctx = useContext(PortalStoreContext);
  if (!ctx) {
    throw new Error('usePortalStore must be used inside PortalStoreProvider');
  }
  return ctx;
}
