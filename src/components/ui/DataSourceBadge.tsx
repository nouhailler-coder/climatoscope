import React from 'react';
import { CacheStatus } from '../../types/api';
import { Database, AlertTriangle, RefreshCw, Radio, Clock, BookOpen } from 'lucide-react';

export interface DataSourceBadgeProps {
  status: CacheStatus;
  lastUpdated?: string;
  lastObservationDate?: string;
  retrievedAt?: string;
  onRefresh?: () => void;
  compact?: boolean;
}

export const DataSourceBadge: React.FC<DataSourceBadgeProps> = ({
  status,
  lastUpdated,
  lastObservationDate,
  retrievedAt,
  onRefresh,
  compact,
}) => {
  let badgeStyle =
    'bg-[#EAF2EE] text-[#365C4A] border-[#CEDCD3] dark:bg-[#1C2D24] dark:text-[#8CAE96] dark:border-[#2E4639]';
  let icon = <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  let label = compact ? 'En direct' : 'Flux en direct';

  if (status === 'live' || status === 'fresh') {
    badgeStyle =
      'bg-[#EAF2EE] text-[#365C4A] border-[#CEDCD3] dark:bg-[#1C2D24] dark:text-[#8CAE96] dark:border-[#2E4639]';
    icon = <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? 'En direct' : 'Flux en direct';
  } else if (status === 'recent_cache' || status === 'cached') {
    badgeStyle =
      'bg-[#EAF2F5] text-[#456D82] border-[#CFE0E8] dark:bg-[#1A2830] dark:text-[#86B3CB] dark:border-[#2A3F4B]';
    icon = <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? 'Cache récent' : status === 'cached' ? 'Cache local' : 'Cache récent';
  } else if (status === 'stale_cache') {
    badgeStyle =
      'bg-[#F7F1E6] text-[#8F6420] border-[#E5D7BE] dark:bg-[#2C2418] dark:text-[#DFB468] dark:border-[#473A26]';
    icon = <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? 'Cache ancien' : 'Cache ancien (> 24 h)';
  } else if (status === 'embedded_historical') {
    badgeStyle =
      'bg-[#F0F3EF] text-[#5C6962] border-[#DCE2DB] dark:bg-[#222926] dark:text-[#B1BDB6] dark:border-[#343E39]';
    icon = <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? 'Historique' : 'Historique embarqué';
  } else if (status === 'error') {
    badgeStyle =
      'bg-[#F8EDE9] text-[#A65339] border-[#E8CEC6] dark:bg-[#311E19] dark:text-[#E5987F] dark:border-[#54342B]';
    icon = <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    label = compact ? 'Inaccessible' : 'Source inaccessible';
  } else if (status === 'syncing') {
    badgeStyle =
      'bg-[#EAF2F5] text-[#456D82] border-[#CFE0E8] dark:bg-[#1A2830] dark:text-[#86B3CB] dark:border-[#2A3F4B]';
    icon = <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />;
    label = 'Synchronisation…';
  }

  const tooltipParts: string[] = [];
  if (lastObservationDate) tooltipParts.push(`Dernière observation : ${lastObservationDate}`);
  if (retrievedAt) tooltipParts.push(`Récupération : ${retrievedAt}`);
  if (lastUpdated) tooltipParts.push(`Cache : ${new Date(lastUpdated).toLocaleDateString('fr-FR')}`);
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

      {onRefresh && status !== 'embedded_historical' && (
        <button
          type="button"
          onClick={onRefresh}
          className="p-1.5 rounded-md text-[#78847D] hover:text-[#365C4A] hover:bg-[#F0F3EF] dark:text-[#98A59E] dark:hover:text-[#8CAE96] dark:hover:bg-[#232D29] transition-colors cursor-pointer"
          title="Actualiser la source en direct"
          aria-label="Actualiser la source de données"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
