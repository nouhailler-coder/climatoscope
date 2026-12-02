import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HelpTooltip } from '../common/HelpTooltip';

export type MetricAccent =
  | 'terracotta'
  | 'ocean'
  | 'ochre'
  | 'sage'
  | 'forest'
  | 'glacier'
  | 'neutral';

const ACCENT_STYLES: Record<MetricAccent, { dot: string; value: string }> = {
  terracotta: {
    dot: 'bg-[#C26B4F] dark:bg-[#DC896E]',
    value: 'text-[#A65339] dark:text-[#E5987F]',
  },
  ocean: {
    dot: 'bg-[#719DB5] dark:bg-[#7BB0CA]',
    value: 'text-[#3F6F89] dark:text-[#8DC0DA]',
  },
  ochre: {
    dot: 'bg-[#B88635] dark:bg-[#D6A552]',
    value: 'text-[#8F6420] dark:text-[#E0B66A]',
  },
  sage: {
    dot: 'bg-[#789681] dark:bg-[#8CAE96]',
    value: 'text-[#4B6B55] dark:text-[#9FC0A8]',
  },
  forest: {
    dot: 'bg-[#365C4A] dark:bg-[#6FA186]',
    value: 'text-[#365C4A] dark:text-[#86B89D]',
  },
  glacier: {
    dot: 'bg-[#5E9BB5] dark:bg-[#7EB8D0]',
    value: 'text-[#3C748C] dark:text-[#90C7DE]',
  },
  neutral: {
    dot: 'bg-[#78847D] dark:bg-[#98A59E]',
    value: 'text-[#26352F] dark:text-[#EDF1EE]',
  },
};

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  referenceDate?: string;
  trend?: string;
  sublabel?: string;
  accent?: MetricAccent;
  helpTitle?: string;
  helpContent?: string;
  onClick?: () => void;
  actionLabel?: string;
  loading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  referenceDate,
  trend,
  sublabel,
  accent = 'neutral',
  helpTitle,
  helpContent,
  onClick,
  actionLabel,
  loading = false,
}) => {
  const styles = ACCENT_STYLES[accent];

  return (
    <div
      className={`relative w-full text-left bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 flex flex-col justify-between gap-3 transition-all duration-150 ${
        onClick
          ? 'hover:border-[#789681] dark:hover:border-[#6FA186] hover:shadow-[0_6px_20px_rgba(38,53,47,0.06)] group'
          : 'shadow-[0_1px_2px_rgba(38,53,47,0.03)]'
      }`}
    >
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          aria-label={actionLabel ? `${label} — ${actionLabel}` : label}
          className="absolute inset-0 z-0 rounded-2xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#365C4A]"
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${styles.dot}`} aria-hidden="true" />
          <span className="text-xs font-medium text-[#78847D] dark:text-[#98A59E] truncate">
            {label}
          </span>
        </div>
        {helpContent && (
          <div className="pointer-events-auto">
            <HelpTooltip title={helpTitle || label} content={helpContent} />
          </div>
        )}
      </div>

      {loading ? (
        <div className="relative z-10 h-8 w-28 rounded-lg bg-[#F0F3EF] dark:bg-[#26302C] animate-pulse my-1 pointer-events-none" />
      ) : (
        <div className="relative z-10 flex items-baseline gap-1.5 flex-wrap pointer-events-none">
          <span className={`font-mono text-2xl sm:text-[26px] font-semibold tracking-tight tabular-nums ${styles.value}`}>
            {value}
          </span>
          {unit && (
            <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
              {unit}
            </span>
          )}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-[#F0F3EF] dark:border-[#252E2A] text-xs text-[#78847D] dark:text-[#98A59E] pointer-events-none">
        <div className="truncate space-y-0.5">
          {trend && (
            <div className="font-mono text-[11.5px] text-[#26352F] dark:text-[#D5DDD8] tabular-nums">
              {trend}
            </div>
          )}
          <div className="text-[11px] truncate">
            {referenceDate ? `${referenceDate}` : ''}
            {referenceDate && sublabel ? ' · ' : ''}
            {sublabel || ''}
          </div>
        </div>
        {onClick && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#365C4A] dark:text-[#8CAE96] shrink-0 group-hover:translate-x-0.5 transition-transform">
            {actionLabel && <span className="hidden sm:inline">{actionLabel}</span>}
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
};
