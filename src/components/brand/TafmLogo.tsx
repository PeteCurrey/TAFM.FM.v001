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
    <span className={`inline-flex w-fit flex-col select-none ${className}`}>
      <svg
        viewBox="0 0 226 38"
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
          d="M50 33L67.5 5H73.5L91 33H85L70.5 9.8L56 33H50Z"
          fill={fg}
        />
        <path
          d="M61 24.5L70.5 16.5L80 24.5H74.8L70.5 20.8L66.2 24.5H61Z"
          fill="#FF7A00"
        />
        {/* F — wide geometric */}
        <path
          d="M106 5H140V9.5H111V17H135V21.5H111V33H106V5Z"
          fill={fg}
        />
        {/* M — wide geometric with raised centre vertex */}
        <path
          d="M156 33V5H162.5L182 23.5L201.5 5H208V33H203V11.5L183.8 29.5H180.2L161 11.5V33H156Z"
          fill={fg}
        />
      </svg>
      {showSubtitle && (
        <span
          className="mt-1.5 block w-full whitespace-nowrap text-[6.1px] uppercase leading-none tracking-[0.18em] sm:text-[6.9px]"
          style={{ color: sub }}
        >
          Total Assured Facilities Management
        </span>
      )}
    </span>
  );
}
