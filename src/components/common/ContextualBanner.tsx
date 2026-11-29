import React, { useState } from 'react';
import { Info, ChevronDown, Compass, BookOpen, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ContextualBannerProps {
  screenId: string;
  title: string;
  summary: string;
  sourceOrg: string;
  methodologyNote: string;
  keyTakeaway?: string;
  defaultOpen?: boolean;
}

export const ContextualBanner: React.FC<ContextualBannerProps> = ({
  screenId,
  title,
  summary,
  sourceOrg,
  methodologyNote,
  keyTakeaway,
  defaultOpen = false,
}) => {
  const storageKey = `climatoscope_banner_v2_${screenId}`;
  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) return saved === 'true';
      } catch {
        // ignore
      }
    }
    return defaultOpen;
  });

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl border border-[#E7EBE6] dark:border-[#2B3530] bg-[#FFFFFF] dark:bg-[#1D2522] overflow-hidden">
      <button
        type="button"
        onClick={toggle}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#F0F3EF] dark:bg-[#24312B] text-[#365C4A] dark:text-[#8CAE96] shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-medium text-[#26352F] dark:text-[#EDF1EE] truncate">
              Note méthodologique — <span className="text-[#365C4A] dark:text-[#8CAE96]">{title}</span>
            </div>
            <p className="text-xs text-[#78847D] dark:text-[#98A59E] truncate hidden sm:block mt-0.5">
              {sourceOrg}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78847D] dark:text-[#98A59E] shrink-0">
          <span className="hidden md:inline">{isOpen ? 'Masquer' : 'Comprendre cette mesure'}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-3 border-t border-[#F0F3EF] dark:border-[#26302B] bg-[#F7F8F5]/60 dark:bg-[#171E1B]/70 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="space-y-1.5">
                <div className="font-medium text-[#365C4A] dark:text-[#8CAE96] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ce que mesure cet écran</span>
                </div>
                <p className="leading-relaxed text-[#526059] dark:text-[#B8C4BD]">{summary}</p>
              </div>

              <div className="space-y-1.5">
                <div className="font-medium text-[#456D82] dark:text-[#86B3CB] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Source officielle & Méthode</span>
                </div>
                <p className="leading-relaxed text-[#526059] dark:text-[#B8C4BD]">
                  <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium">{sourceOrg}</strong> — {methodologyNote}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-medium text-[#8F6420] dark:text-[#DFB468] flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Repère d'interprétation</span>
                </div>
                <p className="leading-relaxed text-[#526059] dark:text-[#B8C4BD]">
                  {keyTakeaway || 'Observez la tendance pluridécennale lissée pour distinguer les oscillations naturelles des tendances à long terme.'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
