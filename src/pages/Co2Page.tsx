import React, { useMemo, useState } from 'react';
import { Download, Calculator, ShieldCheck, Layers, SlidersHorizontal } from 'lucide-react';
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
import { formatScientificValue } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getDomainColor } from '../styles/themeTokens';

type GhgTab = 'co2' | 'ch4' | 'n2o' | 'aggi' | 'summary';

interface GasProfile {
  id: string;
  symbol: string;
  name: string;
  nameEn: string;
  unit: string;
  preindustrial: number;
  fallbackCurrent: number;
  lifetime: string;
  lifetimeEn: string;
  gwp20: number;
  gwp100: number;
  radiativeForcingWm2: number;
}

const GAS_PROFILES: Record<'co2' | 'ch4' | 'n2o', GasProfile> = {
  co2: {
    id: 'co2',
    symbol: 'CO₂',
    name: 'Dioxyde de carbone',
    nameEn: 'Carbon dioxide',
    unit: 'ppm',
    preindustrial: 280,
    fallbackCurrent: 427,
    lifetime: 'Multi-séculaire (> 100 à 1 000 ans)',
    lifetimeEn: 'Multi-century (> 100 to 1,000 yrs)',
    gwp20: 1,
    gwp100: 1,
    radiativeForcingWm2: 2.23,
  },
  ch4: {
    id: 'ch4',
    symbol: 'CH₄',
    name: 'Méthane atmosphérique',
    nameEn: 'Atmospheric methane',
    unit: 'ppb',
    preindustrial: 722,
    fallbackCurrent: 1978,
    lifetime: 'Court (~9 à 11,8 ans)',
    lifetimeEn: 'Short (~9 to 11.8 yrs)',
    gwp20: 84,
    gwp100: 28,
    radiativeForcingWm2: 0.54,
  },
  n2o: {
    id: 'n2o',
    symbol: 'N₂O',
    name: 'Protoxyde d’azote',
    nameEn: 'Nitrous oxide',
    unit: 'ppb',
    preindustrial: 270,
    fallbackCurrent: 340,
    lifetime: 'Long (~114 à 120 ans)',
    lifetimeEn: 'Long (~114 to 120 yrs)',
    gwp20: 264,
    gwp100: 273,
    radiativeForcingWm2: 0.22,
  },
};

