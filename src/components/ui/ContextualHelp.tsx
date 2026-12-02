import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface ContextualHelpProps {
  content: React.ReactNode;
  title?: string;
  className?: string;
  iconClassName?: string;
  variant?: 'help' | 'info';
}

export const ContextualHelp: React.FC<ContextualHelpProps> = ({
  content,
  title,
  className = '',
  iconClassName = 'w-4 h-4 text-[#78847D] hover:text-[#365C4A] dark:text-[#98A59E] dark:hover:text-[#8CAE96]',
  variant = 'help',
}) => {
  const { tr } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const IconComponent = variant === 'info' ? Info : HelpCircle;

  return (
    <div className={`relative inline-flex items-center align-middle ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        className="p-1 rounded-md hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#365C4A]"
        aria-label={title || tr('En savoir plus', 'Learn more')}
        aria-expanded={isOpen}
      >
        <IconComponent className={`${iconClassName} transition-colors`} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 sm:w-72 p-3.5 bg-[#FFFFFF] dark:bg-[#181F1C] border border-[#DCE2DB] dark:border-[#2E3A34] rounded-xl shadow-[0_10px_28px_rgba(38,53,47,0.12)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] text-xs text-[#26352F] dark:text-[#EDF1EE] pointer-events-none animate-fade-in text-left font-normal leading-relaxed"
        >
          {title && (
            <div className="font-semibold text-[#365C4A] dark:text-[#8CAE96] text-xs mb-1.5 pb-1.5 border-b border-[#E7EBE6] dark:border-[#2B3530] flex items-center gap-1.5">
              <IconComponent className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{title}</span>
            </div>
          )}
          <div className="text-[11.5px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed">{content}</div>
        </div>
      )}
    </div>
  );
};
