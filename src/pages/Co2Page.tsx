import React, { useMemo, useState } from 'react';
import { Download, Calculator, ShieldCheck, Layers, SlidersHorizontal } from 'lucide-react';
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

type GhgTab = 'co2' | 'ch4' | 'n2o' | 'aggi' | 'summary';

interface GasProfile {
  id: string;
  symbol: string;
  name: string;
  unit: string;
  preindustrial: number;
  fallbackCurrent: number;
  lifetime: string;
  gwp20: number;
  gwp100: number;
  radiativeForcingWm2: number;
}

const GAS_PROFILES: Record<'co2' | 'ch4' | 'n2o', GasProfile> = {
  co2: {
    id: 'co2',
    symbol: 'CO₂',
    name: 'Dioxyde de carbone',
    unit: 'ppm',
    preindustrial: 280,
    fallbackCurrent: 427,
    lifetime: 'Multi-séculaire (> 100 à 1 000 ans)',
    gwp20: 1,
    gwp100: 1,
    radiativeForcingWm2: 2.23,
  },
  ch4: {
    id: 'ch4',
    symbol: 'CH₄',
    name: 'Méthane atmosphérique',
    unit: 'ppb',
    preindustrial: 722,
    fallbackCurrent: 1978,
    lifetime: 'Court (~9 à 11,8 ans)',
    gwp20: 84,
    gwp100: 28,
    radiativeForcingWm2: 0.54,
  },
  n2o: {
    id: 'n2o',
    symbol: 'N₂O',
    name: 'Protoxyde d’azote',
    unit: 'ppb',
    preindustrial: 270,
    fallbackCurrent: 340,
    lifetime: 'Long (~114 à 120 ans)',
    gwp20: 264,
    gwp100: 273,
    radiativeForcingWm2: 0.22,
  },
};

