import React, { useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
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
import { useTheme } from '../context/ThemeContext';
import { getDomainColor } from '../styles/themeTokens';

export const CeresPage: React.FC = () => {
  const { theme } = useTheme();
  const [selectedFlux, setSelectedFlux] = useState<'net' | 'olr' | 'albedo'>('net');

  const datasetId =
    selectedFlux === 'net'
      ? 'energy-ceres-net-toa'
      : selectedFlux === 'olr'
      ? 'energy-ceres-olr-toa'
      : 'energy-ceres-albedo-toa';

  const ceres = useDataset(datasetId);
  const ceresOlr = useDataset('energy-ceres-olr-toa');
  const ceresAlbedo = useDataset('energy-ceres-albedo-toa');
  const ceresNet = useDataset('energy-ceres-net-toa');

  const handleExport = (format: 'csv' | 'json') => {
    if (!ceres.dataset) return;
    if (format === 'csv') {
      exportDatasetToCSV(ceres.dataset.metadata, ceres.dataset.data);
    } else {
      exportDatasetToJSON(ceres.dataset.metadata, ceres.dataset.data);
    }
  };

  const latestNet = ceresNet.dataset?.data[ceresNet.dataset.data.length - 1];
  const latestOlr = ceresOlr.dataset?.data[ceresOlr.dataset.data.length - 1];
  const latestAlbedo = ceresAlbedo.dataset?.data[ceresAlbedo.dataset.data.length - 1];

  const chartColor =
    selectedFlux === 'net'
      ? getDomainColor('gases', theme)
      : selectedFlux === 'olr'
      ? getDomainColor('temperature', theme)
      : getDomainColor('ocean', theme);

  return (
    <div className="space-y-8">
      <PageHeader
        category="Forçages Radiatifs"
        title="Bilan radiatif CERES (TOA)"
        description="Mesures spatiales du bilan énergétique au sommet de l’atmosphère : flux solaire entrant, réflexion planétaire, infrarouge sortant et déséquilibre net (EEI)."
        helpTitle="Bilan énergétique au sommet de l'atmosphère"
        helpContent="À l'équilibre parfait, l'énergie solaire absorbée est égale à l'énergie infrarouge réémise vers l'espace (flux net = 0 W/m²). Un flux positif signifie que la Terre accumule de la chaleur."
        actions={
          <>
            <StatusBadge
              status={ceres.status}
              onRefresh={ceres.refresh}
              lastObservationDate={ceres.dataset?.metadata.lastObservationDate || ceres.dataset?.metadata.endDate}
              retrievedAt={ceres.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={ceres.qualityReport} />
            {ceres.dataset && (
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

      {/* TOA Energy Flow 4-Card Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Solaire entrant (SW_in)"
          accent="ochre"
          value="340,4"
          unit="W/m²"
          sublabel="TSI / 4 (géométrie sphérique)"
        />
        <MetricCard
          label="Solaire réfléchi (SW_out)"
          accent="ocean"
          loading={ceresAlbedo.loading}
          value={latestAlbedo?.value != null ? latestAlbedo.value.toFixed(1) : 'Donnée indisponible'}
          unit={latestAlbedo?.value != null ? 'W/m²' : undefined}
          referenceDate={latestAlbedo?.timestamp}
          sublabel="Albédo nuages & surfaces"
        />
        <MetricCard
          label="Infrarouge sortant (OLR)"
          accent="terracotta"
          loading={ceresOlr.loading}
          value={latestOlr?.value != null ? latestOlr.value.toFixed(1) : 'Donnée indisponible'}
          unit={latestOlr?.value != null ? 'W/m²' : undefined}
          referenceDate={latestOlr?.timestamp}
          sublabel="Émission thermique terrestre"
        />
        <MetricCard
          label="Déséquilibre net (EEI)"
          accent="forest"
          loading={ceresNet.loading}
          value={
            latestNet?.value != null
              ? `${latestNet.value > 0 ? '+' : ''}${latestNet.value.toFixed(2)}`
              : 'Donnée indisponible'
          }
          unit={latestNet?.value != null ? 'W/m²' : undefined}
          referenceDate={latestNet?.timestamp}
          sublabel="Δ = SW_in − (SW_out + OLR)"
        />
      </section>

      {/* Flux Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] px-1">
          Composante radiative affichée
        </span>
        <div className="inline-flex flex-wrap rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] gap-1 text-xs">
          {[
            { id: 'net' as const, label: 'Déséquilibre net (EEI)' },
            { id: 'olr' as const, label: 'Infrarouge sortant (OLR)' },
            { id: 'albedo' as const, label: 'Solaire réfléchi (SW_out)' },
          ].map((item) => {
            const active = selectedFlux === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedFlux(item.id)}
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

      {ceres.loading && !ceres.dataset && <LoadingState />}
      {ceres.error && !ceres.dataset && <ErrorState message={ceres.error} onRetry={ceres.refresh} />}
      {ceres.dataset && (
        <TimeSeriesChart
          data={ceres.dataset.data}
          metadata={ceres.dataset.metadata}
          status={ceres.status}
          color={chartColor}
          showMovingAverageDefault={false}
          baselineZero={selectedFlux === 'net'}
        />
      )}

      <ContextualBanner
        screenId="ceres_radiation"
        title="Bilan radiatif au sommet de l’atmosphère (TOA) & NASA CERES"
        summary="Les radiomètres spatiaux CERES (Terra, Aqua, Suomi-NPP) quantifient la différence entre l'énergie solaire entrante et l'énergie sortante."
        sourceOrg="NASA Langley Research Center (CERES EBAF Ed4.2)"
        methodologyNote="Net = SW_in (340,4 W/m²) − [SW_out (~98,5 W/m²) + LW_out (~240,5 W/m²)]."
        keyTakeaway="Le déséquilibre énergétique positif continu (+0,5 à +1,3 W/m²) alimente l'accumulation de chaleur dans les océans et la fonte de la cryosphère."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Validation croisée indépendante : Satellites CERES ↔ Flotteurs Argo"
        subtitle="Concordance thermodynamique entre mesures radiométriques spatiales et mesures sous-marines"
        icon={<ShieldCheck className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-4 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            Deux systèmes de mesure physiquement indépendants confirment le même ordre de grandeur du déséquilibre énergétique terrestre :
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D] space-y-1">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
                1. Depuis l’espace (NASA CERES)
              </strong>
              <p className="text-xs">
                Radiomètres en orbite mesurant le bilan des photons solaires et infrarouges au sommet de l’atmosphère :
              </p>
              <div className="font-mono font-semibold text-[#365C4A] dark:text-[#8CAE96] pt-1">
                EEI ≈ +0,8 à +1,2 W/m²
              </div>
            </div>
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D] space-y-1">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
                2. Dans l’océan (Réseau Argo)
              </strong>
              <p className="text-xs">
                Flotteurs autonomes mesurant la hausse thermique de la colonne d’eau (0–2 000 m) :
              </p>
              <div className="font-mono font-semibold text-[#3F6F89] dark:text-[#8DC0DA] pt-1">
                Taux OHC ≈ +0,8 à +0,9 W/m²
              </div>
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
