import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  Sun,
  Moon,
  Download,
  ShieldCheck,
  ChevronDown,
  Search,
  Activity,
  Wifi,
  WifiOff,
  Languages,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NavTab } from './Header';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { ClimatoscopeLogo } from './ClimatoscopeLogo';
import { PageVisualPlate } from './PageVisualPlate';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getLocalizedNavCategories, NAV_CATEGORIES } from '../../data/navigation';

interface HamburgerMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  onOpenLegal: () => void;
  onOpenInstall: () => void;
}

export const HamburgerMenuDrawer: React.FC<HamburgerMenuDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab,
  onOpenSettings,
  onOpenLegal,
  onOpenInstall,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, tr } = useLanguage();
  const { isInstalled } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    NAV_CATEGORIES.forEach((cat) => {
      initial[cat.id] = true;
    });
    return initial;
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleItemClick = (tabId: NavTab) => {
    onSelectTab(tabId);
    onClose();
  };

  const filteredCategories = getLocalizedNavCategories(language)
    .map((cat) => {
      if (!searchQuery.trim()) return cat;
      const q = searchQuery.toLowerCase();
      return {
        ...cat,
        items: cat.items.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.institutions.toLowerCase().includes(q)
        ),
      };
    })
    .filter((cat) => cat.items.length > 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={tr('Menu de navigation', 'Navigation menu')}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-[#26352F]/40 dark:bg-black/70 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-y-0 left-0 w-full max-w-sm bg-[#F7F8F5] dark:bg-[#111614] border-r border-[#E7EBE6] dark:border-[#2B3530] flex flex-col h-full shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E7EBE6] dark:border-[#2B3530] bg-[#FFFFFF] dark:bg-[#181F1C] flex items-center justify-between">
              <ClimatoscopeLogo size="sm" />
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#78847D] hover:text-[#26352F] dark:text-[#98A59E] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#232D29] transition-colors cursor-pointer"
                aria-label={tr('Fermer le menu', 'Close menu')}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Search */}
            <div className="px-4 pt-4 pb-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#78847D] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr('Filtrer les modules…', 'Filter modules…')}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] focus:outline-none focus:border-[#365C4A]"
                />
              </div>
            </div>

            {/* Navigation Body */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 custom-scrollbar">
              {/* Root Dashboard Item */}
              <button
                type="button"
                onClick={() => handleItemClick('dashboard')}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer border ${
                  currentTab === 'dashboard'
                    ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] border-[#CEDCD3] dark:border-[#2E4639] text-[#365C4A] dark:text-[#8CAE96] font-medium'
                    : 'bg-[#FFFFFF] dark:bg-[#1D2522] border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] hover:border-[#789681]'
                }`}
              >
                <Activity className="w-4 h-4 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium">{tr('Observatoire (Accueil)', 'Observatory (Home)')}</div>
                  <div className="text-xs text-[#78847D] dark:text-[#98A59E]">
                    {tr('Synthèse et indicateurs essentiels', 'Overview and key climate indicators')}
                  </div>
                </div>
              </button>

              {/* Collapsible Categories */}
              {filteredCategories.map((category) => {
                const expanded = searchQuery.trim() ? true : !!openCategories[category.id];
                return (
                  <div key={category.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => toggleCategory(category.id)}
                      aria-expanded={expanded}
                      className="w-full min-h-[36px] flex items-center justify-between px-2 py-1 text-xs font-medium uppercase tracking-wider text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE] cursor-pointer"
                    >
                      <span>{category.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {expanded && (
                      <div className="space-y-1">
                        {category.items.map((item) => {
                          const isActive = currentTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleItemClick(item.id)}
                              className={`w-full min-h-[48px] flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#8CAE96] font-medium'
                                  : 'hover:bg-[#FFFFFF] dark:hover:bg-[#1D2522] text-[#26352F] dark:text-[#EDF1EE]'
                              }`}
                            >
                              <PageVisualPlate tabId={item.id} variant="thumbnail" />
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate">{item.label}</div>
                                <div className="text-xs text-[#78847D] dark:text-[#98A59E] truncate">
                                  {item.institutions}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#FFFFFF] dark:bg-[#181F1C] space-y-2.5">
              <div className="flex items-center justify-between px-1 text-xs text-[#78847D] dark:text-[#98A59E]">
                <span className="inline-flex items-center gap-1.5">
                  {isOnline ? (
                    <Wifi className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-[#B88635]" aria-hidden="true" />
                  )}
                  <span>{isOnline ? tr('En ligne', 'Online') : tr('Hors ligne', 'Offline')}</span>
                </span>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === 'fr' ? 'Switch to English' : 'Passer en français'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] hover:bg-[#E7EBE6] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] text-xs font-medium transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>{tr('Paramètres', 'Settings')}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] hover:bg-[#E7EBE6] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] text-xs font-medium transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-[#D6A552]" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#365C4A]" aria-hidden="true" />
                  )}
                  <span>
                    {theme === 'dark'
                      ? tr('Thème clair', 'Light theme')
                      : tr('Thème sombre', 'Dark theme')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInstall();
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:text-[#111614] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isInstalled
                      ? tr('App installée', 'App installed')
                      : tr('Installer l’app', 'Install app')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegal();
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] hover:bg-[#E7EBE6] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] text-xs font-medium transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>{tr('Mentions', 'Legal')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
