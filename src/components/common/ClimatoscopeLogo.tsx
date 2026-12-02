import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showSubtitle?: boolean;
  versionBadge?: boolean;
}

export const ClimatoscopeLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  showSubtitle = true,
}) => {
  const { tr } = useLanguage();
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      <div
        className={`${iconSizes[size]} rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] border border-[#DCE2DB] dark:border-[#2E3A34] flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1.5"
          aria-hidden="true"
        >
          {/* Outer calibration ring */}
          <circle
            cx="18"
            cy="18"
            r="14.5"
            stroke="#789681"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
            opacity="0.7"
          />

          {/* Earth ocean core */}
          <circle cx="18" cy="18" r="10.2" fill="#EAF2F5" className="dark:fill-[#1A2830]" stroke="#719DB5" strokeWidth="1.2" />

          {/* Latitude / Longitude meridians */}
          <ellipse cx="18" cy="18" rx="10.2" ry="4" stroke="#719DB5" strokeWidth="0.85" opacity="0.7" />
          <line x1="7.8" y1="18" x2="28.2" y2="18" stroke="#719DB5" strokeWidth="0.9" opacity="0.8" />
          <ellipse cx="18" cy="18" rx="4.4" ry="10.2" stroke="#365C4A" strokeWidth="0.85" opacity="0.55" />

          {/* Climate signal wave */}
          <path
            d="M 6.5 23 C 11 24.5, 14 14, 18.5 16.5 C 23 19, 26.5 10.5, 30.5 12"
            stroke="#365C4A"
            className="dark:stroke-[#8CAE96]"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Terracotta observation point */}
          <circle cx="26.5" cy="12" r="2.1" fill="#C26B4F" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`${textSizes[size]} font-serif font-semibold tracking-tight whitespace-nowrap text-[#26352F] dark:text-[#EDF1EE]`}>
            Climat<span className="text-[#365C4A] dark:text-[#8CAE96]">OSCOPE</span>
          </span>
          {showSubtitle && (
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] hidden sm:block whitespace-nowrap">
              {tr('Observatoire des données climatiques', 'Open climate data observatory')}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
