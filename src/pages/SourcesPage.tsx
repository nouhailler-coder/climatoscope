import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Clock,
  Database,
  ExternalLink,
  Radio,
  Search,
  Trash2,
} from 'lucide-react';
import { datasetService } from '../services/dataset-service';
import { dbService } from '../services/db';
import { DatasetMetadata } from '../types/dataset';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import { PageHeader, CollapsiblePanel, EmptyState } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { localizeDatasetMetadata } from '../i18n/datasetTranslations';

type FilterCategory = 'all' | 'live' | 'historical' | 'derived';

export const SourcesPage: React.FC = () => {
  const { language, tr } = useLanguage();
  const [catalog, setCatalog] = useState<DatasetMetadata[]>([]);
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [clearing, setClearing] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const loadData = async () => {
    const list = await datasetService.getAllCatalogMetadata();
    setCatalog(list);
    const cached = await dbService.getAllDatasets();
    setCacheCount(cached.length);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClearCache = async () => {
    setClearing(true);
    await dbService.clearCache();
    await loadData();
    setClearing(false);
    setConfirmClear(false);
  };

  const localizedCatalog = catalog.map((meta) => localizeDatasetMetadata(meta, language));

  const filteredCatalog = localizedCatalog.filter((meta) => {
    if (activeFilter === 'live' && meta.provenanceType !== 'live_feed') return false;
    if (activeFilter === 'historical' && meta.provenanceType !== 'embedded_historical') return false;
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

  const countLive = localizedCatalog.filter((m) => m.provenanceType === 'live_feed').length;
  const countHist = localizedCatalog.filter((m) => m.provenanceType === 'embedded_historical').length;
  const countDerived = localizedCatalog.filter((m) => m.isDerived).length;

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
          'Registre complet des jeux de données : organisme émetteur, date de dernière observation, méthode de récupération et statut de provenance.',
          'Complete dataset registry: issuing institution, latest observation date, retrieval method, and provenance status.'
        )}
        helpTitle={tr('Traçabilité de bout en bout', 'End-to-end provenance')}
        helpContent={tr(
          'Chaque série distingue explicitement les flux réseau en direct (live_feed), les archives historiques embarquées hors ligne (embedded_historical) et les séries dérivées.',
          'Every series explicitly distinguishes live network feeds (live_feed), offline embedded historical archives (embedded_historical), and derived datasets.'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-mono text-[#526059] dark:text-[#B8C4BD] tabular-nums">
              <Database className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
              <span>
                {tr(`Cache : ${cacheCount} jeux`, `Cache: ${cacheCount} sets`)}
              </span>
              <HelpTooltip
                title={tr('Cache local IndexedDB', 'Local IndexedDB Cache')}
                content={tr(
                  'Nombre de jeux de données actuellement enregistrés sur votre appareil pour permettre une consultation instantanée même sans connexion Internet. Vider le cache force un nouveau téléchargement.',
                  'Number of datasets currently stored on your device for instant offline viewing. Clearing the cache forces fresh downloads from official feeds.'
                )}
              />
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={clearing || cacheCount === 0}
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
              label: tr(`En direct (${countLive})`, `Live (${countLive})`),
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
              'Filtrez les séries par origine : flux réseau en direct (live_feed), archives historiques embarquées hors ligne (embedded_historical) ou séries calculées.',
              'Filter datasets by origin: live network feeds (live_feed), offline embedded historical archives (embedded_historical), or derived calculations.'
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
          {filteredCatalog.map((meta) => {
            const status = meta.provenanceType === 'embedded_historical' ? 'embedded_historical' : 'live';
            const lastObs = meta.lastObservationDate || meta.endDate;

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
                    status={status}
                    lastObservationDate={lastObs}
                    retrievedAt={meta.retrievedAt}
                  />
                </div>

                <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                  {meta.description}
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Dernière observation', 'Latest observation')}
                    </span>
                    <strong className="text-sm text-[#365C4A] dark:text-[#8CAE96] block mt-0.5">
                      {lastObs}
                    </strong>
                    <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
                      {meta.startDate} → {lastObs}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Date d’extraction', 'Extraction date')}
                    </span>
                    <strong className="text-sm text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.retrievedAt}
                    </strong>
                    <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
                      {tr('Fréq. :', 'Freq.:')} {getFrequencyLabel(meta.frequency)}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      {tr('Mode de provenance', 'Provenance mode')}
                    </span>
                    <strong className="text-xs font-sans text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.provenanceType === 'live_feed'
                        ? tr('Flux réseau en direct', 'Live network feed')
                        : meta.provenanceType === 'embedded_historical'
                        ? tr('Historique embarqué', 'Embedded historical archive')
                        : tr('Calcul dérivé', 'Derived calculation')}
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
          "ClimatOSCOPE conserve la traçabilité de chaque observation jusqu'aux dépôts publics des instituts scientifiques.",
          'ClimatOSCOPE maintains full traceability of every observation back to public repositories of scientific institutes.'
        )}
        sourceOrg="NASA, NOAA, Berkeley Earth, LASP, SILSO, NSIDC, ECMWF"
        methodologyNote={tr(
          'Séparation stricte entre flux en direct (live_feed), archives historiques vérifiées (embedded_historical) et calculs dérivés (isDerived).',
          'Strict separation between live network feeds (live_feed), verified historical archives (embedded_historical), and derived calculations (isDerived).'
        )}
        keyTakeaway={tr(
          'Toutes les valeurs brutes proviennent de jeux de données ouverts et restent vérifiables à la source.',
          'All raw values come from open scientific datasets and remain independently verifiable at the source.'
        )}
        howItWorks={tr(
          'Filtrez le catalogue par statut (En direct, Historiques, Dérivées), effectuez une recherche par mot-clé, ouvrez les méthodes de calcul ou videz le cache IndexedDB pour forcer un rafraîchissement.',
          'Filter the catalog by status (Live, Historical, Derived), search by keyword, inspect calculation formulas, or clear the IndexedDB cache to force fresh downloads.'
        )}
        defaultOpen={false}
      />
    </div>
  );
};
