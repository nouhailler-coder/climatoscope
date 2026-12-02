import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Settings,
  Sun,
  Moon,
  ChevronDown,
  Search,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { ClimatoscopeLogo } from './ClimatoscopeLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { PageVisualPlate } from './PageVisualPlate';
import { getLocalizedNavCategories } from '../../data/navigation';

export type NavTab =
  | 'dashboard'
  | 'solar'
  | 'co2'
  | 'temperature'
  | 'zonal'
  | 'ice'
  | 'ocean'
  | 'ceres'
  | 'volcano'
  | 'aerosols'
  | 'power'
  | 'comparator'
  | 'sources'
  | 'guide'
  | 'encyclopedia'
  | 'docs';

interface HeaderProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenHamburger: () => void;
  onOpenSettings: () => void;
  onOpenInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenHamburger,
  onOpenSettings,
  onOpenInstall,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, tr } = useLanguage();
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const explorerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (explorerRef.current && !explorerRef.current.contains(e.target as Node)) {
        setExplorerOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExplorerOpen(false);
      }
    };
    if (explorerOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [explorerOpen]);

  const primaryLinks: Array<{ id: NavTab; label: string }> = [
    { id: 'dashboard', label: tr('Observatoire', 'Observatory') },
    { id: 'temperature', label: tr('Températures', 'Temperatures') },
    { id: 'co2', label: tr('CO₂ & GES', 'CO₂ & GHG') },
    { id: 'comparator', label: tr('Comparateur', 'Comparator') },
    { id: 'encyclopedia', label: tr('Encyclopédie', 'Encyclopedia') },
  ];

  const localizedCategories = getLocalizedNavCategories(language);
  const filteredCategories = localizedCategories
    .map((cat) => {
      if (!searchQuery.trim()) return cat;
      const q = searchQuery.toLowerCase();
      const matchingItems = cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.institutions.toLowerCase().includes(q)
      );
      return { ...cat, items: matchingItems };
    })
    .filter((cat) => cat.items.length > 0);

  const handleSelectFromExplorer = (tab: NavTab) => {
    onSelectTab(tab);
    setExplorerOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F5]/92 dark:bg-[#111614]/92 backdrop-blur-md border-b border-[#E7EBE6] dark:border-[#2B3530] transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 xl:px-6 h-16 flex items-center justify-between gap-2 xl:gap-6">
        {/* Left: Categorized Hamburger Menu Trigger + Single-Line Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenHamburger}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] hover:border-[#789681] transition-colors cursor-pointer shrink-0"
            title={tr('Menu par catégories', 'Categorized menu')}
            aria-label={tr('Ouvrir le menu par catégories', 'Open categorized navigation menu')}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#365C4A] rounded-lg"
            aria-label={tr("Retour à l'observatoire", 'Back to observatory')}
          >
            <ClimatoscopeLogo size="sm" showSubtitle={false} />
          </button>
        </div>

        {/* Center: Desktop Primary Navigation + Explorer Popover */}
        <nav
          aria-label={tr('Navigation principale', 'Primary navigation')}
          className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 relative shrink-0"
          ref={explorerRef}
        >
          {primaryLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  onSelectTab(link.id);
                  setExplorerOpen(false);
                }}
                className={`px-2 py-1.5 xl:px-3 xl:py-2 rounded-lg text-[12.5px] xl:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'font-medium text-[#365C4A] dark:text-[#8CAE96] bg-[#F0F3EF] dark:bg-[#1D2522]'
                    : 'text-[#526059] dark:text-[#A5B1AA] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF]/60 dark:hover:bg-[#1D2522]/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <div className="w-px h-4 bg-[#E7EBE6] dark:bg-[#2B3530] mx-0.5 xl:mx-1 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setExplorerOpen((prev) => !prev)}
            aria-expanded={explorerOpen}
            aria-haspopup="true"
            className={`inline-flex items-center gap-1 px-2 py-1.5 xl:px-3 xl:py-2 rounded-lg text-[12.5px] xl:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              explorerOpen
                ? 'font-medium text-[#FFFFFF] bg-[#365C4A] dark:bg-[#6FA186] dark:text-[#111614]'
                : 'font-medium text-[#26352F] dark:text-[#EDF1EE] bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#789681]'
            }`}
          >
            <span>{tr('Explorer', 'Explore')}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 xl:w-4 xl:h-4 transition-transform duration-150 ${explorerOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Desktop Explorer Dropdown Panel */}
          <AnimatePresence>
            {explorerOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[760px] max-w-[92vw] bg-[#FFFFFF] dark:bg-[#181F1C] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl shadow-[0_18px_48px_rgba(38,53,47,0.12)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.5)] p-5 z-50"
              >
                <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-[#78847D] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={tr('Rechercher un indicateur ou organisme…', 'Search an indicator or agency…')}
                      className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#F7F8F5] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] focus:outline-none focus:border-[#365C4A]"
                      autoFocus
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78847D] hover:text-[#26352F]"
                        aria-label={tr('Effacer la recherche', 'Clear search')}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
                    {tr('16 modules scientifiques', '16 scientific modules')}
                  </span>
                </div>

                {filteredCategories.length === 0 ? (
                  <p className="text-xs text-[#78847D] py-6 text-center">
                    {tr(`Aucun module ne correspond à « ${searchQuery} ».`, `No module matches "${searchQuery}".`)}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 max-h-[65vh] overflow-y-auto custom-scrollbar pr-1">
                    {filteredCategories.map((cat) => (
                      <div key={cat.id} className="space-y-1.5">
                        <div className="text-[11px] font-medium uppercase tracking-wider text-[#78847D] dark:text-[#98A59E] px-2">
                          {cat.title}
                        </div>
                        <div className="space-y-1">
                          {cat.items.map((item) => {
                            const isActive = currentTab === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelectFromExplorer(item.id)}
                                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                                  isActive
                                    ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#8CAE96]'
                                    : 'hover:bg-[#F7F8F5] dark:hover:bg-[#222B27] text-[#26352F] dark:text-[#EDF1EE]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <PageVisualPlate tabId={item.id} variant="thumbnail" />
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium truncate">{item.label}</div>
                                    <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] truncate">
                                      {item.institutions}
                                    </div>
                                  </div>
                                </div>
                                <ArrowUpRight
                                  className="w-3.5 h-3.5 text-[#78847D] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Right: Secondary Controls */}
        <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
          {/* Universal Install App CTA */}
          <PWAInstallButton onOpenInstallModal={onOpenInstall} />

          {/* Language Switcher (FR / EN) */}
          <div
            role="group"
            aria-label={tr('Langue de l’application', 'Application language')}
            className="inline-flex items-center h-9 p-0.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[11px] font-mono"
          >
            <button
              type="button"
              onClick={() => setLanguage('fr')}
              className={`px-2 h-7 rounded-lg transition-colors cursor-pointer font-medium ${
                language === 'fr'
                  ? 'bg-[#EAF2EE] dark:bg-[#24312B] text-[#365C4A] dark:text-[#8CAE96]'
                  : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
              aria-pressed={language === 'fr'}
              title="Français"
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 h-7 rounded-lg transition-colors cursor-pointer font-medium ${
                language === 'en'
                  ? 'bg-[#EAF2EE] dark:bg-[#24312B] text-[#365C4A] dark:text-[#8CAE96]'
                  : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
              aria-pressed={language === 'en'}
              title="English"
            >
              EN
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#526059] dark:text-[#A5B1AA] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            title={
              theme === 'dark'
                ? tr('Passer au thème clair', 'Switch to light theme')
                : tr('Passer au thème sombre', 'Switch to dark theme')
            }
            aria-label={
              theme === 'dark'
                ? tr('Passer au thème clair', 'Switch to light theme')
                : tr('Passer au thème sombre', 'Switch to dark theme')
            }
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D6A552]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#365C4A]" aria-hidden="true" />
            )}
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#526059] dark:text-[#A5B1AA] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            title={tr('Paramètres système et mises à jour', 'System settings and updates')}
            aria-label={tr('Paramètres système', 'System settings')}
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
