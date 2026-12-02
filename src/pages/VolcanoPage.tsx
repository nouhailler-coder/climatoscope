import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Area,
} from 'recharts';
import {
  Download,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import {
  PageHeader,
  MetricCard,
  ChartCard,
  CollapsiblePanel,
  LoadingState,
  ErrorState,
} from '../components/ui';
import { MAJOR_ERUPTIONS, VolcanicEruption } from '../data/baseline/volcano-saod';
import { useDataset } from '../hooks/useDataset';
import { exportDatasetToCSV, exportDatasetToJSON } from '../utils/export';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type ChartMode = 'saod' | 'combined-temp' | 'forcing';
type PeriodFilter = 'all' | 'satellite' | 'pinatubo' | 'el-chichon' | 'hunga-tonga';

interface VeiLevel {
  level: number;
  label: string;
  labelEn: string;
  ejectaVolume: string;
  ejectaVolumeEn: string;
  plumeHeight: string;
  plumeHeightEn: string;
  frequency: string;
  frequencyEn: string;
  historicalExample: string;
  historicalExampleEn: string;
  climateImpact: string;
  climateImpactEn: string;
}

const VEI_LEVELS: VeiLevel[] = [
  {
    level: 0,
    label: 'Hawaïen (Effusif)',
    labelEn: 'Hawaiian (Effusive)',
    ejectaVolume: '< 10 000 m³',
    ejectaVolumeEn: '< 10,000 m³',
    plumeHeight: '< 100 m',
    plumeHeightEn: '< 100 m',
    frequency: 'Quotidien / Continu',
    frequencyEn: 'Daily / Continuous',
    historicalExample: 'Kīlauea (Hawaï)',
    historicalExampleEn: 'Kīlauea (Hawaii)',
    climateImpact: 'Nul (pas d’injection stratosphérique)',
    climateImpactEn: 'None (no stratospheric injection)',
  },
  {
    level: 1,
    label: 'Strombolien',
    labelEn: 'Strombolian',
    ejectaVolume: '> 10 000 m³',
    ejectaVolumeEn: '> 10,000 m³',
    plumeHeight: '100 m – 1 km',
    plumeHeightEn: '100 m – 1 km',
    frequency: 'Quotidien',
    frequencyEn: 'Daily',
    historicalExample: 'Stromboli (Italie)',
    historicalExampleEn: 'Stromboli (Italy)',
    climateImpact: 'Nul',
    climateImpactEn: 'None',
  },
  {
    level: 2,
    label: 'Vulcanien',
    labelEn: 'Vulcanian',
    ejectaVolume: '> 1 000 000 m³',
    ejectaVolumeEn: '> 1,000,000 m³',
    plumeHeight: '1 – 5 km',
    plumeHeightEn: '1 – 5 km',
    frequency: 'Hebdomadaire',
    frequencyEn: 'Weekly',
    historicalExample: 'Galeras (Colombie, 1992)',
    historicalExampleEn: 'Galeras (Colombia, 1992)',
    climateImpact: 'Nul (confiné à la troposphère basse)',
    climateImpactEn: 'None (confined to lower troposphere)',
  },
  {
    level: 3,
    label: 'Sub-Plinien',
    labelEn: 'Sub-Plinian',
    ejectaVolume: '> 10 000 000 m³',
    ejectaVolumeEn: '> 10,000,000 m³',
    plumeHeight: '3 – 15 km',
    plumeHeightEn: '3 – 15 km',
    frequency: 'Annuel (~25/an)',
    frequencyEn: 'Annual (~25/yr)',
    historicalExample: 'Nevado del Ruiz (1985)',
    historicalExampleEn: 'Nevado del Ruiz (1985)',
    climateImpact: 'Négligeable (retombée rapide)',
    climateImpactEn: 'Negligible (rapid fallout)',
  },
  {
    level: 4,
    label: 'Plinien',
    labelEn: 'Plinian',
    ejectaVolume: '> 0,1 km³',
    ejectaVolumeEn: '> 0.1 km³',
    plumeHeight: '10 – 25 km',
    plumeHeightEn: '10 – 25 km',
    frequency: '~1 fois par an',
    frequencyEn: '~1 per year',
    historicalExample: 'Eyjafjallajökull (2010)',
    historicalExampleEn: 'Eyjafjallajökull (2010)',
    climateImpact: 'Faible à modéré local si riche en SO₂',
    climateImpactEn: 'Low to moderate locally if SO₂-rich',
  },
  {
    level: 5,
    label: 'Paroxystique',
    labelEn: 'Paroxysmal',
    ejectaVolume: '> 1 km³',
    ejectaVolumeEn: '> 1 km³',
    plumeHeight: '> 25 km (stratosphère)',
    plumeHeightEn: '> 25 km (stratosphere)',
    frequency: '~1 tous les 10–12 ans',
    frequencyEn: '~1 every 10–12 years',
    historicalExample: 'El Chichón (1982), Hunga Tonga (2022), Agung (1963)',
    historicalExampleEn: 'El Chichón (1982), Hunga Tonga (2022), Agung (1963)',
    climateImpact: 'Important : forçage mondial transitoire (-0,2 °C à -0,3 °C)',
    climateImpactEn: 'Significant: transient global forcing (-0.2 °C to -0.3 °C)',
  },
  {
    level: 6,
    label: 'Colossal',
    labelEn: 'Colossal',
    ejectaVolume: '> 10 km³',
    ejectaVolumeEn: '> 10 km³',
    plumeHeight: '> 30 km (haute stratosphère)',
    plumeHeightEn: '> 30 km (upper stratosphere)',
    frequency: '~1 tous les 100 ans',
    frequencyEn: '~1 per century',
    historicalExample: 'Pinatubo (1991), Krakatoa (1883), Novarupta (1912)',
    historicalExampleEn: 'Pinatubo (1991), Krakatoa (1883), Novarupta (1912)',
    climateImpact: 'Majeur : voile global, baisse de ~0,4 °C à 0,5 °C pendant 2–3 ans',
    climateImpactEn: 'Major: global veil, ~0.4 °C to 0.5 °C cooling for 2–3 years',
  },
  {
    level: 7,
    label: 'Super-Colossal',
    labelEn: 'Super-Colossal',
    ejectaVolume: '> 100 km³',
    ejectaVolumeEn: '> 100 km³',
    plumeHeight: '> 40 km',
    plumeHeightEn: '> 40 km',
    frequency: '~1 tous les 1 000 ans',
    frequencyEn: '~1 per 1,000 years',
    historicalExample: 'Tambora (1815 — « année sans été »)',
    historicalExampleEn: 'Tambora (1815 — "Year Without a Summer")',
    climateImpact: 'Sévère : perturbation multi-annuelle (-1 °C à -1,5 °C)',
    climateImpactEn: 'Severe: multi-year disruption (-1 °C to -1.5 °C)',
  },
  {
    level: 8,
    label: 'Méga-Colossal (Supervolcan)',
    labelEn: 'Mega-Colossal (Supervolcano)',
    ejectaVolume: '> 1 000 km³',
    ejectaVolumeEn: '> 1,000 km³',
    plumeHeight: '> 50 km',
    plumeHeightEn: '> 50 km',
    frequency: '~1 tous les 50 000 ans',
    frequencyEn: '~1 per 50,000 years',
    historicalExample: 'Toba (~74 000 BP), Yellowstone',
    historicalExampleEn: 'Toba (~74,000 BP), Yellowstone',
    climateImpact: 'Hiver volcanique pluriannuel majeur',
    climateImpactEn: 'Major multi-year volcanic winter',
  },
];

const ERUPTION_EN_MAP: Record<string, { name?: string; country: string; description: string }> = {
  'krakatoa-1883': {
    country: 'Indonesia',
    description:
      'Cataclysmic eruption projecting a plume above 40 km. Global temperature cooling persisted for 3 years.',
  },
  'santa-maria-1902': {
    country: 'Guatemala',
    description:
      'One of the largest early 20th-century eruptions, forming a lava dome and a persistent stratospheric veil.',
  },
  'novarupta-1912': {
    country: 'Alaska (USA)',
    description:
      'Largest 20th-century eruption by ejected magma volume (30 km³), significantly cooling the Northern Hemisphere.',
  },
  'agung-1963': {
    name: 'Mount Agung',
    country: 'Indonesia (Bali)',
    description:
      'Major tropical negative radiative forcing documented by the first modern photometric monitoring networks.',
  },
  'el-chichon-1982': {
    country: 'Mexico',
    description:
      'Sulfur-rich eruption that temporarily masked the surface warming associated with the major 1982–1983 El Niño.',
  },
  'pinatubo-1991': {
    name: 'Mount Pinatubo',
    country: 'Philippines',
    description:
      'The benchmark volcanic event of the modern instrumental era. 35 km plume, ~0.4 °C global cooling across 1991–1993 followed by 3-year decay.',
  },
  'hunga-tonga-2022': {
    country: 'Tonga (Pacific)',
    description:
      'Exceptional submarine eruption injecting ~150 million tonnes of water vapor (H₂O) into the stratosphere with an unusual slight temporary warming forcing.',
  },
};

export const VolcanoPage: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const palette = getChartPalette(theme);
  const volcanoColor = getDomainColor('volcano', theme);
  const tempColor = getDomainColor('temperature', theme);
  const oceanColor = getDomainColor('ocean', theme);

  const getEruptionName = (e: VolcanicEruption) =>
    language === 'en' ? ERUPTION_EN_MAP[e.id]?.name ?? e.name : e.name;
  const getEruptionCountry = (e: VolcanicEruption) =>
    language === 'en' ? ERUPTION_EN_MAP[e.id]?.country ?? e.country : e.country;
  const getEruptionDesc = (e: VolcanicEruption) =>
    language === 'en' ? ERUPTION_EN_MAP[e.id]?.description ?? e.description : e.description;

  const volcano = useDataset('volcano-saod-giss');
  const temp = useDataset('temp-nasa-gistemp');

  const [selectedEruption, setSelectedEruption] = useState<VolcanicEruption>(MAJOR_ERUPTIONS[5]);
  const [chartMode, setChartMode] = useState<ChartMode>('combined-temp');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [activeTab, setActiveTab] = useState<'chart' | 'eruptions' | 'vei-scale' | 'simulator'>('chart');
  const [simSo2, setSimSo2] = useState<number>(20);

  const handleExport = (format: 'csv' | 'json') => {
    if (!volcano.dataset) return;
    if (format === 'csv') {
      exportDatasetToCSV(volcano.dataset.metadata, volcano.dataset.data);
    } else {
      exportDatasetToJSON(volcano.dataset.metadata, volcano.dataset.data);
    }
  };

  const chartData = useMemo(() => {
    if (!volcano.dataset) return [];

    const saodPoints = volcano.dataset.data;
    const tempPoints = temp.dataset?.data || [];

    const tempMap = new Map<string, number>();
    tempPoints.forEach((p) => {
      tempMap.set(p.timestamp.substring(0, 4), p.value);
    });

    let filteredSaod = saodPoints;
    if (period === 'satellite') {
      filteredSaod = saodPoints.filter((p) => parseInt(p.timestamp, 10) >= 1970);
    } else if (period === 'pinatubo') {
      filteredSaod = saodPoints.filter((p) => {
        const y = parseInt(p.timestamp, 10);
        return y >= 1988 && y <= 1998;
      });
    } else if (period === 'el-chichon') {
      filteredSaod = saodPoints.filter((p) => {
        const y = parseInt(p.timestamp, 10);
        return y >= 1978 && y <= 1988;
      });
    } else if (period === 'hunga-tonga') {
      filteredSaod = saodPoints.filter((p) => {
        const y = parseInt(p.timestamp, 10);
        return y >= 2018 && y <= 2025;
      });
    }

    return filteredSaod.map((p) => {
      const year = p.timestamp;
      const saodVal = p.value;
      const tVal = tempMap.has(year) ? tempMap.get(year)! : null;
      const forcingVal = Number((-21 * saodVal).toFixed(3));
      const eruptionMatch = MAJOR_ERUPTIONS.find((e) => e.year.toString() === year);

      return {
        year,
        saod: saodVal,
        temperature: tVal,
        forcing: forcingVal,
        eruptionName: eruptionMatch ? eruptionMatch.name : null,
      };
    });
  }, [volcano.dataset, temp.dataset, period]);

  const simResults = useMemo(() => {
    const peakSaod = Number((simSo2 * 0.00775).toFixed(3));
    const radiativeForcing = Number((-21 * peakSaod).toFixed(2));
    const estimatedCooling = Number((radiativeForcing * 0.12).toFixed(2));
    return { peakSaod, radiativeForcing, estimatedCooling };
  }, [simSo2]);

  const latestSaod =
    volcano.dataset?.data && volcano.dataset.data.length > 0
      ? volcano.dataset.data[volcano.dataset.data.length - 1]
      : undefined;

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="volcano"
        category={tr('Forçages Radiatifs', 'Radiative Forcing')}
        title={tr(
          'Volcanisme & Aérosols stratosphériques',
          'Volcanism & Stratospheric Aerosols'
        )}
        description={tr(
          'Épaisseur optique des aérosols stratosphériques à 550 nm (NASA GISS SAOD), indice d’explosivité VEI et forçage radiatif transitoire des grandes éruptions.',
          'Stratospheric aerosol optical depth at 550 nm (NASA GISS SAOD), VEI explosivity index, and transient radiative forcing of major eruptions.'
        )}
        helpTitle={tr(
          'Aérosols volcaniques stratosphériques',
          'Stratospheric volcanic aerosols'
        )}
        helpContent={tr(
          "Les éruptions paroxystiques injectent du SO₂ au-delà de la tropopause, formant un voile d'acide sulfurique (H₂SO₄) qui réfléchit la lumière solaire pendant 1 à 3 ans.",
          'Paroxysmal eruptions inject SO₂ above the tropopause, forming a sulfuric acid (H₂SO₄) aerosol veil that reflects sunlight back to space for 1 to 3 years.'
        )}
        actions={
          <>
            <StatusBadge
              status={volcano.status}
              onRefresh={volcano.refresh}
              lastObservationDate={volcano.dataset?.metadata.lastObservationDate || volcano.dataset?.metadata.endDate}
              retrievedAt={volcano.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={volcano.qualityReport} />
            {volcano.dataset && (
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

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label={tr('SAOD actuelle (550 nm)', 'Current SAOD (550 nm)')}
          accent="terracotta"
          loading={volcano.loading}
          value={
            latestSaod?.value != null
              ? latestSaod.value.toFixed(3)
              : tr('Donnée indisponible', 'Unavailable')
          }
          referenceDate={latestSaod?.timestamp}
          sublabel="NASA GISS Sato et al."
        />
        <MetricCard
          label={tr('Pic moderne (Pinatubo 1991)', 'Modern peak (Pinatubo 1991)')}
          accent="ochre"
          value={language === 'en' ? '0.155' : '0,155'}
          trend="−3.3 W/m² · −0.4 °C (1992)"
          sublabel={tr('20 Mt de SO₂ injectées', '20 Mt SO₂ injected')}
        />
        <MetricCard
          label={tr('Temps de résorption', 'Decay timescale')}
          accent="ocean"
          value="1 – 3"
          unit={tr('ans', 'yrs')}
          sublabel={tr(
            'Sédimentation stratosphérique (~12 mois e-folding)',
            'Stratospheric sedimentation (~12-month e-folding)'
          )}
        />
        <MetricCard
          label={tr('Formule empirique', 'Empirical formula')}
          accent="neutral"
          value="−21 × SAOD"
          unit="W/m²"
          sublabel="Hansen et al. / NASA GISS"
        />
      </section>

      {/* Section View Tabs */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
        {[
          { id: 'chart' as const, label: tr('Graphiques & Couplage', 'Charts & Coupling') },
          {
            id: 'eruptions' as const,
            label: tr(
              `Éruptions majeures (${MAJOR_ERUPTIONS.length})`,
              `Major Eruptions (${MAJOR_ERUPTIONS.length})`
            ),
          },
          { id: 'vei-scale' as const, label: tr('Échelle VEI & Règle du soufre', 'VEI Scale & Sulfur Rule') },
          { id: 'simulator' as const, label: tr('Simulateur SO₂', 'SO₂ Simulator') },
        ].map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                  : 'text-[#526059] dark:text-[#98A59E] hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
        </div>
        <div className="px-2">
          <HelpTooltip
            title={tr('Vues du module volcanisme', 'Volcanism module views')}
            content={tr(
              'Explorez le couplage SAOD/Température, la chronologie des grandes éruptions historiques, l’échelle d’explosivité VEI ou le simulateur interactif de masse de SO₂.',
              'Explore SAOD/Temperature coupling, the historical major eruptions timeline, the VEI explosivity scale, or the interactive SO₂ mass simulator.'
            )}
          />
        </div>
      </div>

      {/* TAB 1: CHART VIEW */}
      {activeTab === 'chart' && (
        <div className="space-y-6">
          {volcano.loading && !volcano.dataset && <LoadingState />}
          {volcano.error && !volcano.dataset && (
            <ErrorState message={volcano.error} onRetry={volcano.refresh} />
          )}
          {volcano.dataset && (
            <ChartCard
              title={
                chartMode === 'combined-temp'
                  ? tr(
                      'Couplage SAOD et anomalie thermique mondiale (GISTEMP)',
                      'Coupling of SAOD and Global Temperature Anomaly (GISTEMP)'
                    )
                  : chartMode === 'saod'
                  ? tr(
                      'Épaisseur optique des aérosols stratosphériques (SAOD 550 nm)',
                      'Stratospheric Aerosol Optical Depth (SAOD 550 nm)'
                    )
                  : tr(
                      'Forçage radiatif volcanique calculé (ΔF en W/m²)',
                      'Calculated Volcanic Radiative Forcing (ΔF in W/m²)'
                    )
              }
              subtitle={tr(
                'Sources : NASA GISS (Sato et al.) & GISTEMP v4',
                'Sources: NASA GISS (Sato et al.) & GISTEMP v4'
              )}
              controls={
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                  <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1">
                    {[
                      { id: 'combined-temp' as ChartMode, label: tr('SAOD + Température', 'SAOD + Temperature') },
                      { id: 'saod' as ChartMode, label: tr('SAOD seule', 'SAOD only') },
                      { id: 'forcing' as ChartMode, label: tr('Forçage ΔF (W/m²)', 'Forcing ΔF (W/m²)') },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setChartMode(m.id)}
                        className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                          chartMode === m.id
                            ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                            : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 font-mono text-[11px]">
                    {[
                      { id: 'all', label: '1880–2025' },
                      { id: 'satellite', label: tr('1970–présent', '1970–present') },
                      { id: 'pinatubo', label: 'Pinatubo (88–98)' },
                      { id: 'el-chichon', label: 'El Chichón (78–88)' },
                      { id: 'hunga-tonga', label: 'Hunga Tonga (18–25)' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPeriod(p.id as PeriodFilter)}
                        className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                          period === p.id
                            ? 'bg-[#F0F3EF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] font-semibold'
                            : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              }
              footer={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span>
                    {tr(
                      'Les pics du Pinatubo (1991) et d’El Chichón (1982) coïncident avec un refroidissement global transitoire de 12 à 24 mois.',
                      'Peaks from Pinatubo (1991) and El Chichón (1982) coincide with transient global surface cooling lasting 12 to 24 months.'
                    )}
                  </span>
                  <span className="font-mono text-[11px] shrink-0">
                    {tr('Résorption en 2–3 ans', '2–3 yr decay')}
                  </span>
                </div>
              }
            >
              <div className="h-[340px] sm:h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 15, right: 24, left: 4, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                    <XAxis
                      dataKey="year"
                      stroke={palette.axis}
                      tick={{ fill: palette.tick, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                      minTickGap={25}
                    />

                    {chartMode !== 'forcing' ? (
                      <YAxis
                        yAxisId="left"
                        stroke={volcanoColor}
                        tick={{ fill: volcanoColor, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                        domain={[0, (dataMax: number) => Math.max(0.16, Math.ceil(dataMax * 100) / 100)]}
                        width={54}
                      />
                    ) : (
                      <YAxis
                        yAxisId="left"
                        stroke={oceanColor}
                        tick={{ fill: oceanColor, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                        domain={[-3.5, 0.5]}
                        unit=" W/m²"
                        width={68}
                      />
                    )}

                    {chartMode === 'combined-temp' && (
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke={tempColor}
                        tick={{ fill: tempColor, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                        domain={[-0.6, 1.5]}
                        unit=" °C"
                        width={56}
                      />
                    )}

                    <Tooltip
                      contentStyle={{
                        backgroundColor: palette.tooltipBg,
                        borderColor: palette.tooltipBorder,
                        borderRadius: '0.75rem',
                        color: palette.tooltipText,
                        fontSize: '12px',
                      }}
                      formatter={(val: any, name?: any) => {
                        if (name === 'SAOD')
                          return [
                            `${val} ${tr('(adimensionnel)', '(dimensionless)')}`,
                            tr('Épaisseur optique SAOD', 'SAOD optical depth'),
                          ];
                        if (name === 'Température' || name === 'Temperature')
                          return [
                            `${Number(val) > 0 ? '+' : ''}${val} °C`,
                            tr('Anomalie GISTEMP', 'GISTEMP anomaly'),
                          ];
                        if (name === 'Forçage' || name === 'Forcing')
                          return [
                            `${val} W/m²`,
                            tr('Forçage radiatif estimé', 'Estimated radiative forcing'),
                          ];
                        return [String(val), String(name ?? '')];
                      }}
                      labelFormatter={(label) => {
                        const erupt = MAJOR_ERUPTIONS.find((e) => e.year.toString() === label);
                        return `${tr('Année', 'Year')} ${label}${erupt ? ` — ${getEruptionName(erupt)} (VEI ${erupt.vei})` : ''}`;
                      }}
                    />

                    <ReferenceLine yAxisId="left" y={0} stroke={palette.zeroLine} strokeDasharray="3 3" />
                    {chartMode === 'combined-temp' && (
                      <ReferenceLine yAxisId="right" y={0} stroke={palette.zeroLine} strokeDasharray="3 3" />
                    )}

                    {[
                      { x: '1991', label: 'Pinatubo' },
                      { x: '1982', label: 'El Chichón' },
                      { x: '1963', label: 'Agung' },
                      { x: '1883', label: 'Krakatoa' },
                    ].map((marker) => (
                      <ReferenceLine
                        key={marker.x}
                        yAxisId="left"
                        x={marker.x}
                        stroke={volcanoColor}
                        strokeDasharray="4 4"
                        label={{ value: marker.label, fill: volcanoColor, fontSize: 10, position: 'top' }}
                      />
                    ))}

                    {chartMode !== 'forcing' && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="saod"
                        name="SAOD"
                        stroke={volcanoColor}
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    )}

                    {chartMode === 'combined-temp' && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="temperature"
                        name={tr('Température', 'Temperature')}
                        stroke={tempColor}
                        strokeWidth={1.8}
                        dot={false}
                        isAnimationActive={false}
                      />
                    )}

                    {chartMode === 'forcing' && (
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="forcing"
                        name={tr('Forçage', 'Forcing')}
                        stroke={oceanColor}
                        fill={oceanColor}
                        fillOpacity={0.18}
                        strokeWidth={2.2}
                        isAnimationActive={false}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )}
        </div>
      )}

      {/* TAB 2 (and collapsible/summary under chart) : ERUPTIONS GALLERY */}
      {(activeTab === 'eruptions' || activeTab === 'chart') && (
        <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                {tr(
                  'Éruptions majeures de l’ère instrumentale',
                  'Major Eruptions of the Instrumental Era'
                )}
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Sélectionnez un événement pour consulter son injection de SO₂ et son impact thermique.',
                  'Select an event to inspect its stratospheric SO₂ injection and temperature impact.'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {MAJOR_ERUPTIONS.map((erupt) => {
              const isSelected = selectedEruption?.id === erupt.id;
              return (
                <button
                  key={erupt.id}
                  type="button"
                  onClick={() => setSelectedEruption(erupt)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#F8EDE9] dark:bg-[#311E19] border-[#B65A40] dark:border-[#D97A5E] text-[#26352F] dark:text-[#EDF1EE]'
                      : 'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#526059] dark:text-[#98A59E] hover:border-[#789681]'
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-mono text-[#A65339] dark:text-[#DC896E] flex items-center justify-between">
                      <span className="font-semibold">{erupt.year}</span>
                      <span>VEI {erupt.vei}</span>
                    </div>
                    <div className="text-xs font-medium mt-1 truncate text-[#26352F] dark:text-[#EDF1EE]">
                      {getEruptionName(erupt)}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] mt-2 truncate">
                    {getEruptionCountry(erupt)}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedEruption && (
            <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E7EBE6] dark:border-[#28322D]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h4 className="font-serif text-base font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                    {getEruptionName(selectedEruption)}
                  </h4>
                  <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                    ({selectedEruption.date}) · VEI {selectedEruption.vei}/8
                  </span>
                </div>
                <div className="text-xs text-[#78847D] dark:text-[#98A59E] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>
                    {getEruptionCountry(selectedEruption)} · {selectedEruption.volcano}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                {getEruptionDesc(selectedEruption)}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    {tr('SO₂ injecté', 'SO₂ injected')}
                  </span>
                  <strong className="text-sm text-[#26352F] dark:text-[#EDF1EE] mt-0.5 block">
                    {selectedEruption.so2InjectedMt} Mt
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    {tr('Pic SAOD (550 nm)', 'Peak SAOD (550 nm)')}
                  </span>
                  <strong className="text-sm text-[#A65339] dark:text-[#DC896E] mt-0.5 block">
                    {selectedEruption.peakSaod}
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    {tr('Forçage crête', 'Peak forcing')}
                  </span>
                  <strong className="text-sm text-[#3F6F89] dark:text-[#8DC0DA] mt-0.5 block">
                    {selectedEruption.peakRadiativeForcingWm2 > 0 ? '+' : ''}
                    {selectedEruption.peakRadiativeForcingWm2} W/m²
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    {tr('Impact thermique', 'Thermal impact')}
                  </span>
                  <strong className="text-sm text-[#3F6F89] dark:text-[#8DC0DA] mt-0.5 block">
                    {selectedEruption.globalCoolingAnomalyC > 0 ? '+' : ''}
                    {selectedEruption.globalCoolingAnomalyC} °C
                  </strong>
                </div>
              </div>

              {selectedEruption.id === 'hunga-tonga-2022' && (
                <div className="p-3.5 rounded-xl bg-[#EAF2F5] dark:bg-[#1A2830] border border-[#CFE0E8] dark:border-[#2A3F4B] text-xs text-[#26352F] dark:text-[#D5DDD8] leading-relaxed">
                  <strong>
                    {tr('Singularité physique de Hunga Tonga :', 'Hunga Tonga physical anomaly:')}
                  </strong>{' '}
                  {tr(
                    'éruption sous-marine ayant vaporisé environ 150 Mt d’eau de mer jusqu’à 57 km d’altitude tout en injectant peu de soufre (0,4 Mt). La vapeur d’eau étant un gaz à effet de serre, l’événement a généré un léger forçage positif inhabituel.',
                    'a submarine eruption that vaporized ~150 Mt of seawater up to 57 km altitude while injecting very little sulfur (0.4 Mt). Because water vapor is a greenhouse gas, the event produced an unusual slight positive forcing.'
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: VEI SCALE & SULFUR PARADOX */}
      {activeTab === 'vei-scale' && (
        <div className="space-y-6">
          <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                {tr(
                  'Indice d’explosivité volcanique (VEI — Newhall & Self, 1982)',
                  'Volcanic Explosivity Index (VEI — Newhall & Self, 1982)'
                )}
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                {tr(
                  'Échelle logarithmique de 0 à 8 fondée sur le volume de téphra éjecté et la hauteur du panache.',
                  'Logarithmic scale from 0 to 8 based on ejected tephra volume and eruption column height.'
                )}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#E7EBE6] dark:border-[#2B3530] text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Indice', 'Index')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Classification', 'Classification')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Volume', 'Volume')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Panache', 'Plume height')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Fréquence', 'Frequency')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Exemple', 'Example')}</th>
                    <th className="py-2.5 px-3 font-sans font-medium">{tr('Impact climatique', 'Climate impact')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3EF] dark:divide-[#26302B]">
                  {VEI_LEVELS.map((v) => (
                    <tr key={v.level} className="hover:bg-[#F7F8F5] dark:hover:bg-[#171E1B] transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-[#A65339] dark:text-[#DC896E]">
                        VEI {v.level}
                      </td>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#26352F] dark:text-[#EDF1EE]">
                        {language === 'en' ? v.labelEn : v.label}
                      </td>
                      <td className="py-2.5 px-3 text-[#526059] dark:text-[#B8C4BD]">
                        {language === 'en' ? v.ejectaVolumeEn : v.ejectaVolume}
                      </td>
                      <td className="py-2.5 px-3 text-[#3F6F89] dark:text-[#8DC0DA]">
                        {language === 'en' ? v.plumeHeightEn : v.plumeHeight}
                      </td>
                      <td className="py-2.5 px-3 text-[#78847D] dark:text-[#98A59E]">
                        {language === 'en' ? v.frequencyEn : v.frequency}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[#8F6420] dark:text-[#DFB468]">
                        {language === 'en' ? v.historicalExampleEn : v.historicalExample}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[#526059] dark:text-[#B8C4BD]">
                        {language === 'en' ? v.climateImpactEn : v.climateImpact}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-1.5">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium block">
                {tr(
                  '1. Les cendres retombent en quelques jours',
                  '1. Volcanic ash settles within days'
                )}
              </strong>
              <p>
                {tr(
                  'Le VEI mesure le volume de roches et cendres éjectées, mais 99 % de ces particules denses sédimentent en quelques jours à quelques semaines sans modifier durablement le climat.',
                  'VEI measures ejected rock and tephra volume, yet 99% of dense ash particles settle out within days to weeks without lasting climate effects.'
                )}
              </p>
            </div>
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-1.5">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium block">
                {tr(
                  '2. Seul le soufre stratosphérique agit à 1–3 ans',
                  '2. Only stratospheric sulfur acts over 1–3 years'
                )}
              </strong>
              <p>
                {tr(
                  'Le moteur climatique réel est la masse de SO₂ gazeux franchissant la tropopause (> 15 km), qui s’oxyde en aérosols sulfatés à l’abri des précipitations.',
                  'The true climate driver is the mass of gaseous SO₂ crossing the tropopause (> 15 km), oxidizing into sulfate aerosols sheltered from rainfall washout.'
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SIMULATOR */}
      {activeTab === 'simulator' && (
        <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-6">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
              {tr(
                'Simulateur de forçage volcanique instantané',
                'Instant Volcanic Forcing Simulator'
              )}
            </h3>
            <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
              {tr(
                'Estimez la SAOD maximale, le forçage radiatif et la baisse thermique transitoire selon la masse de SO₂ stratosphérique.',
                'Estimate peak SAOD, radiative forcing, and transient cooling based on stratospheric SO₂ injection mass.'
              )}
            </p>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="so2-sim-slider"
                className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                {tr(
                  'Masse de SO₂ injectée dans la stratosphère',
                  'Stratospheric SO₂ injection mass'
                )}
                <HelpTooltip
                  title={tr('Injection stratosphérique de SO₂', 'Stratospheric SO₂ injection')}
                  content={tr(
                    'Réglez la quantité de dioxyde de soufre projetée à > 15 km d’altitude (ex. 20 Mt pour le Pinatubo) afin d’estimer l’épaisseur optique SAOD et le refroidissement transitoire.',
                    'Set the sulfur dioxide mass injected above 15 km altitude (e.g., 20 Mt for Pinatubo) to estimate peak SAOD and transient cooling.'
                  )}
                />
              </label>
              <strong className="font-mono text-sm text-[#A65339] dark:text-[#DC896E] tabular-nums">
                {simSo2} Mt
              </strong>
            </div>

            <input
              id="so2-sim-slider"
              type="range"
              min="0.5"
              max="35"
              step="0.5"
              value={simSo2}
              onChange={(e) => setSimSo2(parseFloat(e.target.value))}
              className="w-full accent-[#B65A40] h-1.5 bg-[#E7EBE6] dark:bg-[#2B3530] rounded-lg cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-2">
              {[
                { name: 'Hunga Tonga 2022', so2: 0.4 },
                { name: tr('Mont Agung 1963', 'Mount Agung 1963'), so2: 12 },
                { name: 'El Chichón 1982', so2: 14 },
                { name: 'Pinatubo 1991', so2: 20 },
                { name: tr('Super-éruption', 'Super-eruption'), so2: 35 },
              ].map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSimSo2(item.so2)}
                  className="px-3 py-1.5 rounded-lg border border-[#E7EBE6] dark:border-[#2B3530] bg-[#FFFFFF] dark:bg-[#1D2522] text-xs text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] transition-colors cursor-pointer"
                >
                  {item.name} ({item.so2} Mt)
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label={tr('Pic SAOD estimé', 'Estimated peak SAOD')}
              accent="terracotta"
              value={String(simResults.peakSaod)}
              sublabel={`~ ${simSo2} × 0.00775`}
            />
            <MetricCard
              label={tr('Forçage radiatif crête', 'Peak radiative forcing')}
              accent="ocean"
              value={String(simResults.radiativeForcing)}
              unit="W/m²"
              sublabel="ΔF ≈ −21 × SAOD"
            />
            <MetricCard
              label={tr('Refroidissement maximal', 'Peak surface cooling')}
              accent="glacier"
              value={String(simResults.estimatedCooling)}
              unit="°C"
              sublabel={tr('Transitoire sur 12 à 24 mois', 'Transient over 12–24 months')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono text-center bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">
                {tr('Année 1', 'Year 1')}
              </span>
              <strong className="text-[#A65339] dark:text-[#DC896E]">
                {tr('100 % de l’impact', '100% of impact')}
              </strong>
            </div>
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">
                {tr('Année 2', 'Year 2')}
              </span>
              <strong className="text-[#8F6420] dark:text-[#DFB468]">
                {tr('~37 % résiduel', '~37% residual')}
              </strong>
            </div>
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">
                {tr('Année 3', 'Year 3')}
              </span>
              <strong className="text-[#526059] dark:text-[#B8C4BD]">
                {tr('< 10 % (retour au fond)', '< 10% (back to baseline)')}
              </strong>
            </div>
          </div>
        </section>
      )}

      <ContextualBanner
        screenId="volcano_saod"
        title={tr(
          'Forçage radiatif volcanique & épaisseur optique SAOD',
          'Volcanic Radiative Forcing & Optical Depth (SAOD)'
        )}
        howItWorks={tr(
          'Naviguez entre les 4 onglets (Graphiques, Éruptions majeures, Échelle VEI, Simulateur SO₂), zoomez sur Pinatubo ou El Chichón et testez différentes masses de soufre.',
          'Switch across the 4 tabs (Charts, Major Eruptions, VEI Scale, SO₂ Simulator), zoom into Pinatubo or El Chichón, and test different sulfur injection masses.'
        )}
        summary={tr(
          "Les grandes éruptions explosives injectent du SO₂ dans la stratosphère, créant un voile d'aérosols sulfatés qui réfléchit la lumière solaire pendant 1 à 3 ans.",
          'Major explosive eruptions inject SO₂ into the stratosphere, creating a sulfate aerosol veil that reflects sunlight for 1 to 3 years.'
        )}
        sourceOrg="NASA GISS (Sato et al.) & Smithsonian Global Volcanism Program"
        methodologyNote={tr(
          'Épaisseur optique des aérosols stratosphériques à 550 nm reliée au forçage par ΔF ≈ -21 × SAOD (W/m²).',
          'Stratospheric aerosol optical depth at 550 nm related to forcing via ΔF ≈ -21 × SAOD (W/m²).'
        )}
        keyTakeaway={tr(
          "Contrairement au CO₂ persistant sur des siècles, le forçage volcanique est un choc transitoire qui s'estompe en 2 à 3 ans par sédimentation.",
          'Unlike CO₂ which persists for centuries, volcanic forcing is a short-lived shock that decays within 2 to 3 years via sedimentation.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Formulation physique du forçage volcanique (Hansen et al. / Sato et al.)',
          'Physical Formulation of Volcanic Forcing (Hansen et al. / Sato et al.)'
        )}
        subtitle={tr(
          'Mécanisme de conversion photochimique SO₂ → H₂SO₄ et décroissance exponentielle',
          'Photochemical SO₂ → H₂SO₄ conversion and exponential decay mechanism'
        )}
        icon={<ShieldCheck className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            {tr(
              'Les modélisations radiatives de la NASA relient l’épaisseur optique moyenne globale à 550 nm (SAOD) au forçage instantané :',
              'NASA radiative transfer models relate global mean 550 nm optical depth (SAOD) to instantaneous radiative forcing:'
            )}
          </p>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#A65339] dark:text-[#DC896E]">
            ΔF_volcan ≈ −21 × SAOD (W/m²)
          </div>
          <p>
            {tr(
              'Lors du pic du Pinatubo en 1992 (SAOD ≈ 0,155), le forçage a atteint environ ',
              'During the 1992 Pinatubo peak (SAOD ≈ 0.155), forcing reached about '
            )}
            <strong>−3.3 W/m²</strong>
            {tr(
              ', provoquant un creux thermique visible sur la courbe GISTEMP avant le retour sur la tendance séculaire dès 1994–1995.',
              ', producing a clear cooling dip in the GISTEMP curve before returning to the secular warming trend by 1994–1995.'
            )}
          </p>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
