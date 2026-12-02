import React from 'react';
import { CacheStatus } from '../../types/api';
import { Database, AlertTriangle, RefreshCw, Radio, Clock, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface DataSourceBadgeProps {
  status: CacheStatus;
  lastUpdated?: string;
  lastObservationDate?: string;
  retrievedAt?: string;
  onRefresh?: () => void;
  allowRefreshWhenFallback?: boolean;
  compact?: boolean;
}

export const DataSourceBadge: React.FC<DataSourceBadgeProps> = ({
  status,
  lastUpdated,
  lastObservationDate,
  retrievedAt,
  onRefresh,
  allowRefreshWhenFallback = false,
  compact,
}) => {
  const { language, tr } = useLanguage();

  let badgeStyle =
    'bg-[#EAF2EE] text-[#365C4A] border-[#CEDCD3] dark:bg-[#1C2D24] dark:text-[#8CAE96] dark:border-[#2E4639]';
  let icon = <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  let label = compact ? tr('En direct', 'Live') : tr('Flux en direct', 'Live feed');

  if (status === 'live' || status === 'fresh') {
    badgeStyle =
      'bg-[#EAF2EE] text-[#365C4A] border-[#CEDCD3] dark:bg-[#1C2D24] dark:text-[#8CAE96] dark:border-[#2E4639]';
    icon = <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? tr('En direct', 'Live') : tr('Flux en direct', 'Live feed');
  } else if (status === 'recent_cache' || status === 'cached') {
    badgeStyle =
      'bg-[#EAF2F5] text-[#456D82] border-[#CFE0E8] dark:bg-[#1A2830] dark:text-[#86B3CB] dark:border-[#2A3F4B]';
    icon = <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact
      ? tr('Cache récent', 'Recent cache')
      : status === 'cached'
      ? tr('Cache local', 'Local cache')
      : tr('Cache récent', 'Recent cache');
  } else if (status === 'stale_cache') {
    badgeStyle =
      'bg-[#F7F1E6] text-[#8F6420] border-[#E5D7BE] dark:bg-[#2C2418] dark:text-[#DFB468] dark:border-[#473A26]';
    icon = <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? tr('Cache ancien', 'Stale cache') : tr('Cache ancien (> 24 h)', 'Stale cache (> 24h)');
  } else if (status === 'embedded_historical') {
    badgeStyle =
      'bg-[#F0F3EF] text-[#5C6962] border-[#DCE2DB] dark:bg-[#222926] dark:text-[#B1BDB6] dark:border-[#343E39]';
    icon = <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? tr('Historique', 'Historical') : tr('Historique embarqué', 'Embedded historical');
  } else if (status === 'error') {
    badgeStyle =
      'bg-[#F8EDE9] text-[#A65339] border-[#E8CEC6] dark:bg-[#311E19] dark:text-[#E5987F] dark:border-[#54342B]';
    icon = <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? tr('Inaccessible', 'Unavailable') : tr('Source inaccessible', 'Source unavailable');
  } else if (status === 'syncing') {
    badgeStyle =
      'bg-[#EAF2F5] text-[#456D82] border-[#CFE0E8] dark:bg-[#1A2830] dark:text-[#86B3CB] dark:border-[#2A3F4B]';
    icon = <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />;
    label = tr('Synchronisation…', 'Syncing…');
  }

  const tooltipParts: string[] = [];
  if (lastObservationDate) {
    tooltipParts.push(tr(`Dernière observation : ${lastObservationDate}`, `Latest observation: ${lastObservationDate}`));
  }
  if (retrievedAt) {
    tooltipParts.push(tr(`Récupération : ${retrievedAt}`, `Retrieved: ${retrievedAt}`));
  }
  if (lastUpdated) {
    tooltipParts.push(
      `${tr('Cache', 'Cached')}: ${new Date(lastUpdated).toLocaleDateString(language === 'en' ? 'en-US' : 'fr-FR')}`
    );
  }
  const titleText = tooltipParts.length > 0 ? tooltipParts.join(' · ') : undefined;

  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${badgeStyle}`}
        title={titleText}
      >
        {icon}
        <span>{label}</span>
      </span>

      {onRefresh && (allowRefreshWhenFallback || status !== 'embedded_historical') && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={status === 'syncing'}
          className="p-1.5 rounded-md text-[#78847D] hover:text-[#365C4A] hover:bg-[#F0F3EF] dark:text-[#98A59E] dark:hover:text-[#8CAE96] dark:hover:bg-[#232D29] transition-colors cursor-pointer disabled:opacity-40"
          title={tr('Actualiser la source en direct', 'Refresh live source')}
          aria-label={tr('Actualiser la source de données', 'Refresh data source')}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${status === 'syncing' ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
