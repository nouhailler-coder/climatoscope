import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, RefreshCw, X } from 'lucide-react';
import { NavTab } from './Header';
import {
  CATALOG_DATASET_IDS,
  datasetService,
  formatObservationAge,
} from '../../services/dataset-service';
import { useLanguage } from '../../context/LanguageContext';

interface DataFreshnessBannerProps {
  currentTab: NavTab;
  onNavigateSources: () => void;
}

const TAB_DATASET_MAP: Record<NavTab, string[]> = {
  dashboard: [
    'temp-nasa-gistemp-monthly',
    'co2-noaa-mauna-loa',
    'ocean-ohc-argo-2000m',
    'seaice-arctic-september-nsidc',
    'energy-ceres-net-toa',
    'ghg-aggi-noaa',
  ],
  temperature: [
    'temp-nasa-gistemp-monthly',
    'temp-nasa-gistemp',
    'temp-noaa-globaltemp',
    'temp-berkeley-earth',
  ],
  co2: [
    'co2-noaa-mauna-loa',
    'ghg-ch4-noaa',
    'ghg-n2o-noaa',
    'ghg-aggi-noaa',
  ],
  solar: ['solar-tsi-lisird', 'solar-sunspots-silso'],
  ocean: ['ocean-ohc-argo-2000m', 'ocean-ohc-argo-700m'],
  ceres: ['energy-ceres-net-toa', 'energy-ceres-olr-toa', 'energy-ceres-albedo-toa'],
  volcano: ['volcano-saod-giss'],
  ice: [
    'seaice-arctic-september-nsidc',
    'seaice-antarctic-february-nsidc',
    'seaice-arctic-march-nsidc',
  ],
  zonal: ['zonal-temp-arctic-era5', 'zonal-temp-northmid-era5', 'zonal-temp-tropics-era5'],
  aerosols: ['aerosols-cams-total-aod', 'aerosols-so2-emissions-ceds'],
  power: ['nasa-power-daily-solar'],
  comparator: [
    'temp-nasa-gistemp',
    'co2-noaa-mauna-loa',
    'solar-tsi-lisird',
    'ocean-ohc-argo-2000m',
    'seaice-arctic-september-nsidc',
  ],
  sources: CATALOG_DATASET_IDS,
  guide: [],
  encyclopedia: [],
  docs: [],
};

const STALE_AGE_THRESHOLD_MONTHS = 4;