export const Co2Page: React.FC = () => {
  const { theme } = useTheme();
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
      label: 'CH₄ (Méthane)',
      sub: latestCh4Point?.value != null ? `${Math.round(latestCh4Point.value)} ppb` : undefined,
    },
    {
      id: 'n2o',
      label: 'N₂O (Protoxyde d’azote)',
      sub: latestN2oPoint?.value != null ? `${latestN2oPoint.value.toFixed(1)} ppb` : undefined,
    },
    {
      id: 'aggi',
      label: 'Indice AGGI',
      sub: aggiPercentOver1990 !== null ? `+${aggiPercentOver1990}% / 1990` : undefined,
    },
    {
      id: 'summary',
      label: 'Bilan & Simulateur CH₄',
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
        category="Atmosphère & Surface"
        title="Gaz à effet de serre"
        description="Mesures de référence des concentrations atmosphériques en CO₂, CH₄, N₂O et indice radiatif cumulé AGGI (NOAA Global Monitoring Laboratory)."
        helpTitle="Réseau mondial NOAA GML"
        helpContent="Spectroscopie infrarouge continue à l'observatoire de Mauna Loa (Hawaï, 3 397 m) et réseau global d'échantillonnage marin."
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
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-2 flex flex-wrap gap-1">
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

      {/* CO2 VIEW */}
      {activeTab === 'co2' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Concentration actuelle"
              accent="forest"
              loading={co2.loading}
              value={
                latestCo2Point?.value != null
                  ? formatScientificValue(latestCo2Point.value, '')
                  : 'Donnée indisponible'
              }
              unit={latestCo2Point?.value != null ? 'ppm' : undefined}
              referenceDate={latestCo2Point?.timestamp}
              sublabel="Mauna Loa · NOAA GML"
            />
            <MetricCard
              label="Niveau préindustriel"
              accent="neutral"
              value="280"
              unit="ppm"
              referenceDate="~1750"
              sublabel="Carottes Law Dome / EPICA"
            />
            <MetricCard
              label="Hausse depuis 1750"
              accent="sage"
              loading={co2.loading}
              value={co2IncreasePercent !== null ? `+${co2IncreasePercent}` : 'Donnée indisponible'}
              unit={co2IncreasePercent !== null ? '%' : undefined}
              sublabel="Calculé sur la dernière mesure"
            />
            <MetricCard
              label="Forçage direct (ΔF)"
              accent="terracotta"
              loading={co2.loading}
              value={co2DirectForcing !== null ? `+${co2DirectForcing}` : 'Donnée indisponible'}
              unit={co2DirectForcing !== null ? 'W/m²' : undefined}
              sublabel="5,35 × ln(C / C₀)"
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
            title="Courbe de Keeling et loi logarithmique du forçage (Myhre et al.)"
            subtitle="Cycle biosphérique saisonnier et saturation optique partielle à 15 µm"
            icon={<ShieldCheck className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              <p>
                Mesurée depuis mars 1958 à 3 397 m d’altitude sur le volcan Mauna Loa, la fraction molaire du CO₂ en air sec combine une oscillation saisonnière (~6 ppm due à la photosynthèse boréale) et une hausse séculaire continue.
              </p>
              <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#365C4A] dark:text-[#8CAE96]">
                ΔF = 5,35 × ln(C / C₀) (W/m²)
              </div>
              <p>
                En raison de la saturation partielle des bandes d’absorption infrarouge à 15 µm, chaque doublement de concentration (280 → 560 ppm, puis 560 → 1 120 ppm) ajoute environ <strong>+3,7 W/m²</strong> de forçage direct.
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
              label="Concentration actuelle"
              accent="ochre"
              loading={ch4.loading}
              value={
                latestCh4Point?.value != null
                  ? formatScientificValue(latestCh4Point.value, '', 1)
                  : 'Donnée indisponible'
              }
              unit={latestCh4Point?.value != null ? 'ppb' : undefined}
              referenceDate={latestCh4Point?.timestamp}
              sublabel="NOAA Global MBL"
            />
            <MetricCard
              label="Niveau préindustriel"
              accent="neutral"
              value="722"
              unit="ppb"
              referenceDate="~1750"
              sublabel="GIEC AR6 (Law Dome)"
            />
            <MetricCard
              label="Hausse depuis 1750"
              accent="terracotta"
              loading={ch4.loading}
              value={ch4IncreasePercent !== null ? `+${ch4IncreasePercent}` : 'Donnée indisponible'}
              unit={ch4IncreasePercent !== null ? '%' : undefined}
              sublabel="Plus qu’un doublement"
            />
            <MetricCard
              label="Durée de vie atmosphérique"
              accent="ocean"
              value="~11,8"
              unit="ans"
              sublabel="Oxydation par radicaux •OH"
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
            title="Dynamique chimique du méthane et levier à court terme"
            subtitle="Plateau 1999–2006, reprise post-2007 et puits par radicaux hydroxyles"
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-2.5 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              <p>
                Contrairement au CO₂ dont une fraction persiste des siècles, le méthane est détruit par réaction avec les radicaux hydroxyles (•OH) en une douzaine d’années. Réduire rapidement les fuites de méthane abaisse donc sa concentration et son forçage à horizon 2030–2040.
              </p>
              <p>
                Après un plateau observé entre 1999 et 2006, la croissance a repris fortement depuis 2007 sous l’effet conjugué des zones humides tropicales, de l’élevage et de l’extraction fossile.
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
              label="Concentration actuelle"
              accent="ocean"
              loading={n2o.loading}
              value={
                latestN2oPoint?.value != null
                  ? formatScientificValue(latestN2oPoint.value, '', 1)
                  : 'Donnée indisponible'
              }
              unit={latestN2oPoint?.value != null ? 'ppb' : undefined}
              referenceDate={latestN2oPoint?.timestamp}
              sublabel="NOAA Global MBL"
            />
            <MetricCard
              label="Niveau préindustriel"
              accent="neutral"
              value="270"
              unit="ppb"
              referenceDate="~1750"
              sublabel="GIEC AR6 (EPICA)"
            />
            <MetricCard
              label="Hausse séculaire"
              accent="sage"
              loading={n2o.loading}
              value={n2oIncreasePercent !== null ? `+${n2oIncreasePercent}` : 'Donnée indisponible'}
              unit={n2oIncreasePercent !== null ? '%' : undefined}
              sublabel="Émissions agricoles et industrielles"
            />
            <MetricCard
              label="Pouvoir réchauffant (PRG 100)"
              accent="terracotta"
              value="273 ×"
              unit="CO₂"
              sublabel="Durée de vie ~114 ans"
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
            title="Perturbation du cycle de l’azote et couche d’ozone"
            subtitle="Procédé Haber-Bosch, dénitrification des sols et destruction stratosphérique"
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <p className="pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              Issu à plus de 70 % des engrais azotés de synthèse et des effluents d’élevage, le N₂O ne possède pas de puits troposphérique. Il diffuse lentement vers la stratosphère (~114 ans de résidence), où il cumule un fort forçage radiatif et une contribution à l’appauvrissement de l’ozone.
            </p>
          </CollapsiblePanel>
        </div>
      )}

      {/* AGGI VIEW */}
      {activeTab === 'aggi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label="Indice AGGI actuel"
              accent="terracotta"
              loading={aggi.loading}
              value={
                latestAggiPoint?.value != null ? latestAggiPoint.value.toFixed(3) : 'Donnée indisponible'
              }
              referenceDate={latestAggiPoint?.timestamp}
              sublabel="Base 1,000 en 1990 (Protocole de Kyoto)"
            />
            <MetricCard
              label="Croissance depuis 1990"
              accent="ochre"
              loading={aggi.loading}
              value={aggiPercentOver1990 !== null ? `+${aggiPercentOver1990}` : 'Donnée indisponible'}
              unit={aggiPercentOver1990 !== null ? '%' : undefined}
              sublabel="Forçage direct cumulé des GES"
            />
            <MetricCard
              label="Part du CO₂ dans le bilan"
              accent="forest"
              value="~66"
              unit="%"
              sublabel="Suivi du méthane (~16 %) et halocarbures (~12 %)"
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
            title="Décomposition du forçage radiatif direct total par gaz"
            subtitle="Contribution relative des gaz à effet de serre à longue durée de vie"
            icon={<Layers className="w-4 h-4" />}
            defaultOpen={false}
          >
            <div className="space-y-3 pt-2 font-mono text-xs tabular-nums">
              {[
                { label: 'CO₂ (Dioxyde de carbone)', value: '~2,23 W/m² (66 %)', pct: 66, color: gasColor },
                { label: 'CH₄ (Méthane direct)', value: '~0,54 W/m² (16 %)', pct: 16, color: ch4Color },
                { label: 'Halocarbures (CFC, HCFC, HFC)', value: '~0,41 W/m² (12 %)', pct: 12, color: n2oColor },
                { label: 'N₂O (Protoxyde d’azote)', value: '~0,22 W/m² (6 %)', pct: 6, color: aggiColor },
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
                Tableau comparatif des principaux gaz à effet de serre
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                Physique radiative, durées de vie atmosphérique et Potentiel de Réchauffement Global (GIEC AR6)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#E7EBE6] dark:border-[#2B3530] text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    <th className="py-2.5 px-3 font-sans font-medium">Gaz</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Préindustriel</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Dernière mesure</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Variation</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Durée de vie</th>
                    <th className="py-2.5 px-3 font-sans font-medium">PRG 20 ans</th>
                    <th className="py-2.5 px-3 font-sans font-medium">PRG 100 ans</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Forçage direct</th>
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
                            {g.name}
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
                          {g.lifetime}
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
            title="Simulateur d’atténuation rapide du méthane (Global Methane Pledge)"
            subtitle="Estimer le forçage et le réchauffement évités selon la baisse des émissions d’ici 2030"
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
                    <span>Réduction des émissions mondiales de CH₄ d’ici 2030</span>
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
                    { label: 'Modéré (-15 %)', val: 15 },
                    { label: 'Global Methane Pledge (-30 %)', val: 30 },
                    { label: 'Ambitieux (-45 %)', val: 45 },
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
                  label="Forçage radiatif net évité"
                  accent="ochre"
                  value={`-${simResults.avoidedForcingWm2}`}
                  unit="W/m²"
                  sublabel="Effet direct + ozone troposphérique"
                />
                <MetricCard
                  label="Réchauffement évité (2045–2050)"
                  accent="ocean"
                  value={`~ -${simResults.avoidedWarmingC}`}
                  unit="°C"
                  sublabel="Réponse rapide liée à la durée de vie de ~12 ans"
                />
              </div>
            </div>
          </CollapsiblePanel>
        </div>
      )}

      <ContextualBanner
        screenId="co2"
        title="Gaz à effet de serre à longue durée de vie (CO₂, CH₄, N₂O)"
        summary="Mesures continues des concentrations atmosphériques globales et du forçage radiatif cumulé (indice AGGI NOAA)."
        sourceOrg="NOAA Global Monitoring Laboratory (GML) & Scripps Institution"
        methodologyNote="Spectrométrie infrarouge NDIR à l'observatoire de Mauna Loa et réseau mondial d'échantillonnage de la couche limite marine."
        keyTakeaway="Le forçage radiatif direct des gaz à effet de serre a progressé de plus de 50 % depuis 1990 (AGGI > 1,50), le CO₂ restant le contributeur majoritaire (~66 %)."
        defaultOpen={false}
      />
    </div>
  );
};
