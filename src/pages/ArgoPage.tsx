import React, { useState } from 'react';
import { Download, Info, ShieldCheck } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import {
  PageHeader,
  MetricCard,
  CollapsiblePanel,
  LoadingState,
  ErrorState,
} from '../components/ui';
import { useDataset } from '../hooks/useDataset';
import { exportDatasetToCSV, exportDatasetToJSON } from '../utils/export';
import { formatScientificValue } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';
import { getDomainColor } from '../styles/themeTokens';

export const ArgoPage: React.FC = () => {
  const { theme } = useTheme();
  const oceanColor = getDomainColor('ocean', theme);

  const [depthLayer, setDepthLayer] = useState<'2000m' | '700m'>('2000m');
  const datasetId = depthLayer === '2000m' ? 'ocean-ohc-argo-2000m' : 'ocean-ohc-argo-700m';
  const ocean = useDataset(datasetId);

  const latestOcean =
    ocean.dataset?.data && ocean.dataset.data.length > 0
      ? ocean.dataset.data[ocean.dataset.data.length - 1]
      : undefined;
  const prevOcean =
    ocean.dataset?.data && ocean.dataset.data.length > 1
      ? ocean.dataset.data[ocean.dataset.data.length - 2]
      : undefined;
  const deltaYear =
    latestOcean && prevOcean ? Number((latestOcean.value - prevOcean.value).toFixed(1)) : null;

  const handleExport = (format: 'csv' | 'json') => {
    if (!ocean.dataset) return;
    if (format === 'csv') {
      exportDatasetToCSV(ocean.dataset.metadata, ocean.dataset.data);
    } else {
      exportDatasetToJSON(ocean.dataset.metadata, ocean.dataset.data);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Océans & Cryosphère"
        title="Océans & Contenu thermique (Argo)"
        description="Accumulation d’énergie thermique dans la colonne océanique en Zettajoules (1 ZJ = 10²¹ J), mesurée par le réseau international de flotteurs autonomes Argo et NOAA NCEI."
        helpTitle="Pourquoi 90 % de l'excédent est dans l'océan ?"
        helpContent="L'eau possède une capacité thermique volumique environ 3 300 fois supérieure à celle de l'air, faisant de l'océan le principal réservoir énergétique du système climatique."
        actions={
          <>
            <StatusBadge
              status={ocean.status}
              onRefresh={ocean.refresh}
              lastObservationDate={ocean.dataset?.metadata.lastObservationDate || ocean.dataset?.metadata.endDate}
              retrievedAt={ocean.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={ocean.qualityReport} />
            {ocean.dataset && (
              <div className="inline-flex rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleExport('csv')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#FFFFFF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('json')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#FFFFFF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
                >
                  <span>JSON</span>
                </button>
              </div>
            )}
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label={`Contenu thermique (${depthLayer})`}
          accent="ocean"
          loading={ocean.loading}
          value={
            latestOcean?.value != null
              ? formatScientificValue(latestOcean.value, '', 1)
              : 'Donnée indisponible'
          }
          unit={latestOcean?.value != null ? 'ZJ' : undefined}
          referenceDate={latestOcean?.timestamp}
          trend={
            deltaYear !== null
              ? `${deltaYear > 0 ? '+' : ''}${deltaYear} ZJ sur 1 an`
              : undefined
          }
          sublabel="NOAA NCEI / Argo"
        />
        <MetricCard
          label="Part absorbée par l’océan"
          accent="glacier"
          value="89 – 91"
          unit="%"
          sublabel="Bilan de l'excédent énergétique terrestre"
        />
        <MetricCard
          label="Réseau d’observation"
          accent="sage"
          value="~4 000"
          unit="flotteurs"
          sublabel="Profils autonomes jusqu’à 2 000 m"
        />
      </section>

      {/* Depth Layer Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="px-1">
          <div className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE]">
            Couche bathymétrique
          </div>
          <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
            {depthLayer === '2000m'
              ? 'Flux dynamique in situ (0–2 000 m, réseau Argo & NOAA NCEI)'
              : 'Archive historique embarquée (0–700 m, bathythermographes & Argo)'}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] gap-1 text-xs shrink-0">
          {[
            { id: '2000m' as const, label: '0 – 2 000 m (Flux direct)' },
            { id: '700m' as const, label: '0 – 700 m (Archive)' },
          ].map((item) => {
            const active = depthLayer === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDepthLayer(item.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] shadow-xs'
                    : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {ocean.loading && !ocean.dataset && <LoadingState />}
      {ocean.error && !ocean.dataset && <ErrorState message={ocean.error} onRetry={ocean.refresh} />}
      {ocean.dataset && (
        <TimeSeriesChart
          data={ocean.dataset.data}
          metadata={ocean.dataset.metadata}
          status={ocean.status}
          color={oceanColor}
          showMovingAverageDefault={false}
          baselineZero={true}
        />
      )}

      <ContextualBanner
        screenId="argo_ocean"
        title="Contenu thermique océanique (OHC) & Flotteurs Argo"
        summary="Le réseau international de près de 4 000 flotteurs autonomes Argo mesure en continu la température et la salinité jusqu'à 2 000 mètres de profondeur."
        sourceOrg="NOAA NCEI & Réseau International Argo"
        methodologyNote="Intégration calorifique volumique globale Q = ∭ ρ·Cp·ΔT·dV en Zettajoules par rapport à la moyenne 1981–2010."
        keyTakeaway="Contrairement à la température de l'air soumise aux cycles ENSO, la chaleur océanique croît sans discontinuité, reflétant directement le déséquilibre radiatif terrestre."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Répartition de l’excédent thermique planétaire et rôle de l’océan"
        subtitle="Bilan énergétique par réservoir (océans, cryosphère, continents, atmosphère)"
        icon={<ShieldCheck className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-4 pt-2">
          <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            <Info className="w-4 h-4 inline mr-1.5 text-[#3F6F89] dark:text-[#8DC0DA]" aria-hidden="true" />
            1 Zettajoule (10²¹ J) équivaut à environ 278 milliards de MWh. L’accumulation mesurée depuis 1980 traduit un déséquilibre radiatif net moyen d’environ{' '}
            <strong className="text-[#26352F] dark:text-[#EDF1EE]">+0,8 à +0,9 W/m²</strong> sur l’ensemble de la surface du globe.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center tabular-nums">
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3.5 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
              <div className="text-lg font-semibold text-[#3F6F89] dark:text-[#8DC0DA]">89 – 91 %</div>
              <div className="text-xs font-sans text-[#78847D] dark:text-[#98A59E] mt-0.5">Océans mondiaux</div>
            </div>
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3.5 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
              <div className="text-lg font-semibold text-[#3C748C] dark:text-[#90C7DE]">4 – 5 %</div>
              <div className="text-xs font-sans text-[#78847D] dark:text-[#98A59E] mt-0.5">Cryosphère</div>
            </div>
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3.5 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
              <div className="text-lg font-semibold text-[#365C4A] dark:text-[#8CAE96]">3 – 4 %</div>
              <div className="text-xs font-sans text-[#78847D] dark:text-[#98A59E] mt-0.5">Continents</div>
            </div>
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-3.5 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
              <div className="text-lg font-semibold text-[#8F6420] dark:text-[#DFB468]">~1 %</div>
              <div className="text-xs font-sans text-[#78847D] dark:text-[#98A59E] mt-0.5">Atmosphère</div>
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
