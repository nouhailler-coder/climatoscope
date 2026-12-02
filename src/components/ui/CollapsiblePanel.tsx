import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';

interface CollapsiblePanelProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  title,
  subtitle,
  icon,
  defaultOpen = false,
  children,
  className = '',
}) => {
  const { tr } = useLanguage();
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={`bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && (
            <span className="text-[#365C4A] dark:text-[#8CAE96] shrink-0" aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <div className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE] truncate">
              {title}
            </div>
            {subtitle && (
              <div className="text-xs text-[#78847D] dark:text-[#98A59E] truncate mt-0.5">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78847D] dark:text-[#98A59E] shrink-0">
          <span className="hidden sm:inline">{isOpen ? tr('Réduire', 'Collapse') : tr('Afficher', 'Show')}</span>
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
            <div className="px-5 pb-5 pt-2 border-t border-[#F0F3EF] dark:border-[#26302B] text-sm text-[#26352F] dark:text-[#D5DDD8] leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
