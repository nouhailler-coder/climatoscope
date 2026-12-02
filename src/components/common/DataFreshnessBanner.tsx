import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, RefreshCw, X } from 'lucide-react';
import { NavTab } from './Header';
import {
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
  // SourcesPage already displays full status cards and sync telemetry
  sources: [],
  guide: [],
  encyclopedia: [],
  docs: [],
};

const STALE_AGE_THRESHOLD_MONTHS = 4;
const AUTO_DISMISS_SECONDS = 10;

export const DataFreshnessBanner: React.FC<DataFreshnessBannerProps> = ({
  currentTab,
  onNavigateSources,
}) => {
  const { language, tr } = useLanguage();
  const [tick, setTick] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [dismissedTabs, setDismissedTabs] = useState<Record<string, boolean>>({});
  const [readyForTab, setReadyForTab] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(AUTO_DISMISS_SECONDS);

  useEffect(() => {
    void datasetService.hydrateFromDb();
    const unsub = datasetService.subscribe(() => {
      setTick((n) => n + 1);
    });
    return unsub;
  }, []);

  // Wait briefly after tab navigation so fast 2026 live feeds resolve cleanly first
  useEffect(() => {
    setReadyForTab(false);
    setSecondsLeft(AUTO_DISMISS_SECONDS);
    const timer = setTimeout(() => setReadyForTab(true), 1200);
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
          item.status === 'stale_cache' ||
          Boolean(item.lastError)
      )
      .sort((a, b) => b.ageMonths - a.ageMonths);
  }, [snapshot]);

  const isVisible =
    readyForTab &&
    targetIds.length > 0 &&
    outdatedItems.length > 0 &&
    !dismissedTabs[currentTab];

  // Auto-dismiss smoothly after AUTO_DISMISS_SECONDS (pauses while hovered or retrying)
  useEffect(() => {
    if (!isVisible || isHovered || retrying) return;
    if (secondsLeft <= 0) {
      setDismissedTabs((prev) => ({ ...prev, [currentTab]: true }));
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isVisible, isHovered, retrying, secondsLeft, currentTab]);

  const handleRetryLive = useCallback(async () => {
    const retryIds = outdatedItems.filter((item) => item.supportsLiveSync).map((i) => i.id);
    if (retryIds.length === 0 || retrying) return;
    setRetrying(true);
    setSecondsLeft(AUTO_DISMISS_SECONDS);
    try {
      await Promise.allSettled(retryIds.map((id) => datasetService.getDataset(id, true)));
    } finally {
      setRetrying(false);
    }
  }, [outdatedItems, retrying]);

  const hasNetworkFallback = outdatedItems.some((item) => Boolean(item.lastError));
  const canRetryAny = outdatedItems.some((item) => item.supportsLiveSync);
  const maxAge = outdatedItems[0]?.ageMonths ?? 0;
  const maxAgeLabel = formatObservationAge(maxAge, language);

  let headline = '';
  let explanation = '';

  if (outdatedItems.length === 1) {
    const only = outdatedItems[0];
    const ageLabel = formatObservationAge(only.ageMonths, language);
    headline = tr(
      `Information fraîcheur : ${only.shortName} date de ${ageLabel} (dernier relevé : ${only.lastObservationDate || 'archive'}).`,
      `Data freshness notice: ${only.shortName} is ${ageLabel} old (latest observation: ${only.lastObservationDate || 'archive'}).`
    );
    explanation = only.lastError
      ? tr(
          'Pourquoi ? Le rafraîchissement en direct est temporairement bloqué ou ralenti côté réseau — toutes les analyses restent 100 % utilisables grâce à l’archive scientifique locale vérifiée.',
          'Why? Live network refresh is temporarily unavailable or delayed — all charts and analyses remain 100% functional using the verified local scientific archive.'
        )
      : tr(
          'Pourquoi ? Cet indicateur est publié par les instituts scientifiques sur un cycle annuel ou sous forme de réanalyse consolidée (les valeurs 2026 ne sont finalisées qu’en début d’année suivante) — l’outil fonctionne normalement.',
          'Why? This indicator is released on an annual consolidation cycle (2026 figures are finalized early next year) or as a curated scientific archive — the application works normally.'
        );
  } else if (outdatedItems.length > 1) {
    const preview = outdatedItems
      .slice(0, 2)
      .map(
        (item) =>
          `${item.shortName} (${item.lastObservationDate || 'archive'} · ${formatObservationAge(
            item.ageMonths,
            language
          )})`
      )
      .join(', ');
    const extraCount = outdatedItems.length > 2 ? ` +${outdatedItems.length - 2}` : '';
    headline = tr(
      `Information fraîcheur (jusqu’à ${maxAgeLabel}) : ${preview}${extraCount}.`,
      `Data freshness notice (up to ${maxAgeLabel} old): ${preview}${extraCount}.`
    );
    explanation = hasNetworkFallback
      ? tr(
          'Pourquoi ? Certains flux réseau ne se sont pas actualisés et d’autres séries sont publiées annuellement après clôture de l’année ; toutes les fonctionnalités restent pleinement opérationnelles sur les données scientifiques vérifiées.',
          'Why? Some live feeds could not refresh right now and annual datasets are only published after year-end; every feature remains fully operational on verified scientific records.'
        )
      : tr(
          'Pourquoi ? Plusieurs séries climatiques sont consolidées à l’échelle annuelle (2025) ou avec un délai officiel de validation de quelques mois par les observatoires (NOAA, Berkeley Earth, ECMWF) — l’application reste pleinement utilisable.',
          'Why? Several climate series are consolidated annually (2025) or carry an official multi-month validation lag from observatories (NOAA, Berkeley Earth, ECMWF) — the app remains fully usable.'
        );
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`freshness-${currentTab}`}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          role="status"
          aria-live="polite"
          className="mb-5 relative overflow-hidden rounded-xl border bg-[#FBF7EE] dark:bg-[#231E15] border-[#E6DAC2] dark:border-[#423824] text-[#6E4F1D] dark:text-[#DFBE82] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <Clock className="w-4 h-4 shrink-0 mt-0.5 opacity-85" aria-hidden="true" />
            <div className="min-w-0 space-y-0.5">
              <p className="font-medium leading-snug">{headline}</p>
              <p className="opacity-85 leading-snug">{explanation}</p>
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

            <button
              type="button"
              onClick={onNavigateSources}
              className="px-2.5 py-1 rounded-lg bg-white/60 dark:bg-black/20 border border-current/20 hover:bg-white dark:hover:bg-black/35 font-medium transition-colors cursor-pointer"
            >
              {tr('Voir Sources', 'View Sources')}
            </button>

            <button
              type="button"
              onClick={() => setDismissedTabs((prev) => ({ ...prev, [currentTab]: true }))}
              aria-label={tr('Fermer ce message', 'Dismiss notice')}
              title={tr(`Fermeture automatique dans ${secondsLeft} s`, `Auto-hides in ${secondsLeft}s`)}
              className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Subtle auto-dismiss countdown indicator */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] bg-[#C89D4C]/55 dark:bg-[#DFBE82]/45 transition-all duration-1000 ease-linear"
            style={{ width: `${Math.max(0, (secondsLeft / AUTO_DISMISS_SECONDS) * 100)}%` }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
