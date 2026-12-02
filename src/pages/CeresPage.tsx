import React, { useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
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
import { useLanguage } from '../context/LanguageContext';
import { getDomainColor } from '../styles/themeTokens';

export const CeresPage: React.FC = () => {
  const { theme } = useTheme();
  const { tr } = useLanguage();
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
        visualId="ceres"
        category={tr('Forçages Radiatifs', 'Radiative Forcings')}
        title={tr('Bilan radiatif CERES (TOA)', 'CERES Radiation Budget (TOA)')}
        description={tr(
          'Mesures spatiales du bilan énergétique au sommet de l’atmosphère : flux solaire entrant, réflexion planétaire, infrarouge sortant et déséquilibre net (EEI).',
          'Spaceborne measurements of Earth’s top-of-atmosphere energy budget: incoming solar flux, planetary reflection, outgoing longwave radiation, and net energy imbalance (EEI).'
        )}
        helpTitle={tr(
          "Bilan énergétique au sommet de l'atmosphère",
          'Top-of-atmosphere energy budget'
        )}
        helpContent={tr(
          "À l'équilibre parfait, l'énergie solaire absorbée est égale à l'énergie infrarouge réémise vers l'espace (flux net = 0 W/m²). Un flux positif signifie que la Terre accumule de la chaleur.",
          'In perfect radiative equilibrium, absorbed solar energy equals outgoing infrared energy emitted to space (net flux = 0 W/m²). A positive flux means Earth is accumulating heat.'
        )}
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
          label={tr('Solaire entrant (SW_in)', 'Incoming solar (SW_in)')}
          accent="ochre"
          value={tr('340,4', '340.4')}
          unit="W/m²"
          sublabel={tr('TSI / 4 (géométrie sphérique)', 'TSI / 4 (spherical geometry)')}
        />
        <MetricCard
          label={tr('Solaire réfléchi (SW_out)', 'Reflected solar (SW_out)')}
          accent="ocean"
          loading={ceresAlbedo.loading}
          value={
            latestAlbedo?.value != null
              ? latestAlbedo.value.toFixed(1)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestAlbedo?.value != null ? 'W/m²' : undefined}
          referenceDate={latestAlbedo?.timestamp}
          sublabel={tr('Albédo nuages & surfaces', 'Cloud & surface albedo')}
        />
        <MetricCard
          label={tr('Infrarouge sortant (OLR)', 'Outgoing longwave (OLR)')}
          accent="terracotta"
          loading={ceresOlr.loading}
          value={
            latestOlr?.value != null
              ? latestOlr.value.toFixed(1)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestOlr?.value != null ? 'W/m²' : undefined}
          referenceDate={latestOlr?.timestamp}
          sublabel={tr('Émission thermique terrestre', 'Earth thermal emission')}
        />
        <MetricCard
          label={tr('Déséquilibre net (EEI)', 'Net energy imbalance (EEI)')}
          accent="forest"
          loading={ceresNet.loading}
          value={
            latestNet?.value != null
              ? `${latestNet.value > 0 ? '+' : ''}${latestNet.value.toFixed(2)}`
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestNet?.value != null ? 'W/m²' : undefined}
          referenceDate={latestNet?.timestamp}
          sublabel="Δ = SW_in − (SW_out + OLR)"
        />
      </section>

      {/* Flux Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] px-1 inline-flex items-center gap-1.5">
          <span>{tr('Composante radiative affichée', 'Displayed radiative component')}</span>
          <HelpTooltip
            title={tr('Composantes du bilan CERES', 'CERES budget components')}
            content={tr(
              'EEI mesure l’énergie nette accumulée par la Terre ; OLR mesure le rayonnement infrarouge émis vers l’espace ; SW_out mesure la lumière solaire réfléchie.',
              'EEI measures net energy retained by Earth; OLR measures outgoing thermal infrared radiation; SW_out measures reflected sunlight.'
            )}
          />
        </span>
        <div className="inline-flex flex-wrap rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] gap-1 text-xs">
          {[
            { id: 'net' as const, label: tr('Déséquilibre net (EEI)', 'Net imbalance (EEI)') },
            { id: 'olr' as const, label: tr('Infrarouge sortant (OLR)', 'Outgoing infrared (OLR)') },
            { id: 'albedo' as const, label: tr('Solaire réfléchi (SW_out)', 'Reflected solar (SW_out)') },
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
        title={tr(
          'Bilan radiatif au sommet de l’atmosphère (TOA) & NASA CERES',
          'Top-of-Atmosphere Radiation Budget (TOA) & NASA CERES'
        )}
        howItWorks={tr(
          'Sélectionnez EEI, OLR ou SW_out ci-dessus pour inspecter chaque flux radiatif satellitaire séparément, puis dépliez la validation croisée avec les flotteurs Argo.',
          'Select EEI, OLR, or SW_out above to inspect each satellite radiative flux individually, then expand the cross-validation with Argo ocean floats.'
        )}
        summary={tr(
          "Les radiomètres spatiaux CERES (Terra, Aqua, Suomi-NPP) quantifient la différence entre l'énergie solaire entrante et l'énergie sortante.",
          'CERES spaceborne radiometers (Terra, Aqua, Suomi-NPP) quantify the difference between incoming solar energy and outgoing energy.'
        )}
        sourceOrg="NASA Langley Research Center (CERES EBAF Ed4.2)"
        methodologyNote="Net = SW_in (340.4 W/m²) − [SW_out (~98.5 W/m²) + LW_out (~240.5 W/m²)]."
        keyTakeaway={tr(
          "Le déséquilibre énergétique positif continu (+0,5 à +1,3 W/m²) alimente l'accumulation de chaleur dans les océans et la fonte de la cryosphère.",
          'The persistent positive energy imbalance (+0.5 to +1.3 W/m²) drives ocean heat accumulation and cryosphere melt.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Validation croisée indépendante : Satellites CERES ↔ Flotteurs Argo',
          'Independent cross-validation: CERES satellites ↔ Argo floats'
        )}
        subtitle={tr(
          'Concordance thermodynamique entre mesures radiométriques spatiales et mesures sous-marines',
          'Thermodynamic agreement between space radiometry and subsurface ocean measurements'
        )}
        icon={<ShieldCheck className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-4 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            {tr(
              'Deux systèmes de mesure physiquement indépendants confirment le même ordre de grandeur du déséquilibre énergétique terrestre :',
              'Two physically independent observing systems confirm the same magnitude of Earth’s energy imbalance:'
            )}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D] space-y-1">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
                {tr('1. Depuis l’espace (NASA CERES)', '1. From space (NASA CERES)')}
              </strong>
              <p className="text-xs">
                {tr(
                  'Radiomètres en orbite mesurant le bilan des photons solaires et infrarouges au sommet de l’atmosphère :',
                  'Orbital radiometers measuring incoming solar and outgoing infrared photons at the top of the atmosphere:'
                )}
              </p>
              <div className="font-mono font-semibold text-[#365C4A] dark:text-[#8CAE96] pt-1">
                {tr('EEI ≈ +0,8 à +1,2 W/m²', 'EEI ≈ +0.8 to +1.2 W/m²')}
              </div>
            </div>
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D] space-y-1">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
                {tr('2. Dans l’océan (Réseau Argo)', '2. In the ocean (Argo network)')}
              </strong>
              <p className="text-xs">
                {tr(
                  'Flotteurs autonomes mesurant la hausse thermique de la colonne d’eau (0–2 000 m) :',
                  'Autonomous floats measuring heat gain across the water column (0–2,000 m):'
                )}
              </p>
              <div className="font-mono font-semibold text-[#3F6F89] dark:text-[#8DC0DA] pt-1">
                {tr('Taux OHC ≈ +0,8 à +0,9 W/m²', 'OHC rate ≈ +0.8 to +0.9 W/m²')}
              </div>
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
