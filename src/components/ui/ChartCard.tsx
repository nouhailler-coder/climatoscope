import React from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  controls?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  headerRight,
  controls,
  footer,
  children,
  className = '',
}) => {
  return (
    <section
      className={`bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(38,53,47,0.03)] space-y-5 ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE] tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#78847D] dark:text-[#98A59E] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {headerRight && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {headerRight}
          </div>
        )}
      </div>

      {controls && (
        <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3">
          {controls}
        </div>
      )}

      <div>{children}</div>

      {footer && (
        <div className="pt-3.5 border-t border-[#E7EBE6] dark:border-[#2B3530] text-xs text-[#78847D] dark:text-[#98A59E]">
          {footer}
        </div>
      )}
    </section>
  );
};