export const Co2Page: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const [activeTab, setActiveTab] = useState<GhgTab>('co2');
  const [ch4CutPercent, setCh4CutPercent] = useState<number>(30);

  const co2 = useDataset('co2-noaa-mauna-loa');
  const ch4 = useDataset('ghg-ch4-noaa');
  const n2o = useDataset('ghg-n2o-noaa');
  const aggi = useDataset('ghg-aggi-noaa');

  const latestCo2Point =
    co2.dataset?.data && co2.dataset.data.length > 0
      ? co2.dataset.data[co2.dataset.data.length - 1]
      : undefined;
  const latestCh4Point =
    ch4.dataset?.data && ch4.dataset.data.length > 0
      ? ch4.dataset.data[ch4.dataset.data.length - 1]
      : undefined;
  const latestN2oPoint =
    n2o.dataset?.data && n2o.dataset.data.length > 0
      ? n2o.dataset.data[n2o.dataset.data.length - 1]
      : undefined;
  const latestAggiPoint =
    aggi.dataset?.data && aggi.dataset.data.length > 0
      ? aggi.dataset.data[aggi.dataset.data.length - 1]
      : undefined;

  const co2IncreasePercent =
    latestCo2Point?.value != null
      ? Number((((latestCo2Point.value - 280) / 280) * 100).toFixed(1))
      : null;
  const co2DirectForcing =
    latestCo2Point?.value != null
      ? Number((5.35 * Math.log(latestCo2Point.value / 280)).toFixed(2))
      : null;

  const ch4IncreasePercent =
    latestCh4Point?.value != null ? Math.round(((latestCh4Point.value - 722) / 722) * 100) : null;
  const n2oIncreasePercent =
    latestN2oPoint?.value != null ? Math.round(((latestN2oPoint.value - 270) / 270) * 100) : null;
  const aggiPercentOver1990 =
    latestAggiPoint?.value != null ? Math.round((latestAggiPoint.value - 1) * 100) : null;

  const currentActiveDataset = useMemo(() => {
    if (activeTab === 'ch4') return ch4;
    if (activeTab === 'n2o') return n2o;
    if (activeTab === 'aggi') return aggi;
    return co2;
  }, [activeTab, co2, ch4, n2o, aggi]);

  const handleExport = (format: 'csv' | 'json') => {
    if (!currentActiveDataset.dataset) return;
    if (format === 'csv') {
      exportDatasetToCSV(currentActiveDataset.dataset.metadata, currentActiveDataset.dataset.data);
    } else {
      exportDatasetToJSON(currentActiveDataset.dataset.metadata, currentActiveDataset.dataset.data);
    }
  };

  const simResults = useMemo(() => {
    const avoidedForcingWm2 = Number((0.9 * (ch4CutPercent / 100) * 0.75).toFixed(3));
    const avoidedWarmingC = Number((avoidedForcingWm2 * 0.45).toFixed(2));
    return { avoidedForcingWm2, avoidedWarmingC };
  }, [ch4CutPercent]);

  const gasColor = getDomainColor('gases', theme);
  const ch4Color = getDomainColor('solar', theme);
  const n2oColor = getDomainColor('ocean', theme);
  const aggiColor = getDomainColor('temperature', theme);

  const tabs: Array<{ id: GhgTab; label: string; sub?: string }> = [
    {
      id: 'co2',
      label: 'CO₂ (Mauna Loa)',
      sub: latestCo2Point?.value != null ? `${latestCo2Point.value.toFixed(1)} ppm` : undefined,
    },
    {
      id: 'ch4',
      label: tr('CH₄ (Méthane)', 'CH₄ (Methane)'),
      sub: latestCh4Point?.value != null ? `${Math.round(latestCh4Point.value)} ppb` : undefined,
    },
    {
      id: 'n2o',
      label: tr('N₂O (Protoxyde d’azote)', 'N₂O (Nitrous oxide)'),
      sub: latestN2oPoint?.value != null ? `${latestN2oPoint.value.toFixed(1)} ppb` : undefined,
    },
    {
      id: 'aggi',
      label: tr('Indice AGGI', 'AGGI Index'),
      sub: aggiPercentOver1990 !== null ? `+${aggiPercentOver1990}% / 1990` : undefined,
    },
    {
      id: 'summary',
      label: tr('Bilan & Simulateur CH₄', 'Summary & CH₄ Simulator'),
    },
  ];

  const liveValuesByGas = {
    co2: latestCo2Point?.value ?? null,
    ch4: latestCh4Point?.value ?? null,
    n2o: latestN2oPoint?.value ?? null,
  };

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="co2"
        category={tr('Atmosphère & Surface', 'Atmosphere & Surface')}
        title={tr('Gaz à effet de serre', 'Greenhouse gases')}
        description={tr(
          'Mesures de référence des concentrations atmosphériques en CO₂, CH₄, N₂O et indice radiatif cumulé AGGI (NOAA Global Monitoring Laboratory).',
          'Reference measurements of atmospheric CO₂, CH₄, and N₂O concentrations and cumulative radiative forcing index AGGI (NOAA Global Monitoring Laboratory).'
        )}
        helpTitle={tr('Réseau mondial NOAA GML', 'NOAA GML global network')}
        helpContent={tr(
          "Spectroscopie infrarouge continue à l'observatoire de Mauna Loa (Hawaï, 3 397 m) et réseau global d'échantillonnage marin.",
          'Continuous infrared spectroscopy at the Mauna Loa Observatory (Hawaii, 3,397 m) and global marine boundary layer sampling network.'
        )}
        actions={
          <>
            <StatusBadge
              status={currentActiveDataset.status}
              onRefresh={currentActiveDataset.refresh}
              lastObservationDate={
                currentActiveDataset.dataset?.metadata.lastObservationDate ||
                currentActiveDataset.dataset?.metadata.endDate
              }
              retrievedAt={currentActiveDataset.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={currentActiveDataset.qualityReport} />
            {currentActiveDataset.dataset && (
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

      {/* Gas Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                  : 'text-[#526059] dark:text-[#98A59E] hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.sub && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'opacity-90' : 'text-[#78847D] dark:text-[#98A59E]'
                  }`}
                >
                  {tab.sub}
                </span>
              )}
            </button>
          );
        })}
        </div>
        <div className="px-2">
          <HelpTooltip
            title={tr('Sélecteur de gaz & simulateur', 'Gas & simulator selector')}
            content={tr(
              'Basculez entre les séries de CO₂, méthane (CH₄), protoxyde d’azote (N₂O), l’indice cumulé AGGI ou le tableau comparatif + simulateur.',
              'Switch between CO₂, methane (CH₄), nitrous oxide (N₂O), the cumulative AGGI index, or the summary table + simulator.'
            )}
          />
        </div>
      </div>

      {/* CO2 VIEW */}
      {activeTab === 'co2' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label={tr('Concentration actuelle', 'Current concentration')}
              accent="forest"
              loading={co2.loading}
              value={
                latestCo2Point?.value != null
                  ? formatScientificValue(latestCo2Point.value, '', 2, language)
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={latestCo2Point?.value != null ? 'ppm' : undefined}
              referenceDate={latestCo2Point?.timestamp}
              sublabel="Mauna Loa · NOAA GML"
            />
            <MetricCard
              label={tr('Niveau préindustriel', 'Pre-industrial level')}
              accent="neutral"
              value="280"
              unit="ppm"
              referenceDate="~1750"
              sublabel={tr('Carottes Law Dome / EPICA', 'Law Dome / EPICA ice cores')}
            />
            <MetricCard
              label={tr('Hausse depuis 1750', 'Increase since 1750')}
              accent="sage"
              loading={co2.loading}
              value={
                co2IncreasePercent !== null
                  ? `+${co2IncreasePercent}`
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={co2IncreasePercent !== null ? '%' : undefined}
              sublabel={tr('Calculé sur la dernière mesure', 'Computed from latest observation')}
            />
            <MetricCard
              label={tr('Forçage direct (ΔF)', 'Direct forcing (ΔF)')}
              accent="terracotta"
              loading={co2.loading}
              value={
                co2DirectForcing !== null
                  ? `+${co2DirectForcing}`
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={co2DirectForcing !== null ? 'W/m²' : undefined}
              sublabel="5.35 × ln(C / C₀)"
            />
          </div>

          {co2.loading && !co2.dataset && <LoadingState />}
          {co2.error && !co2.dataset && <ErrorState message={co2.error} onRetry={co2.refresh} />}
          {co2.dataset && (
            <TimeSeriesChart
              data={co2.dataset.data}
              metadata={co2.dataset.metadata}
              status={co2.status}
              color={gasColor}
              showMovingAverageDefault={true}
            />
          )}

          <CollapsiblePanel
            title={tr(
              'Courbe de Keeling et loi logarithmique du forçage (Myhre et al.)',
              'Keeling Curve & logarithmic forcing law (Myhre et al.)'
            )}
            subtitle={tr(
              'Cycle biosphérique saisonnier et saturation optique partielle à 15 µm',
              'Seasonal biospheric cycle and partial optical saturation at 15 µm'
            )}
            icon={<ShieldCheck className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              <p>
                {tr(
                  'Mesurée depuis mars 1958 à 3 397 m d’altitude sur le volcan Mauna Loa, la fraction molaire du CO₂ en air sec combine une oscillation saisonnière (~6 ppm due à la photosynthèse boréale) et une hausse séculaire continue.',
                  'Measured since March 1958 at 3,397 m elevation on Mauna Loa, the dry-air CO₂ mole fraction combines a seasonal cycle (~6 ppm from boreal photosynthesis) with a steady secular rise.'
                )}
              </p>
              <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#365C4A] dark:text-[#8CAE96]">
                ΔF = 5.35 × ln(C / C₀) (W/m²)
              </div>
              <p>
                {tr(
                  'En raison de la saturation partielle des bandes d’absorption infrarouge à 15 µm, chaque doublement de concentration (280 → 560 ppm, puis 560 → 1 120 ppm) ajoute environ +3,7 W/m² de forçage direct.',
                  'Due to partial saturation of the 15 µm infrared absorption bands, each doubling of concentration (280 → 560 ppm, then 560 → 1,120 ppm) adds roughly +3.7 W/m² of direct radiative forcing.'
                )}
              </p>
            </div>
          </CollapsiblePanel>
        </div>
      )}

      {/* CH4 VIEW */}
      {activeTab === 'ch4' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label={tr('Concentration actuelle', 'Current concentration')}
              accent="ochre"
              loading={ch4.loading}
              value={
                latestCh4Point?.value != null
                  ? formatScientificValue(latestCh4Point.value, '', 1, language)
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={latestCh4Point?.value != null ? 'ppb' : undefined}
              referenceDate={latestCh4Point?.timestamp}
              sublabel="NOAA Global MBL"
            />
            <MetricCard
              label={tr('Niveau préindustriel', 'Pre-industrial level')}
              accent="neutral"
              value="722"
              unit="ppb"
              referenceDate="~1750"
              sublabel={tr('GIEC AR6 (Law Dome)', 'IPCC AR6 (Law Dome)')}
            />
            <MetricCard
              label={tr('Hausse depuis 1750', 'Increase since 1750')}
              accent="terracotta"
              loading={ch4.loading}
              value={
                ch4IncreasePercent !== null
                  ? `+${ch4IncreasePercent}`
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={ch4IncreasePercent !== null ? '%' : undefined}
              sublabel={tr('Plus qu’un doublement', 'More than doubled')}
            />
            <MetricCard
              label={tr('Durée de vie atmosphérique', 'Atmospheric lifetime')}
              accent="ocean"
              value={tr('~11,8', '~11.8')}
              unit={tr('ans', 'yrs')}
              sublabel={tr('Oxydation par radicaux •OH', 'Oxidation by •OH radicals')}
            />
          </div>

          {ch4.loading && !ch4.dataset && <LoadingState />}
          {ch4.error && !ch4.dataset && <ErrorState message={ch4.error} onRetry={ch4.refresh} />}
          {ch4.dataset && (
            <TimeSeriesChart
              data={ch4.dataset.data}
              metadata={ch4.dataset.metadata}
              status={ch4.status}
              color={ch4Color}
              showMovingAverageDefault={true}
            />
          )}

          <CollapsiblePanel
            title={tr(
              'Dynamique chimique du méthane et levier à court terme',
              'Methane chemical dynamics & near-term lever'
            )}
            subtitle={tr(
              'Plateau 1999–2006, reprise post-2007 et puits par radicaux hydroxyles',
              '1999–2006 plateau, post-2007 rebound, and hydroxyl radical sink'
            )}
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-2.5 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              <p>
                {tr(
                  'Contrairement au CO₂ dont une fraction persiste des siècles, le méthane est détruit par réaction avec les radicaux hydroxyles (•OH) en une douzaine d’années. Réduire rapidement les fuites de méthane abaisse donc sa concentration et son forçage à horizon 2030–2040.',
                  'Unlike CO₂, part of which persists for centuries, methane is broken down by hydroxyl radicals (•OH) in roughly twelve years. Cutting methane leaks quickly lowers its concentration and forcing by 2030–2040.'
                )}
              </p>
              <p>
                {tr(
                  'Après un plateau observé entre 1999 et 2006, la croissance a repris fortement depuis 2007 sous l’effet conjugué des zones humides tropicales, de l’élevage et de l’extraction fossile.',
                  'Following a plateau between 1999 and 2006, growth resumed sharply after 2007 driven by tropical wetlands, agriculture, and fossil fuel extraction.'
                )}
              </p>
            </div>
          </CollapsiblePanel>
        </div>
      )}

      {/* N2O VIEW */}
      {activeTab === 'n2o' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label={tr('Concentration actuelle', 'Current concentration')}
              accent="ocean"
              loading={n2o.loading}
              value={
                latestN2oPoint?.value != null
                  ? formatScientificValue(latestN2oPoint.value, '', 1, language)
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={latestN2oPoint?.value != null ? 'ppb' : undefined}
              referenceDate={latestN2oPoint?.timestamp}
              sublabel="NOAA Global MBL"
            />
            <MetricCard
              label={tr('Niveau préindustriel', 'Pre-industrial level')}
              accent="neutral"
              value="270"
              unit="ppb"
              referenceDate="~1750"
              sublabel={tr('GIEC AR6 (EPICA)', 'IPCC AR6 (EPICA)')}
            />
            <MetricCard
              label={tr('Hausse séculaire', 'Secular increase')}
              accent="sage"
              loading={n2o.loading}
              value={
                n2oIncreasePercent !== null
                  ? `+${n2oIncreasePercent}`
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={n2oIncreasePercent !== null ? '%' : undefined}
              sublabel={tr('Émissions agricoles et industrielles', 'Agricultural & industrial emissions')}
            />
            <MetricCard
              label={tr('Pouvoir réchauffant (PRG 100)', 'Warming potential (GWP100)')}
              accent="terracotta"
              value="273 ×"
              unit="CO₂"
              sublabel={tr('Durée de vie ~114 ans', 'Lifetime ~114 yrs')}
            />
          </div>

          {n2o.loading && !n2o.dataset && <LoadingState />}
          {n2o.error && !n2o.dataset && <ErrorState message={n2o.error} onRetry={n2o.refresh} />}
          {n2o.dataset && (
            <TimeSeriesChart
              data={n2o.dataset.data}
              metadata={n2o.dataset.metadata}
              status={n2o.status}
              color={n2oColor}
              showMovingAverageDefault={false}
            />
          )}

          <CollapsiblePanel
            title={tr(
              'Perturbation du cycle de l’azote et couche d’ozone',
              'Nitrogen cycle disruption & ozone layer'
            )}
            subtitle={tr(
              'Procédé Haber-Bosch, dénitrification des sols et destruction stratosphérique',
              'Haber–Bosch process, soil denitrification, and stratospheric depletion'
            )}
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <p className="pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              {tr(
                'Issu à plus de 70 % des engrais azotés de synthèse et des effluents d’élevage, le N₂O ne possède pas de puits troposphérique. Il diffuse lentement vers la stratosphère (~114 ans de résidence), où il cumule un fort forçage radiatif et une contribution à l’appauvrissement de l’ozone.',
                'Originating over 70% from synthetic nitrogen fertilizers and livestock manure, N₂O has no tropospheric sink. It slowly diffuses into the stratosphere (~114-year residence time), combining strong radiative forcing with ozone depletion.'
              )}
            </p>
          </CollapsiblePanel>
        </div>
      )}

      {/* AGGI VIEW */}
      {activeTab === 'aggi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label={tr('Indice AGGI actuel', 'Current AGGI index')}
              accent="terracotta"
              loading={aggi.loading}
              value={
                latestAggiPoint?.value != null
                  ? latestAggiPoint.value.toFixed(3)
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              referenceDate={latestAggiPoint?.timestamp}
              sublabel={tr('Base 1,000 en 1990 (Protocole de Kyoto)', 'Base 1.000 in 1990 (Kyoto Protocol)')}
            />
            <MetricCard
              label={tr('Croissance depuis 1990', 'Growth since 1990')}
              accent="ochre"
              loading={aggi.loading}
              value={
                aggiPercentOver1990 !== null
                  ? `+${aggiPercentOver1990}`
                  : tr('Donnée indisponible', 'Data unavailable')
              }
              unit={aggiPercentOver1990 !== null ? '%' : undefined}
              sublabel={tr('Forçage direct cumulé des GES', 'Cumulative direct GHG forcing')}
            />
            <MetricCard
              label={tr('Part du CO₂ dans le bilan', 'CO₂ share of total')}
              accent="forest"
              value="~66"
              unit="%"
              sublabel={tr(
                'Suivi du méthane (~16 %) et halocarbures (~12 %)',
                'Followed by methane (~16%) and halocarbons (~12%)'
              )}
            />
          </div>

          {aggi.loading && !aggi.dataset && <LoadingState />}
          {aggi.error && !aggi.dataset && <ErrorState message={aggi.error} onRetry={aggi.refresh} />}
          {aggi.dataset && (
            <TimeSeriesChart
              data={aggi.dataset.data}
              metadata={aggi.dataset.metadata}
              status={aggi.status}
              color={aggiColor}
              showMovingAverageDefault={false}
              baselineZero={false}
            />
          )}

          <CollapsiblePanel
            title={tr(
              'Décomposition du forçage radiatif direct total par gaz',
              'Breakdown of total direct radiative forcing by gas'
            )}
            subtitle={tr(
              'Contribution relative des gaz à effet de serre à longue durée de vie',
              'Relative contribution of long-lived greenhouse gases'
            )}
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-3 pt-2 font-mono text-xs tabular-nums">
              {[
                {
                  label: tr('CO₂ (Dioxyde de carbone)', 'CO₂ (Carbon dioxide)'),
                  value: tr('~2,23 W/m² (66 %)', '~2.23 W/m² (66%)'),
                  pct: 66,
                  color: gasColor,
                },
                {
                  label: tr('CH₄ (Méthane direct)', 'CH₄ (Direct methane)'),
                  value: tr('~0,54 W/m² (16 %)', '~0.54 W/m² (16%)'),
                  pct: 16,
                  color: ch4Color,
                },
                {
                  label: tr('Halocarbures (CFC, HCFC, HFC)', 'Halocarbons (CFCs, HCFCs, HFCs)'),
                  value: tr('~0,41 W/m² (12 %)', '~0.41 W/m² (12%)'),
                  pct: 12,
                  color: n2oColor,
                },
                {
                  label: tr('N₂O (Protoxyde d’azote)', 'N₂O (Nitrous oxide)'),
                  value: tr('~0,22 W/m² (6 %)', '~0.22 W/m² (6%)'),
                  pct: 6,
                  color: aggiColor,
                },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-[#526059] dark:text-[#B8C4BD]">
                    <span className="font-sans">{row.label}</span>
                    <strong className="text-[#26352F] dark:text-[#EDF1EE]">{row.value}</strong>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F0F3EF] dark:bg-[#171E1B] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CollapsiblePanel>
        </div>
      )}

      {/* SUMMARY & SIMULATOR VIEW */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                {tr(
                  'Tableau comparatif des principaux gaz à effet de serre',
                  'Comparative table of major greenhouse gases'
                )}
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                {tr(
                  'Physique radiative, durées de vie atmosphérique et Potentiel de Réchauffement Global (GIEC AR6)',
                  'Radiative physics, atmospheric lifetimes, and Global Warming Potential (IPCC AR6)'
                )}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#E7EBE6] dark:border-[#2B3530] text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Gaz', 'Gas')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Préindustriel', 'Pre-industrial')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Dernière mesure', 'Latest obs.')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Variation', 'Change')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Durée de vie', 'Lifetime')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('PRG 20 ans', 'GWP20')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('PRG 100 ans', 'GWP100')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Forçage direct', 'Direct forcing')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3EF] dark:divide-[#26302B]">
                  {(['co2', 'ch4', 'n2o'] as const).map((key) => {
                    const g = GAS_PROFILES[key];
                    const liveVal = liveValuesByGas[key];
                    const displayVal = liveVal ?? g.fallbackCurrent;
                    const diff = (((displayVal - g.preindustrial) / g.preindustrial) * 100).toFixed(1);
                    return (
                      <tr key={g.id} className="hover:bg-[#F7F8F5] dark:hover:bg-[#171E1B] transition-colors">
                        <td className="py-3 px-3 text-[#26352F] dark:text-[#EDF1EE] font-medium">
                          <span>{g.symbol}</span>
                          <span className="ml-2 font-sans text-[#78847D] dark:text-[#98A59E] font-normal">
                            {language === 'en' ? g.nameEn : g.name}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#78847D] dark:text-[#98A59E]">
                          {g.preindustrial} {g.unit}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                          {Number(displayVal).toFixed(key === 'ch4' ? 0 : 1)} {g.unit}
                        </td>
                        <td className="py-3 px-3 text-[#A65339] dark:text-[#DC896E] font-semibold">
                          +{diff} %
                        </td>
                        <td className="py-3 px-3 font-sans text-[#526059] dark:text-[#B8C4BD]">
                          {language === 'en' ? g.lifetimeEn : g.lifetime}
                        </td>
                        <td className="py-3 px-3 text-[#8F6420] dark:text-[#DFB468]">{g.gwp20} ×</td>
                        <td className="py-3 px-3 text-[#456D82] dark:text-[#86B3CB]">{g.gwp100} ×</td>
                        <td className="py-3 px-3 text-[#365C4A] dark:text-[#8CAE96] font-semibold">
                          +{g.radiativeForcingWm2} W/m²
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <CollapsiblePanel
            title={tr(
              'Simulateur d’atténuation rapide du méthane (Global Methane Pledge)',
              'Rapid methane mitigation simulator (Global Methane Pledge)'
            )}
            subtitle={tr(
              'Estimer le forçage et le réchauffement évités selon la baisse des émissions d’ici 2030',
              'Estimate avoided forcing and warming from emission cuts by 2030'
            )}
            icon={<Calculator className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-5 pt-2">
              <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label
                    htmlFor="ch4-cut-slider"
                    className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {tr(
                        'Réduction des émissions mondiales de CH₄ d’ici 2030',
                        'Global CH₄ emissions reduction by 2030'
                      )}
                    </span>
                    <HelpTooltip
                      title={tr('Curseur de scénario méthane', 'Methane scenario slider')}
                      content={tr(
                        'Ajustez le pourcentage de réduction des émissions anthropiques de CH₄ (fuites gazières, agriculture) pour estimer le forçage évité à moyen terme.',
                        'Adjust the percentage cut in anthropogenic CH₄ emissions (gas leaks, agriculture) to estimate near-term avoided forcing.'
                      )}
                    />
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#8F6420] dark:text-[#DFB468] tabular-nums">
                    -{ch4CutPercent} %
                  </span>
                </div>

                <input
                  id="ch4-cut-slider"
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={ch4CutPercent}
                  onChange={(e) => setCh4CutPercent(parseInt(e.target.value, 10))}
                  className="w-full accent-[#B88635] h-1.5 bg-[#E7EBE6] dark:bg-[#2B3530] rounded-lg cursor-pointer"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { label: tr('Modéré (-15 %)', 'Moderate (-15%)'), val: 15 },
                    { label: 'Global Methane Pledge (-30 %)', val: 30 },
                    { label: tr('Ambitieux (-45 %)', 'Ambitious (-45%)'), val: 45 },
                  ].map((sc) => (
                    <button
                      key={sc.label}
                      type="button"
                      onClick={() => setCh4CutPercent(sc.val)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer border ${
                        ch4CutPercent === sc.val
                          ? 'bg-[#FFFFFF] dark:bg-[#25302B] border-[#B88635] text-[#26352F] dark:text-[#EDF1EE] font-medium'
                          : 'bg-transparent border-[#E7EBE6] dark:border-[#2B3530] text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetricCard
                  label={tr('Forçage radiatif net évité', 'Avoided net radiative forcing')}
                  accent="ochre"
                  value={`-${simResults.avoidedForcingWm2}`}
                  unit="W/m²"
                  sublabel={tr('Effet direct + ozone troposphérique', 'Direct effect + tropospheric ozone')}
                />
                <MetricCard
                  label={tr('Réchauffement évité (2045–2050)', 'Avoided warming (2045–2050)')}
                  accent="ocean"
                  value={`~ -${simResults.avoidedWarmingC}`}
                  unit="°C"
                  sublabel={tr('Réponse rapide liée à la durée de vie de ~12 ans', 'Fast response from ~12-year lifetime')}
                />
              </div>
            </div>
          </CollapsiblePanel>
        </div>
      )}

      <ContextualBanner
        screenId="co2"
        title={tr(
          'Gaz à effet de serre à longue durée de vie (CO₂, CH₄, N₂O)',
          'Long-lived greenhouse gases (CO₂, CH₄, N₂O)'
        )}
        howItWorks={tr(
          'Utilisez les onglets en haut pour explorer chaque gaz séparément, ou ouvrez « Bilan & Simulateur CH₄ » pour comparer les PRG et tester une baisse des émissions de méthane.',
          'Use the top tabs to inspect each gas individually, or open "Summary & CH₄ Simulator" to compare GWP values and test methane emission cuts.'
        )}
        summary={tr(
          'Mesures continues des concentrations atmosphériques globales et du forçage radiatif cumulé (indice AGGI NOAA).',
          'Continuous measurements of global atmospheric concentrations and cumulative radiative forcing (NOAA AGGI index).'
        )}
        sourceOrg="NOAA Global Monitoring Laboratory (GML) & Scripps Institution"
        methodologyNote={tr(
          "Spectrométrie infrarouge NDIR à l'observatoire de Mauna Loa et réseau mondial d'échantillonnage de la couche limite marine.",
          'NDIR infrared spectrometry at Mauna Loa Observatory and global marine boundary layer flask sampling network.'
        )}
        keyTakeaway={tr(
          'Le forçage radiatif direct des gaz à effet de serre a progressé de plus de 50 % depuis 1990 (AGGI > 1,50), le CO₂ restant le contributeur majoritaire (~66 %).',
          'Direct radiative forcing from greenhouse gases has risen by over 50% since 1990 (AGGI > 1.50), with CO₂ remaining the dominant contributor (~66%).'
        )}
        defaultOpen={false}
      />
    </div>
  );
};
