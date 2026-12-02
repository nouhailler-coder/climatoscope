import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  Radio,
  RefreshCw,
  Search,
  Server,
  Trash2,
} from 'lucide-react';
import { CatalogEntry, datasetService } from '../services/dataset-service';
import { dbService } from '../services/db';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import { PageHeader, CollapsiblePanel, EmptyState } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { localizeDatasetMetadata } from '../i18n/datasetTranslations';

type FilterCategory = 'all' | 'live' | 'historical' | 'derived';

function formatExtractionTimestamp(iso: string | undefined, language: 'fr' | 'en'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(language === 'en' ? 'en-US' : 'fr-FR', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SourcesPage: React.FC = () => {
  const { language, tr } = useLanguage();
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [clearing, setClearing] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [refreshingAll, setRefreshingAll] = useState<boolean>(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState<{ done: number; total: number } | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const mountedRef = useRef<boolean>(true);

  const loadSnapshot = useCallback(async (): Promise<CatalogEntry[]> => {
    const [list, cached] = await Promise.all([
      datasetService.getAllCatalogStatuses(),
      dbService.getAllDatasets(),
    ]);
    if (mountedRef.current) {
      setCatalog(list);
      setCacheCount(cached.length);
    }
    return list;
  }, []);

  const syncFeeds = useCallback(
    async (forceRefresh: boolean) => {
      if (mountedRef.current) {
        setRefreshingAll(true);
        setSyncProgress(null);
      }
      try {
        await datasetService.refreshCatalogMetadata({
          forceRefresh,
          onProgress: (done, total) => {
            if (!mountedRef.current) return;
            setSyncProgress({ done, total });
            // Incrementally update cards as live 2026 observations resolve
            if (done % 3 === 0 || done === total) {
              void loadSnapshot();
            }
          },
        });
      } finally {
        await loadSnapshot();
        if (mountedRef.current) {
          setRefreshingAll(false);
          setSyncProgress(null);
        }
      }
    },
    [loadSnapshot]
  );

  useEffect(() => {
    mountedRef.current = true;
    void (async () => {
      const initial = await loadSnapshot();
      const needsInitialSync = initial.some(
        (entry) =>
          entry.supportsLiveSync &&
          (entry.status === 'embedded_historical' || entry.status === 'stale_cache' || entry.status === 'error')
      );
      if (needsInitialSync && mountedRef.current) {
        await syncFeeds(false);
      }
    })();

    return () => {
      mountedRef.current = false;
    };
  }, [loadSnapshot, syncFeeds]);

  const handleRefreshAll = async () => {
    if (refreshingAll) return;
    await syncFeeds(true);
  };

  const handleRefreshOne = async (datasetId: string) => {
    if (refreshingAll || refreshingId) return;
    setRefreshingId(datasetId);
    try {
      await datasetService.getDataset(datasetId, true);
      await loadSnapshot();
    } finally {
      if (mountedRef.current) {
        setRefreshingId(null);
      }
    }
  };

  const handleClearCache = async () => {
    setClearing(true);
    await datasetService.clearAllCaches();
    await loadSnapshot();
    setClearing(false);
    setConfirmClear(false);
  };

  const localizedCatalog = catalog.map((entry) => ({
    ...entry,
    metadata: localizeDatasetMetadata(entry.metadata, language),
  }));

  const filteredCatalog = localizedCatalog.filter((entry) => {
    const meta = entry.metadata;
    if (activeFilter === 'live' && !entry.supportsLiveSync) return false;
    if (activeFilter === 'historical' && entry.supportsLiveSync) return false;
    if (activeFilter === 'derived' && !meta.isDerived) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        meta.name.toLowerCase().includes(q) ||
        meta.source.toLowerCase().includes(q) ||
        meta.organization.toLowerCase().includes(q) ||
        meta.variable.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const countLiveCapable = localizedCatalog.filter((e) => e.supportsLiveSync).length;
  const countLiveSynced = localizedCatalog.filter(
    (e) => e.supportsLiveSync && (e.status === 'live' || e.status === 'recent_cache')
  ).length;
  const countHist = localizedCatalog.filter((e) => !e.supportsLiveSync).length;
  const countDerived = localizedCatalog.filter((e) => e.metadata.isDerived).length;

  const latestObservationAcrossAll = localizedCatalog.reduce<string>((latest, entry) => {
    const obs = entry.metadata.lastObservationDate || entry.metadata.endDate || '';
    return obs > latest ? obs : latest;
  }, '');

  const getFrequencyLabel = (freq: string) => {
    if (freq === 'annual') return tr('annuelle', 'annual');
    if (freq === 'monthly') return tr('mensuelle', 'monthly');
    if (freq === 'daily') return tr('quotidienne', 'daily');
    return freq;
  };

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="sources"
        category={tr('Outils & Données', 'Tools & Data')}
        title={tr('Sources & traçabilité scientifique', 'Sources & Scientific Provenance')}
        description={tr(
          'Registre complet des jeux de données : organisme émetteur, date de dernière observation synchronisée en direct via le proxy serveur et statut de provenance.',
          'Complete dataset registry: issuing institution, latest observation date synchronized live via the server proxy, and provenance status.'
        )}
        helpTitle={tr('Traçabilité de bout en bout', 'End-to-end provenance')}
        helpContent={tr(
          'Les flux réseau en direct sont interrogés via le proxy serveur (/api/climate-proxy) afin de contourner les blocages CORS des dépôts NOAA, NASA, LASP et NSIDC et d’afficher les dernières observations disponibles (2026).',
          'Live feeds are queried through the server-side proxy (/api/climate-proxy) to bypass browser CORS restrictions on NOAA, NASA, LASP, and NSIDC repositories and display the latest available observations (2026).'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={refreshingAll || clearing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#5E8F74] text-white dark:text-[#111614] text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshingAll ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {refreshingAll
                  ? syncProgress
                    ? tr(
                        `Synchronisation (${syncProgress.done}/${syncProgress.total})…`,
                        `Syncing (${syncProgress.done}/${syncProgress.total})…`
                      )
                    : tr('Synchronisation en cours…', 'Syncing live feeds…')
                  : tr('Actualiser les flux en direct', 'Refresh live feeds')}
              </span>
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-mono text-[#526059] dark:text-[#B8C4BD] tabular-nums">
              <Database className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
              <span>{tr(`Cache : ${cacheCount} jeux`, `Cache: ${cacheCount} sets`)}</span>
              <HelpTooltip
                title={tr('Cache local IndexedDB', 'Local IndexedDB Cache')}
                content={tr(
                  'Nombre de jeux de données synchronisés et enregistrés sur votre appareil pour une consultation hors ligne instantanée.',
                  'Number of synchronized datasets stored locally for instant offline access.'
                )}
              />
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={clearing || refreshingAll || cacheCount === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8EDE9] dark:bg-[#311E19] hover:bg-[#F3DFD8] dark:hover:bg-[#3E2620] text-[#A65339] dark:text-[#E5987F] border border-[#E8CEC6] dark:border-[#54342B] text-xs font-medium transition-colors cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Vider le cache', 'Clear cache')}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#F8EDE9] dark:bg-[#311E19] border border-[#E8CEC6] dark:border-[#54342B] rounded-xl px-2.5 py-1 text-xs">
                <span className="text-[#A65339] dark:text-[#E5987F] font-medium">
                  {tr('Confirmer ?', 'Confirm?')}
                </span>
                <button
                  type="button"
                  onClick={handleClearCache}
                  disabled={clearing}
                  className="px-2 py-0.5 rounded-md bg-[#B65A40] text-white font-medium cursor-pointer"
                >
                  {tr('Oui', 'Yes')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 rounded-md text-[#526059] dark:text-[#B8C4BD] hover:bg-[#FFFFFF] dark:hover:bg-[#1D2522] cursor-pointer"
                >
                  {tr('Annuler', 'Cancel')}
                </button>
              </div>
            )}
          </div>
        }
      />

      {/* Live Proxy & Sync Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#EAF2EE] dark:bg-[#1C2D24] text-[#365C4A] dark:text-[#8CAE96]">
            <Server className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-[#78847D] dark:text-[#98A59E] block">
              {tr('Relais proxy serveur', 'Server-side proxy relay')}
            </span>
            <strong className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
              {tr(
                `${countLiveSynced} / ${countLiveCapable} flux synchronisés`,
                `${countLiveSynced} / ${countLiveCapable} feeds synced`
              )}
            </strong>
            <span className="text-xs text-[#526059] dark:text-[#98A59E] block mt-0.5">
              {tr('Contournement CORS sécurisé via /api/climate-proxy', 'CORS-free relay via /api/climate-proxy')}
            </span>
          </div>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#EAF2F5] dark:bg-[#1A2830] text-[#456D82] dark:text-[#86B3CB]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-[#78847D] dark:text-[#98A59E] block">
              {tr('Observation la plus récente', 'Latest observation in registry')}
            </span>
            <strong className="text-sm font-mono font-semibold text-[#365C4A] dark:text-[#8CAE96] block mt-0.5 tabular-nums">
              {latestObservationAcrossAll || '—'}
            </strong>
            <span className="text-xs text-[#526059] dark:text-[#98A59E] block mt-0.5">
              {tr('Horodatage réel extrait des flux officiels', 'Real timestamp parsed from official feeds')}
            </span>
          </div>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#F0F3EF] dark:bg-[#222926] text-[#5C6962] dark:text-[#B1BDB6]">
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-[#78847D] dark:text-[#98A59E] block">
              {tr('Couverture du catalogue', 'Catalog composition')}
            </span>
            <strong className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
              {tr(
                `${localizedCatalog.length} séries scientifiques`,
                `${localizedCatalog.length} scientific series`
              )}
            </strong>
            <span className="text-xs text-[#526059] dark:text-[#98A59E] block mt-0.5">
              {tr(
                `${countLiveCapable} flux directs · ${countHist} archives`,
                `${countLiveCapable} live feeds · ${countHist} archives`
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 text-xs">
          {[
            {
              id: 'all' as FilterCategory,
              label: tr(`Toutes (${localizedCatalog.length})`, `All (${localizedCatalog.length})`),
              icon: null,
            },
            {
              id: 'live' as FilterCategory,
              label: tr(`En direct (${countLiveCapable})`, `Live feeds (${countLiveCapable})`),
              icon: <Radio className="w-3.5 h-3.5" aria-hidden="true" />,
            },
            {
              id: 'historical' as FilterCategory,
              label: tr(`Historiques (${countHist})`, `Historical (${countHist})`),
              icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
            },
            {
              id: 'derived' as FilterCategory,
              label: tr(`Dérivées (${countDerived})`, `Derived (${countDerived})`),
              icon: <Calculator className="w-3.5 h-3.5" aria-hidden="true" />,
            },
          ].map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors font-medium cursor-pointer ${
                  active
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                {f.icon}
                <span>{f.label}</span>
              </button>
            );
          })}
          <HelpTooltip
            title={tr('Filtres de provenance', 'Provenance filters')}
            content={tr(
              'Filtrez les séries par origine : flux réseau en direct, archives historiques embarquées hors ligne ou séries calculées.',
              'Filter datasets by origin: live network feeds, offline embedded historical archives, or derived calculations.'
            )}
          />
        </div>

        <div className="flex items-center gap-2 min-w-[240px]">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#78847D] dark:text-[#98A59E] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={tr(
                'Filtrer par nom, source ou variable...',
                'Filter by name, source, or variable...'
              )}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={tr('Filtrer les sources de données', 'Filter data sources')}
              className="w-full bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl pl-9 pr-3 py-2 text-xs text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] dark:placeholder-[#98A59E] focus:outline-none focus:border-[#365C4A]"
            />
          </div>
          <HelpTooltip
            title={tr('Recherche dans le registre', 'Registry search')}
            content={tr(
              'Recherchez instantanément par organisme (NASA, NOAA, NSIDC), nom de série ou symbole physique (CO2, TSI, OHC).',
              'Search instantly by institution (NASA, NOAA, NSIDC), dataset title, or physical variable symbol (CO2, TSI, OHC).'
            )}
          />
        </div>
      </div>

      {/* Catalog List */}
      {filteredCatalog.length === 0 ? (
        <EmptyState
          title={tr('Aucune source correspondante', 'No matching sources')}
          description={tr(
            'Modifiez votre filtre ou votre terme de recherche pour afficher les séries disponibles.',
            'Adjust your filter or search query to view available datasets.'
          )}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filteredCatalog.map((entry) => {
            const meta = entry.metadata;
            const lastObs = meta.lastObservationDate || meta.endDate;
            const effectiveStatus = refreshingId === meta.id ? 'syncing' : entry.status;

            return (
              <article
                key={meta.id}
                className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-[#F0F3EF] dark:border-[#26302B]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                        {meta.name}
                      </h3>
                      <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                        ({meta.variableSymbol})
                      </span>
                      {meta.isDerived && (
                        <span className="text-[11px] font-medium text-[#3F6F89] dark:text-[#8DC0DA]">
                          · {tr('Série dérivée', 'Derived series')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#365C4A] dark:text-[#8CAE96] font-medium">
                      {meta.organization} · {meta.source}
                    </p>
                  </div>

                  <StatusBadge
                    status={effectiveStatus}
                    lastObservationDate={lastObs}
                    retrievedAt={meta.retrievedAt}
                    lastUpdated={entry.lastUpdated}
                    allowRefreshWhenFallback={entry.supportsLiveSync}
                    onRefresh={entry.supportsLiveSync ? () => handleRefreshOne(meta.id) : undefined}
                  />
                </div>

                <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                  {meta.description}
                </p>

                {entry.lastError && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#FBF7EE] dark:bg-[#231E15] border border-[#E6DAC2] dark:border-[#423824] px-3 py-2 text-xs text-[#6E4F1D] dark:text-[#DFBE82]">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {tr(
                        `Rafraîchissement en direct momentanément indisponible (${entry.lastError}) — l’application reste pleinement utilisable avec les observations scientifiques archivées vérifiées.`,
                        `Live refresh temporarily unavailable (${entry.lastError}) — the application remains fully usable with verified archived scientific observations.`
                      )}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Dernière observation', 'Latest observation')}
                    </span>
                    <strong className="text-sm text-[#365C4A] dark:text-[#8CAE96] block mt-0.5">
                      {lastObs}
                    </strong>
                    <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
                      {meta.startDate} → {lastObs} ({entry.pointCount} pts)
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Date d’extraction', 'Extraction date')}
                    </span>
                    <strong
                      className="text-xs font-sans text-[#26352F] dark:text-[#EDF1EE] block mt-1"
                      title={meta.retrievedAt}
                    >
                      {formatExtractionTimestamp(meta.retrievedAt, language)}
                    </strong>
                    <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block mt-0.5">
                      {tr('Fréq. :', 'Freq.:')} {getFrequencyLabel(meta.frequency)}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Mode de provenance', 'Provenance mode')}
                    </span>
                    <strong className="text-xs font-sans text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {entry.status === 'live' || entry.status === 'recent_cache'
                        ? tr('Flux en direct via proxy', 'Live feed via proxy')
                        : entry.status === 'stale_cache'
                        ? tr('Cache local à actualiser', 'Local cache (stale)')
                        : meta.provenanceType === 'derived'
                        ? tr('Calcul dérivé', 'Derived calculation')
                        : tr('Historique embarqué', 'Embedded historical archive')}
                    </strong>
                    <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block truncate">
                      {meta.license || tr('Domaine public / Open Data', 'Public Domain / Open Data')}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Période de référence', 'Baseline period')}
                    </span>
                    <strong className="text-xs text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.baselinePeriod || tr('Valeurs directes', 'Direct values')}
                    </strong>
                    <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                      {tr('Unité :', 'Unit:')} {meta.unit}
                    </span>
                  </div>
                </div>

                {(meta.isDerived || meta.calculationMethod) && (
                  <CollapsiblePanel
                    title={tr('Méthode de calcul et formulation', 'Calculation & formulation method')}
                    icon={<Calculator className="w-4 h-4" />}
                    defaultOpen={false}
                  >
                    <p className="text-xs font-mono text-[#526059] dark:text-[#B8C4BD] leading-relaxed pt-1">
                      {meta.calculationMethod ||
                        tr(
                          'Série obtenue par dérivation mathématique et pondération spatio-temporelle.',
                          'Series computed via mathematical derivation and spatiotemporal weighting.'
                        )}
                    </p>
                  </CollapsiblePanel>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  <a
                    href={meta.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {tr(`Dépôt officiel (${meta.source})`, `Official repository (${meta.source})`)}
                    </span>
                  </a>
                  {meta.methodologyUrl && (
                    <a
                      href={meta.methodologyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr('Documentation méthodologique', 'Methodology documentation')}</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ContextualBanner
        screenId="sources_catalog"
        title={tr(
          'Architecture de provenance, Open Data & intégrité',
          'Provenance Architecture, Open Data & Integrity'
        )}
        summary={tr(
          "ClimatOSCOPE conserve la traçabilité de chaque observation jusqu'aux dépôts publics des instituts scientifiques via un proxy serveur dédié.",
          'ClimatOSCOPE maintains full traceability of every observation back to public repositories of scientific institutes via a dedicated server proxy.'
        )}
        sourceOrg="NASA, NOAA, Berkeley Earth, LASP, SILSO, NSIDC, ECMWF"
        methodologyNote={tr(
          'Séparation stricte entre flux en direct via proxy, cache local IndexedDB, archives historiques vérifiées et calculs dérivés.',
          'Strict separation between live proxy feeds, local IndexedDB cache, verified historical archives, and derived calculations.'
        )}
        keyTakeaway={tr(
          'Toutes les valeurs brutes proviennent de jeux de données ouverts et restent vérifiables à la source.',
          'All raw values come from open scientific datasets and remain independently verifiable at the source.'
        )}
        howItWorks={tr(
          'Cliquez sur « Actualiser les flux en direct » (ou sur l’icône d’une carte) pour interroger les dépôts NOAA/NASA/NSIDC/LASP 2026 via /api/climate-proxy et mettre à jour le cache local.',
          'Click "Refresh live feeds" (or a card refresh icon) to query 2026 NOAA/NASA/NSIDC/LASP repositories through /api/climate-proxy and update the local cache.'
        )}
        defaultOpen={false}
      />
    </div>
  );
};