export const DataFreshnessBanner: React.FC<DataFreshnessBannerProps> = ({
  currentTab,
  onNavigateSources,
}) => {
  const { language, tr } = useLanguage();
  const [tick, setTick] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [dismissedTabs, setDismissedTabs] = useState<Record<string, boolean>>({});
  const [readyForTab, setReadyForTab] = useState(false);

  useEffect(() => {
    void datasetService.hydrateFromDb();
    const unsub = datasetService.subscribe(() => {
      setTick((n) => n + 1);
    });
    return unsub;
  }, []);

  // Short grace window on tab switch so fast 2026 live feeds do not briefly flash before resolving
  useEffect(() => {
    setReadyForTab(false);
    const timer = setTimeout(() => setReadyForTab(true), 450);
    return () => clearTimeout(timer);
  }, [currentTab]);

  const targetIds = TAB_DATASET_MAP[currentTab] || [];

  const snapshot = useMemo(() => {
    if (targetIds.length === 0) return [];
    return datasetService.getDatasetFreshnessSnapshot(targetIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab, tick]);

  const outdatedItems = useMemo(() => {
    return snapshot
      .filter(
        (item) =>
          item.ageMonths >= STALE_AGE_THRESHOLD_MONTHS ||
          item.status === 'error' ||
          item.status === 'stale_cache' ||
          Boolean(item.lastError)
      )
      .sort((a, b) => b.ageMonths - a.ageMonths);
  }, [snapshot]);

  const handleRetryLive = useCallback(async () => {
    const retryIds = outdatedItems.filter((item) => item.supportsLiveSync).map((i) => i.id);
    if (retryIds.length === 0 || retrying) return;
    setRetrying(true);
    try {
      await Promise.allSettled(retryIds.map((id) => datasetService.getDataset(id, true)));
    } finally {
      setRetrying(false);
    }
  }, [outdatedItems, retrying]);

  if (!readyForTab || targetIds.length === 0 || outdatedItems.length === 0 || dismissedTabs[currentTab]) {
    return null;
  }

  const hasNetworkError = outdatedItems.some(
    (item) => item.status === 'error' || Boolean(item.lastError)
  );
  const canRetryAny = outdatedItems.some((item) => item.supportsLiveSync);
  const maxAge = outdatedItems[0].ageMonths;
  const maxAgeLabel = formatObservationAge(maxAge, language);

  let headline = '';
  let detail = '';

  if (currentTab === 'sources') {
    const oldest = outdatedItems[0];
    headline = tr(
      `${outdatedItems.length} source(s) sur ${snapshot.length} ne sont pas à jour (jusqu’à ${maxAgeLabel}).`,
      `${outdatedItems.length} of ${snapshot.length} sources are not up to date (up to ${maxAgeLabel} old).`
    );
    detail = tr(
      `Observation la plus ancienne : ${oldest.shortName} (${oldest.lastObservationDate}).${
        hasNetworkError ? ' Certains flux distants sont inaccessibles.' : ''
      }`,
      `Oldest observation: ${oldest.shortName} (${oldest.lastObservationDate}).${
        hasNetworkError ? ' Some remote feeds are unavailable.' : ''
      }`
    );
  } else if (outdatedItems.length === 1) {
    const only = outdatedItems[0];
    const ageLabel = formatObservationAge(only.ageMonths, language);
    headline = tr(
      `Source datant de ${ageLabel} — ${only.shortName} (dernière observation : ${only.lastObservationDate || 'archive'}).`,
      `Data is ${ageLabel} old — ${only.shortName} (latest observation: ${only.lastObservationDate || 'archive'}).`
    );
    detail = only.lastError
      ? tr(
          'Flux distant temporairement inaccessible : affichage des observations archivées vérifiées.',
          'Remote feed temporarily unavailable: displaying verified archived observations.'
        )
      : tr(
          'Série scientifique publiée sur cycle annuel ou archivée hors ligne.',
          'Scientific series published on an annual cycle or stored as an offline archive.'
        );
  } else {
    const preview = outdatedItems
      .slice(0, 3)
      .map(
        (item) =>
          `${item.shortName} (${item.lastObservationDate || 'archive'} · ${formatObservationAge(
            item.ageMonths,
            language
          )})`
      )
      .join(', ');
    const extraCount = outdatedItems.length > 3 ? ` +${outdatedItems.length - 3}` : '';
    headline = tr(
      `Sources non à jour sur cet écran (datent jusqu’à ${maxAgeLabel}) : ${preview}${extraCount}.`,
      `Outdated sources on this screen (up to ${maxAgeLabel} old): ${preview}${extraCount}.`
    );
    detail = hasNetworkError
      ? tr(
          'Au moins un flux réseau n’a pas pu être actualisé ; repli sur les archives locales vérifiées.',
          'At least one network feed could not be refreshed; using verified local archives.'
        )
      : tr(
          'Ces indicateurs reposent sur des publications annuelles ou réanalyses consolidées.',
          'These indicators rely on annual releases or consolidated reanalyses.'
        );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-5 rounded-xl border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
        hasNetworkError
          ? 'bg-[#FDF4F1] dark:bg-[#2C1D19] border-[#ECCBC0] dark:border-[#54342B] text-[#8F432C] dark:text-[#E8A58F]'
          : 'bg-[#FBF6EC] dark:bg-[#262015] border-[#E7D8BA] dark:border-[#493D26] text-[#7A5419] dark:text-[#E2BC76]'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {hasNetworkError ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div className="min-w-0 space-y-0.5">
          <p className="font-medium leading-snug">{headline}</p>
          <p className="opacity-85 leading-snug">{detail}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {canRetryAny && (
          <button
            type="button"
            onClick={handleRetryLive}
            disabled={retrying}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-black/25 border border-current/20 hover:bg-white dark:hover:bg-black/40 font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${retrying ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{retrying ? tr('Actualisation…', 'Refreshing…') : tr('Actualiser', 'Retry')}</span>
          </button>
        )}

        {currentTab !== 'sources' && (
          <button
            type="button"
            onClick={onNavigateSources}
            className="px-2.5 py-1 rounded-lg bg-white/60 dark:bg-black/20 border border-current/20 hover:bg-white dark:hover:bg-black/35 font-medium transition-colors cursor-pointer"
          >
            {tr('Voir Sources', 'View Sources')}
          </button>
        )}

        <button
          type="button"
          onClick={() => setDismissedTabs((prev) => ({ ...prev, [currentTab]: true }))}
          aria-label={tr('Masquer ce message pour cet écran', 'Dismiss notice for this screen')}
          className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
