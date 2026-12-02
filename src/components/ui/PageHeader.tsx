import React from 'react';
import { ChevronRight } from 'lucide-react';
import { HelpTooltip } from '../common/HelpTooltip';
import { useLanguage } from '../../context/LanguageContext';
import { NavTab } from '../common/Header';
import { PageVisualPlate } from '../common/PageVisualPlate';

interface PageHeaderProps {
  category: string;
  title: string;
  description: string;
  helpTitle?: string;
  helpContent?: string;
  visualId?: NavTab;
  onNavigateHome?: () => void;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  category,
  title,
  description,
  helpTitle,
  helpContent,
  visualId,
  onNavigateHome,
  actions,
}) => {
  const { tr } = useLanguage();

  return (
    <header className="pb-6 border-b border-[#E7EBE6] dark:border-[#2B3530] space-y-4">
      {/* Discreet Breadcrumb */}
      <nav aria-label={tr("Fil d'Ariane", 'Breadcrumb')} className="flex items-center gap-1.5 text-xs text-[#78847D] dark:text-[#98A59E]">
        {onNavigateHome ? (
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
          >
            {tr('Observatoire', 'Observatory')}
          </button>
        ) : (
          <span>{tr('Observatoire', 'Observatory')}</span>
        )}
        <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
        <span>{category}</span>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
        <span className="text-[#26352F] dark:text-[#EDF1EE] font-medium truncate">{title}</span>
      </nav>

      {/* Main Title, Actions & Thematic Visual Plate */}
      {visualId ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="space-y-1.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2.5 flex-wrap">
                <span>{title}</span>
                {helpContent && (
                  <HelpTooltip title={helpTitle || title} content={helpContent} />
                )}
              </h1>
              <p className="text-sm text-[#78847D] dark:text-[#98A59E] leading-relaxed max-w-2xl">
                {description}
              </p>
            </div>

            {actions && (
              <div className="flex flex-wrap items-center gap-2.5">
                {actions}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 max-w-sm lg:max-w-none">
            <PageVisualPlate tabId={visualId} variant="header" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2.5 flex-wrap">
              <span>{title}</span>
              {helpContent && (
                <HelpTooltip title={helpTitle || title} content={helpContent} />
              )}
            </h1>
            <p className="text-sm text-[#78847D] dark:text-[#98A59E] leading-relaxed">
              {description}
            </p>
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

