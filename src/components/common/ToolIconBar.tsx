import React from 'react';
import {
  Activity,
  Thermometer,
  Globe,
  Wind,
  CloudFog,
  Sun,
  Scale,
  Compass,
  Waves,
  Snowflake,
  Mountain,
  GitCompareArrows,
  Database,
  BookOpen,
  Library,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { NavTab } from './Header';
import { getLocalizedNavCategories } from '../../data/navigation';
import { useLanguage } from '../../context/LanguageContext';
import { MetricAccent } from '../ui/MetricCard';

interface ToolIconBarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const TAB_ICONS: Record<NavTab, LucideIcon> = {
  dashboard: Activity,
  temperature: Thermometer,
  zonal: Globe,
  co2: Wind,
  aerosols: CloudFog,
  solar: Sun,
  ceres: Scale,
  power: Compass,
  ocean: Waves,
  ice: Snowflake,
  volcano: Mountain,
  comparator: GitCompareArrows,
  sources: Database,
  encyclopedia: Library,
  guide: BookOpen,
  docs: FileText,
};

const ACCENT_ICON_STYLES: Record<MetricAccent, { idle: string; active: string }> = {
  terracotta: {
    idle: 'text-[#C26B4F] dark:text-[#DC896E]',
    active: 'bg-[#F8EDE9] dark:bg-[#311E19] text-[#A65339] dark:text-[#E5987F]',
  },
  ocean: {
    idle: 'text-[#5688A3] dark:text-[#7BB0CA]',
    active: 'bg-[#EAF2F5] dark:bg-[#1A2830] text-[#3F6F89] dark:text-[#8DC0DA]',
  },
  ochre: {
    idle: 'text-[#B88635] dark:text-[#D6A552]',
    active: 'bg-[#F8F1E3] dark:bg-[#2F2618] text-[#8F6420] dark:text-[#E0B66A]',
  },
  sage: {
    idle: 'text-[#62826C] dark:text-[#8CAE96]',
    active: 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#9FC0A8]',
  },
  forest: {
    idle: 'text-[#365C4A] dark:text-[#6FA186]',
    active: 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#86B89D]',
  },
  glacier: {
    idle: 'text-[#5E9BB5] dark:text-[#7EB8D0]',
    active: 'bg-[#EAF2F5] dark:bg-[#1A2A32] text-[#3C748C] dark:text-[#90C7DE]',
  },
  neutral: {
    idle: 'text-[#5C6962] dark:text-[#9CA8A1]',
    active: 'bg-[#F0F3EF] dark:bg-[#242D29] text-[#26352F] dark:text-[#EDF1EE]',
  },
};

export const ToolIconBar: React.FC<ToolIconBarProps> = ({ currentTab, onSelectTab }) => {
  const { language, tr } = useLanguage();
  const flatModules = getLocalizedNavCategories(language).flatMap((category) => category.items);
  const observationModules = flatModules.filter(
    (item) =>
      item.id !== 'comparator' &&
      item.id !== 'sources' &&
      item.id !== 'guide' &&
      item.id !== 'encyclopedia' &&
      item.id !== 'docs'
  );
  const toolModules = flatModules.filter(
    (item) =>
      item.id === 'comparator' ||
      item.id === 'sources' ||
      item.id === 'encyclopedia' ||
      item.id === 'guide' ||
      item.id === 'docs'
  );

  const renderTile = (
    id: NavTab,
    shortLabel: string,
    title: string,
    accent: MetricAccent
  ) => {
    const Icon = TAB_ICONS[id];
    const isActive = currentTab === id;
    const accentStyle = ACCENT_ICON_STYLES[accent];

    return (
      <button
        key={id}
        type="button"
        onClick={() => onSelectTab(id)}
        title={title}
        aria-current={isActive ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl min-w-[68px] xl:flex-1 xl:min-w-fit transition-all duration-150 cursor-pointer group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#365C4A] ${
          isActive
            ? 'bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#CEDCD3] dark:border-[#344A3E] shadow-[0_1px_3px_rgba(38,53,47,0.06)]'
            : 'border border-transparent hover:bg-[#FFFFFF]/80 dark:hover:bg-[#1D2522]/75 hover:border-[#E7EBE6] dark:hover:border-[#2B3530]'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
            isActive
              ? accentStyle.active
              : `bg-[#FFFFFF] dark:bg-[#1A211E] border border-[#E7EBE6]/80 dark:border-[#2B3530] ${accentStyle.idle} group-hover:border-[#CEDCD3] dark:group-hover:border-[#3A4A42]`
          }`}
        >
          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span
          className={`text-[10.5px] leading-tight whitespace-nowrap transition-colors ${
            isActive
              ? 'font-semibold text-[#26352F] dark:text-[#EDF1EE]'
              : 'font-medium text-[#616E67] dark:text-[#98A59E] group-hover:text-[#26352F] dark:group-hover:text-[#EDF1EE]'
          }`}
        >
          {shortLabel}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label={tr('Accès rapide aux outils et indicateurs', 'Quick access to tools and indicators')}
      className="bg-[#F0F3EF]/65 dark:bg-[#151B18]/90 border-b border-[#E7EBE6] dark:border-[#2B3530] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center gap-1 overflow-x-auto custom-scrollbar">
        {renderTile(
          'dashboard',
          tr('Observatoire', 'Observatory'),
          tr(
            'Observatoire — Synthèse et indicateurs essentiels',
            'Observatory — Overview and key climate indicators'
          ),
          'forest'
        )}

        <div className="w-px h-8 bg-[#E7EBE6] dark:bg-[#2B3530] mx-0.5 shrink-0" aria-hidden="true" />

        {observationModules.map((item) =>
          renderTile(
            item.id,
            item.shortLabel,
            `${item.label} — ${item.subtitle} (${item.institutions})`,
            item.accent
          )
        )}

        <div className="w-px h-8 bg-[#E7EBE6] dark:bg-[#2B3530] mx-0.5 shrink-0" aria-hidden="true" />

        {toolModules.map((item) =>
          renderTile(
            item.id,
            item.shortLabel,
            `${item.label} — ${item.subtitle}`,
            item.accent
          )
        )}
      </div>
    </nav>
  );
};
