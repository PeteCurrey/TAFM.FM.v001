import React from 'react';

interface TafmLogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
  className?: string;
}

export function TafmLogo({
  variant = 'dark',
  showSubtitle = true,
  className = '',
}: TafmLogoProps) {
  const fg = variant === 'dark' ? '#FFFFFF' : '#0B132B';
  const sub = variant === 'dark' ? '#CBD2DE' : '#465066';

  return (
    <span className={`inline-flex flex-col select-none ${className}`}>
      <svg
        viewBox="0 0 212 38"
        className="h-7 w-auto sm:h-8"
        fill="none"
        aria-hidden="true"
      >
        {/* T — wide geometric */}
        <path
          d="M2 5H40V9.5H23.5V33H18.5V9.5H2V5Z"
          fill={fg}
        />
        {/* A — wide geometric legs with signature orange chevron crossbar */}
        <path
          d="M44 33L61.5 5H67.5L85 33H79L64.5 9.8L50 33H44Z"
          fill={fg}
        />
        <path
          d="M55 24.5L64.5 16.5L74 24.5H68.8L64.5 20.8L60.2 24.5H55Z"
          fill="#FF7A00"
        />
        {/* F — wide geometric */}
        <path
          d="M95 5H129V9.5H100V17H124V21.5H100V33H95V5Z"
          fill={fg}
        />
        {/* M — wide geometric with raised centre vertex */}
        <path
          d="M140 33V5H146.5L166 23.5L185.5 5H192V33H187V11.5L167.8 29.5H164.2L145 11.5V33H140Z"
          fill={fg}
        />
      </svg>
      {showSubtitle && (
        <span
          className="mt-1.5 block text-[7.5px] sm:text-[8px] uppercase tracking-[0.25em] leading-none"
          style={{ color: sub }}
        >
          Total Assured Facilities Management
        </span>
      )}
    </span>
  );
}
