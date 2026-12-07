import React from 'react';

interface BrandLogoProps {
  variant?: 'header' | 'hero' | 'footer';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'header' }) => {
  const isHero = variant === 'hero';
  const isFooter = variant === 'footer';

  const iconSize = isHero ? 'h-10 w-10 sm:h-12 sm:w-12' : isFooter ? 'h-7 w-7' : 'h-7 w-7';
  const textClass = isHero
    ? 'text-4xl sm:text-5xl md:text-6xl font-extrabold italic tracking-tight text-white'
    : isFooter
      ? 'text-2xl font-extrabold italic tracking-tight text-[#15803D]'
      : 'text-[22px] font-extrabold italic tracking-tight text-[#15803D]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={isHero ? '#16A34A' : '#15803D'}
        />
        <path
          d="M12.5 27.5C12.5 18.5 19.5 11.5 29.5 11.5C29.5 21.5 22.5 28.5 13.5 28.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 29L24.5 15.5"
          stroke="#BBF7D0"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M19 21V16.5"
          stroke="#BBF7D0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M19 21H23.5"
          stroke="#BBF7D0"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className={textClass} style={{ fontFamily: 'var(--font-display)' }}>
        Healthy Eating
      </span>
    </span>
  );
};
