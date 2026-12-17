'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import type { PortalSite } from '@/data/tafm-portal-data';

// Simple equirectangular projection over UK bounding box (lat 49.8..58.8, lon -6.5..2.0)
function projectUk(lat: number, lon: number): { x: number; y: number } {
  const minLat = 49.8;
  const maxLat = 58.6;
  const minLon = -6.2;
  const maxLon = 1.9;
  const x = ((lon - minLon) / (maxLon - minLon)) * 100;
  const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;
  return {
    x: Math.max(8, Math.min(92, x)),
    y: Math.max(8, Math.min(92, y)),
  };
}

export function PortfolioUkMap({ sites }: { sites: PortalSite[] }) {
  const [activeSiteId, setActiveSiteId] = useState<string>(sites[0]?.id ?? '');
  const activeSite = sites.find((s) => s.id === activeSiteId) ?? sites[0];

  return (
    <div className="grid gap-6 rounded-[4px] border border-[#0B132B]/12 bg-[#0B132B] p-6 text-white lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF7A00]">
              National Estate Footprint
            </p>
            <h2 className="mt-1 text-lg font-extralight text-white">
              UK Geographical Portfolio Map
            </h2>
          </div>
          <span className="text-xs text-[#8B96A7]">{sites.length} Active Properties</span>
        </div>

        <div className="relative h-[320px] w-full overflow-hidden rounded-[4px] border border-white/10 bg-[#070D1F]">
          {/* Subtle architectural grid */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-20"
            aria-hidden="true"
          >
            {[20, 40, 60, 80].map((pos) => (
              <React.Fragment key={pos}>
                <line x1={pos} y1="0" x2={pos} y2="100" stroke="#8B96A7" strokeWidth="0.2" />
                <line x1="0" y1={pos} x2="100" y2={pos} stroke="#8B96A7" strokeWidth="0.2" />
              </React.Fragment>
            ))}
            {/* Simplified UK mainland silhouette guide */}
            <path
              d="M42,10 L56,12 L60,22 L52,30 L64,42 L74,58 L82,70 L76,82 L58,86 L34,90 L24,84 L38,72 L36,55 L42,40 L34,24 Z"
              fill="#1C2541"
              stroke="#8B96A7"
              strokeWidth="0.4"
            />
          </svg>

          {/* Site pins */}
          {sites.map((site) => {
            const { x, y } = projectUk(site.latitude, site.longitude);
            const isSelected = site.id === activeSite?.id;
            const pinColor =
              site.status === 'Critical Alert'
                ? 'bg-rose-500 ring-rose-500/40'
                : site.status === 'Attention Required'
                ? 'bg-amber-400 ring-amber-400/40'
                : 'bg-emerald-400 ring-emerald-400/40';

            return (
              <button
                key={site.id}
                type="button"
                onClick={() => setActiveSiteId(site.id)}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none`}
                aria-label={`Select ${site.name}`}
              >
                <span
                  className={`block h-3.5 w-3.5 rounded-full ring-4 transition-transform ${pinColor} ${
                    isSelected ? 'scale-125 ring-[#FF7A00]' : 'group-hover:scale-110'
                  }`}
                />
                <span
                  className={`mt-1.5 block whitespace-nowrap rounded-[2px] px-1.5 py-0.5 text-[10px] transition-colors ${
                    isSelected
                      ? 'bg-[#FF7A00] text-[#0B132B]'
                      : 'bg-[#0B132B]/90 text-[#CBD2DE]'
                  }`}
                >
                  {site.city}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Site Inspector */}
      <div className="flex flex-col justify-between rounded-[4px] border border-white/10 bg-[#1C2541] p-5 lg:col-span-5">
        {activeSite ? (
          <>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#FF7A00]">{activeSite.siteCode}</span>
                <span
                  className={`rounded-[2px] px-2 py-0.5 text-[10px] uppercase ${
                    activeSite.status === 'Critical Alert'
                      ? 'bg-rose-500/20 text-rose-200'
                      : activeSite.status === 'Attention Required'
                      ? 'bg-amber-400/20 text-amber-200'
                      : 'bg-emerald-500/20 text-emerald-200'
                  }`}
                >
                  {activeSite.status}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-extralight text-white">{activeSite.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#CBD2DE]">
                <MapPin className="h-3.5 w-3.5 text-[#FF7A00]" />
                <span>
                  {activeSite.address}, {activeSite.postcode}
                </span>
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <dt className="text-[#8B96A7]">Building Type</dt>
                  <dd className="mt-0.5 text-white">{activeSite.buildingCategory}</dd>
                </div>
                <div>
                  <dt className="text-[#8B96A7]">Floor Area</dt>
                  <dd className="mt-0.5 text-white">
                    {activeSite.giaSqFt.toLocaleString('en-GB')} sq ft
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8B96A7]">Occupancy</dt>
                  <dd className="mt-0.5 text-white">{activeSite.occupancyCount} persons</dd>
                </div>
                <div>
                  <dt className="text-[#8B96A7]">Contract</dt>
                  <dd className="mt-0.5 font-mono text-[#CBD2DE]">{activeSite.contractRef}</dd>
                </div>
              </dl>
            </div>

            <Link
              href={`/clients/sites/${activeSite.id}`}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#FF7A00] px-4 py-2.5 text-xs text-[#0B132B] transition-colors hover:bg-[#ff8c1a]"
            >
              <span>Open Site 360° Intelligence</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        ) : null}
      </div>
    </div>
  );
}
