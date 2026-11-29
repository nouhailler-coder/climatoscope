import React from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-2 ${className}`}>
      <div className="space-y-1">
        <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-[#78847D] dark:text-[#98A59E] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
