'use client';

import React, { useMemo } from 'react';
import type { RegionalNode } from '@/data/tafm-data';

// Real (lon, lat) coastline polygons for Great Britain & Ireland
const GB_POLYGON: [number, number][] = [
  [-5.7, 50.1], // Land's End
  [-5.2, 50.0], // Lizard
  [-4.1, 50.3], // Plymouth
  [-3.5, 50.5], // Torbay
  [-2.5, 50.6], // Weymouth
  [-1.3, 50.7], // Isle of Wight
  [-0.8, 50.8], // Chichester
  [0.3, 50.8],  // Eastbourne
  [1.4, 51.1],  // Dover
  [1.4, 51.4],  // Margate
  [0.7, 51.5],  // Thames Estuary
  [1.2, 51.8],  // Clacton
  [1.75, 52.5], // Lowestoft
  [1.3, 52.95], // Cromer
  [0.4, 52.85], // The Wash
  [0.1, 53.1],  // Skegness
  [0.1, 53.55], // Grimsby / Humber
  [-0.1, 54.1], // Bridlington
  [-0.6, 54.5], // Whitby
  [-1.2, 54.7], // Hartlepool
  [-1.4, 55.0], // Tynemouth
  [-1.6, 55.6], // Bamburgh
  [-2.0, 55.8], // Berwick
  [-2.6, 56.0], // Dunbar
  [-3.2, 56.0], // Edinburgh / Forth
  [-2.6, 56.25],// Fife Ness
  [-2.8, 56.5], // Dundee
  [-2.1, 57.15],// Aberdeen
  [-1.8, 57.65],// Fraserburgh
  [-3.1, 57.7], // Lossiemouth / Moray Firth
  [-4.2, 57.5], // Inverness
  [-3.5, 58.1], // Helmsdale
  [-3.05, 58.65],// John o' Groats
  [-4.2, 58.55],// Tongue
  [-5.0, 58.6], // Cape Wrath
  [-5.4, 57.9], // Ullapool
  [-5.8, 57.3], // Skye / Lochalsh
  [-6.1, 56.7], // Ardnamurchan
  [-5.5, 56.4], // Oban
  [-5.7, 55.4], // Kintyre
  [-4.8, 55.8], // Clyde
  [-5.1, 54.8], // Stranraer
  [-4.4, 54.7], // Wigtown
  [-3.5, 54.9], // Solway
  [-3.6, 54.5], // Whitehaven
  [-3.2, 54.1], // Barrow
  [-3.0, 53.4], // Liverpool
  [-3.4, 53.3], // North Wales
  [-4.6, 53.3], // Anglesey
  [-4.7, 52.8], // Lleyn
  [-4.1, 52.5], // Aberystwyth
  [-5.2, 51.85],// St Davids
  [-4.4, 51.7], // Carmarthen
  [-3.9, 51.55],// Swansea
  [-3.15, 51.45],// Cardiff
  [-2.7, 51.6], // Severn
  [-3.0, 51.3], // Weston
  [-4.2, 51.2], // Ilfracombe
  [-4.6, 50.8], // Bude
  [-5.4, 50.2], // St Ives
];

const IRELAND_POLYGON: [number, number][] = [
  [-6.1, 55.2], // Antrim
  [-5.5, 54.6], // Ards
  [-5.9, 54.1], // Carlingford
  [-6.1, 53.35],// Dublin
  [-6.0, 52.9], // Wicklow
  [-6.3, 52.2], // Wexford
  [-7.5, 52.0], // Waterford
  [-8.5, 51.7], // Cork
  [-9.8, 51.5], // Kerry South
  [-10.4, 52.1],// Dingle
  [-9.9, 52.6], // Shannon
  [-9.3, 53.2], // Galway
  [-10.1, 53.9],// Mayo
  [-8.6, 54.3], // Sligo
  [-8.4, 54.9], // Donegal
  [-7.3, 55.3], // Inishowen
];

function project(lon: number, lat: number): [number, number] {
  const x = ((lon + 10.6) / 12.8) * 320;
  const y = ((59.0 - lat) / 9.2) * 400;
  return [x, y];
}

function pointInPolygon(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

interface UkDottedMapProps {
  nodes: RegionalNode[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function UkDottedMap({ nodes, activeId, onSelect }: UkDottedMapProps) {
  const { dots, gbPath, iePath } = useMemo(() => {
    const gbProj = GB_POLYGON.map(([lon, lat]) => project(lon, lat));
    const ieProj = IRELAND_POLYGON.map(([lon, lat]) => project(lon, lat));

    const toPath = (pts: [number, number][]) =>
      pts
        .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(' ') + ' Z';

    const generatedDots: { x: number; y: number }[] = [];
    const step = 7;
    for (let y = 12; y <= 392; y += step) {
      for (let x = 10; x <= 312; x += step) {
        if (pointInPolygon(x, y, gbProj) || pointInPolygon(x, y, ieProj)) {
          generatedDots.push({ x, y });
        }
      }
    }

    return {
      dots: generatedDots,
      gbPath: toPath(gbProj),
      iePath: toPath(ieProj),
    };
  }, []);

  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[0];

  return (
    <svg
      viewBox="0 0 320 400"
      className="h-auto w-full"
      role="img"
      aria-label="Interactive dotted map of TAFM UK regional operations"
    >
      {/* Subtle coastline outline */}
      <path
        d={gbPath}
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(139,150,167,0.16)"
        strokeWidth="1"
      />
      <path
        d={iePath}
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(139,150,167,0.12)"
        strokeWidth="1"
      />

      {/* Dotted matrix silhouette */}
      {dots.map((d, i) => {
        const dist = Math.hypot(d.x - activeNode.x, d.y - activeNode.y);
        const nearActive = dist < 34;
        return (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={nearActive ? 1.85 : 1.5}
            fill={nearActive ? '#FF7A00' : '#8B96A7'}
            fillOpacity={nearActive ? 0.65 : 0.34}
          />
        );
      })}

      {/* Hairline connections from Midlands hub */}
      {nodes.map((node) => (
        <line
          key={`line-${node.id}`}
          x1={activeNode.x}
          y1={activeNode.y}
          x2={node.x}
          y2={node.y}
          stroke={node.id === activeId ? 'rgba(255,122,0,0.5)' : 'rgba(255,122,0,0.14)'}
          strokeWidth={node.id === activeId ? 1.2 : 0.8}
        />
      ))}

      {/* Interactive Regional Nodes */}
      {nodes.map((node) => {
        const isActive = node.id === activeId;
        return (
          <g
            key={node.id}
            className="cursor-pointer"
            onClick={() => onSelect(node.id)}
            onMouseEnter={() => onSelect(node.id)}
          >
            {isActive && (
              <circle
                cx={node.x}
                cy={node.y}
                r={14}
                fill="rgba(255,122,0,0.22)"
                className="tafm-pulse-ring"
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
            )}
            <circle
              cx={node.x}
              cy={node.y}
              r={isActive ? 5.5 : 3.5}
              fill={isActive ? '#FF7A00' : '#F4F5F7'}
              stroke="#0B132B"
              strokeWidth="1.5"
            />
          </g>
        );
      })}
    </svg>
  );
}
