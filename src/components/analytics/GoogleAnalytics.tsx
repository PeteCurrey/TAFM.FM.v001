'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const CONSENT_STORAGE_KEY = 'tafm_analytics_consent';
const INTERNAL_STORAGE_KEY = 'tafm_internal_traffic';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function isInternalOrDevEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.vercel.app')
  ) {
    return true;
  }
  try {
    return window.localStorage.getItem(INTERNAL_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  const enriched = {
    ...(params || {}),
    traffic_type: isInternalOrDevEnvironment() ? 'internal' : 'external',
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, enriched);
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: eventName,
      ...enriched,
    });
  }
}

export function GoogleAnalytics() {
  const [consentState, setConsentState] = useState<'unknown' | 'granted' | 'denied'>('unknown');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Allow internal QA/team browsers to flag themselves via ?internal_traffic=1
    const params = new URLSearchParams(window.location.search);
    if (params.get('internal_traffic') === '1') {
      try {
        window.localStorage.setItem(INTERNAL_STORAGE_KEY, 'true');
      } catch {}
    } else if (params.get('internal_traffic') === '0') {
      try {
        window.localStorage.removeItem(INTERNAL_STORAGE_KEY);
      } catch {}
    }

    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === 'granted' || saved === 'denied') {
        setConsentState(saved);
        if (typeof window.gtag === 'function') {
          window.gtag('consent', 'update', {
            analytics_storage: saved,
          });
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (href.startsWith('tel:')) {
        trackGaEvent('phone_click', {
          link_url: href,
          link_text: anchor.textContent?.trim() || 'phone',
        });
      } else if (href.startsWith('mailto:')) {
        trackGaEvent('email_click', {
          link_url: href,
          link_text: anchor.textContent?.trim() || 'email',
        });
      } else if (href.includes('/client-portal')) {
        trackGaEvent('client_portal_interaction', {
          link_url: href,
          link_text: anchor.textContent?.trim() || 'client-portal',
        });
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleConsent = (choice: 'granted' | 'denied') => {
    setConsentState(choice);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: choice,
      });
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'consent_update',
        analytics_storage: choice,
      });
    }
  };

  return (
    <>
      {GA_ID ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="tafm-ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', {
                anonymize_ip: true,
                traffic_type: ${isInternalOrDevEnvironment() ? "'internal'" : "'external'"}
              });
            `}
          </Script>
        </>
      ) : null}

      {consentState === 'unknown' ? (
        <div
          role="dialog"
          aria-label="Analytics cookie preferences"
          className="fixed bottom-4 right-4 z-[90] max-w-sm rounded-[4px] border border-white/15 bg-[#070D1F]/95 p-4 text-xs text-[#CBD2DE] shadow-xl backdrop-blur"
        >
          <p className="leading-relaxed">
            TAFM uses privacy-focused analytics cookies to measure site performance
            and enquiry journeys.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent('granted')}
              className="rounded-[2px] bg-[#FF7A00] px-3 py-1.5 text-[#0B132B] transition hover:bg-[#ff8f26]"
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => handleConsent('denied')}
              className="rounded-[2px] border border-white/20 px-3 py-1.5 text-white transition hover:border-white/50"
            >
              Decline
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
