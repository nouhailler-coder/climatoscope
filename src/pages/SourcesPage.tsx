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
import { PageHeader, CollapsiblePanel, EmptyState } from '../components/ui';

type FilterCategory = 'all' | 'live' | 'historical' | 'derived';

export const SourcesPage: React.FC = () => {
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

  const filteredCatalog = catalog.filter((meta) => {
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

  const countLive = catalog.filter((m) => m.provenanceType === 'live_feed').length;
  const countHist = catalog.filter((m) => m.provenanceType === 'embedded_historical').length;
  const countDerived = catalog.filter((m) => m.isDerived).length;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Outils & Données"
        title="Sources & traçabilité scientifique"
        description="Registre complet des jeux de données : organisme émetteur, date de dernière observation, méthode de récupération et statut de provenance."
        helpTitle="Traçabilité de bout en bout"
        helpContent="Chaque série distingue explicitement les flux réseau en direct (live_feed), les archives historiques embarquées hors ligne (embedded_historical) et les séries dérivées."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-mono text-[#526059] dark:text-[#B8C4BD] tabular-nums">
              <Database className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
              <span>Cache : {cacheCount} jeux</span>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={clearing || cacheCount === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8EDE9] dark:bg-[#311E19] hover:bg-[#F3DFD8] dark:hover:bg-[#3E2620] text-[#A65339] dark:text-[#E5987F] border border-[#E8CEC6] dark:border-[#54342B] text-xs font-medium transition-colors cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vider le cache</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#F8EDE9] dark:bg-[#311E19] border border-[#E8CEC6] dark:border-[#54342B] rounded-xl px-2.5 py-1 text-xs">
                <span className="text-[#A65339] dark:text-[#E5987F] font-medium">Confirmer ?</span>
                <button
                  type="button"
                  onClick={handleClearCache}
                  disabled={clearing}
                  className="px-2 py-0.5 rounded-md bg-[#B65A40] text-white font-medium cursor-pointer"
                >
                  Oui
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 rounded-md text-[#526059] dark:text-[#B8C4BD] hover:bg-[#FFFFFF] dark:hover:bg-[#1D2522] cursor-pointer"
                >
                  Annuler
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
            { id: 'all' as FilterCategory, label: `Toutes (${catalog.length})`, icon: null },
            {
              id: 'live' as FilterCategory,
              label: `En direct (${countLive})`,
              icon: <Radio className="w-3.5 h-3.5" aria-hidden="true" />,
            },
            {
              id: 'historical' as FilterCategory,
              label: `Historiques (${countHist})`,
              icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
            },
            {
              id: 'derived' as FilterCategory,
              label: `Dérivées (${countDerived})`,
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
        </div>

        <div className="relative min-w-[240px]">
          <Search
            className="w-4 h-4 text-[#78847D] dark:text-[#98A59E] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Filtrer par nom, source ou variable..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Filtrer les sources de données"
            className="w-full bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl pl-9 pr-3 py-2 text-xs text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] dark:placeholder-[#98A59E] focus:outline-none focus:border-[#365C4A]"
          />
        </div>
      </div>

      {/* Catalog List */}
      {filteredCatalog.length === 0 ? (
        <EmptyState
          title="Aucune source correspondante"
          description="Modifiez votre filtre ou votre terme de recherche pour afficher les séries disponibles."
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
                          · Série dérivée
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
                      Dernière observation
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
                      Date d’extraction
                    </span>
                    <strong className="text-sm text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.retrievedAt}
                    </strong>
                    <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
                      Fréq. : {meta.frequency}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      Mode de provenance
                    </span>
                    <strong className="text-xs font-sans text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.provenanceType === 'live_feed'
                        ? 'Flux réseau en direct'
                        : meta.provenanceType === 'embedded_historical'
                        ? 'Historique embarqué'
                        : 'Calcul dérivé'}
                    </strong>
                    <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block truncate">
                      {meta.license || 'Domaine public / Open Data'}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                      Période de référence
                    </span>
                    <strong className="text-xs text-[#26352F] dark:text-[#EDF1EE] block mt-0.5">
                      {meta.baselinePeriod || 'Valeurs directes'}
                    </strong>
                    <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                      Unité : {meta.unit}
                    </span>
                  </div>
                </div>

                {(meta.isDerived || meta.calculationMethod) && (
                  <CollapsiblePanel
                    title="Méthode de calcul et formulation"
                    icon={<Calculator className="w-4 h-4" />}
                    defaultOpen={false}
                  >
                    <p className="text-xs font-mono text-[#526059] dark:text-[#B8C4BD] leading-relaxed pt-1">
                      {meta.calculationMethod ||
                        'Série obtenue par dérivation mathématique et pondération spatio-temporelle.'}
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
                    <span>Dépôt officiel ({meta.source})</span>
                  </a>
                  {meta.methodologyUrl && (
                    <a
                      href={meta.methodologyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Documentation méthodologique</span>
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
        title="Architecture de provenance, Open Data & intégrité"
        summary="ClimatOSCOPE conserve la traçabilité de chaque observation jusqu'aux dépôts publics des instituts scientifiques."
        sourceOrg="NASA, NOAA, Berkeley Earth, LASP, SILSO, NSIDC, ECMWF"
        methodologyNote="Séparation stricte entre flux en direct (live_feed), archives historiques vérifiées (embedded_historical) et calculs dérivés (isDerived)."
        keyTakeaway="Toutes les valeurs brutes proviennent de jeux de données ouverts et restent vérifiables à la source."
        defaultOpen={false}
      />
    </div>
  );
};
