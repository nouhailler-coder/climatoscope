import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Settings,
  Sun,
  Moon,
  Download,
  ChevronDown,
  Search,
  ArrowUpRight,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useTheme } from '../../context/ThemeContext';
import { ClimatoscopeLogo } from './ClimatoscopeLogo';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { NAV_CATEGORIES } from '../../data/navigation';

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
  | 'guide';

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
  const isOnline = useOnlineStatus();
  const { theme, toggleTheme } = useTheme();
  const { isInstalled } = usePWAInstall();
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
    { id: 'dashboard', label: 'Observatoire' },
    { id: 'temperature', label: 'Températures' },
    { id: 'co2', label: 'CO₂ & GES' },
    { id: 'comparator', label: 'Comparateur' },
  ];

  const filteredCategories = NAV_CATEGORIES.map((cat) => {
    if (!searchQuery.trim()) return cat;
    const q = searchQuery.toLowerCase();
    const matchingItems = cat.items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.institutions.toLowerCase().includes(q)
    );
    return { ...cat, items: matchingItems };
  }).filter((cat) => cat.items.length > 0);

  const handleSelectFromExplorer = (tab: NavTab) => {
    onSelectTab(tab);
    setExplorerOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F5]/92 dark:bg-[#111614]/92 backdrop-blur-md border-b border-[#E7EBE6] dark:border-[#2B3530] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Drawer Trigger + Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenHamburger}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] transition-colors cursor-pointer shrink-0"
            aria-label="Ouvrir le menu de navigation"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#365C4A] rounded-lg"
            aria-label="Retour à l'observatoire"
          >
            <ClimatoscopeLogo size="sm" />
          </button>
        </div>

        {/* Center: Desktop Primary Navigation + Explorer Popover */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-1 relative" ref={explorerRef}>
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
                className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'font-medium text-[#365C4A] dark:text-[#8CAE96] bg-[#F0F3EF] dark:bg-[#1D2522]'
                    : 'text-[#526059] dark:text-[#A5B1AA] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF]/60 dark:hover:bg-[#1D2522]/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <div className="w-px h-4 bg-[#E7EBE6] dark:bg-[#2B3530] mx-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setExplorerOpen((prev) => !prev)}
            aria-expanded={explorerOpen}
            aria-haspopup="true"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              explorerOpen
                ? 'font-medium text-[#FFFFFF] bg-[#365C4A] dark:bg-[#6FA186] dark:text-[#111614]'
                : 'font-medium text-[#26352F] dark:text-[#EDF1EE] bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#789681]'
            }`}
          >
            <span>Explorer</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${explorerOpen ? 'rotate-180' : ''}`}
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
                      placeholder="Rechercher un indicateur ou organisme…"
                      className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#F7F8F5] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] focus:outline-none focus:border-[#365C4A]"
                      autoFocus
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78847D] hover:text-[#26352F]"
                        aria-label="Effacer la recherche"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
                    14 modules scientifiques
                  </span>
                </div>

                {filteredCategories.length === 0 ? (
                  <p className="text-xs text-[#78847D] py-6 text-center">
                    Aucun module ne correspond à « {searchQuery} ».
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
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                                  isActive
                                    ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#8CAE96]'
                                    : 'hover:bg-[#F7F8F5] dark:hover:bg-[#222B27] text-[#26352F] dark:text-[#EDF1EE]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-medium truncate">{item.label}</div>
                                  <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] truncate">
                                    {item.institutions}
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
        <div className="flex items-center gap-2 shrink-0">
          {/* Discreet connection indicator */}
          <div
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#78847D] dark:text-[#98A59E]"
            title={isOnline ? 'Connexion active aux dépôts open-data' : 'Mode hors-ligne actif (cache local)'}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-[#B88635]" aria-hidden="true" />
            )}
            <span>{isOnline ? 'En ligne' : 'Hors ligne'}</span>
          </div>

          {/* Install App */}
          <button
            type="button"
            onClick={onOpenInstall}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-[#FFFFFF] dark:text-[#111614] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Installer ClimatOSCOPE sur votre appareil"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isInstalled ? 'Installée' : 'Installer'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-[#526059] dark:text-[#A5B1AA] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
            aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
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
            title="Paramètres système et mises à jour"
            aria-label="Paramètres système"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
