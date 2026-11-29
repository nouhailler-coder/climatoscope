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
  Calculator,
  SlidersHorizontal,
} from 'lucide-react';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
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
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type ChartMode = 'saod' | 'combined-temp' | 'forcing';
type PeriodFilter = 'all' | 'satellite' | 'pinatubo' | 'el-chichon' | 'hunga-tonga';

interface VeiLevel {
  level: number;
  label: string;
  ejectaVolume: string;
  plumeHeight: string;
  frequency: string;
  historicalExample: string;
  climateImpact: string;
}

const VEI_LEVELS: VeiLevel[] = [
  {
    level: 0,
    label: 'Hawaïen (Effusif)',
    ejectaVolume: '< 10 000 m³',
    plumeHeight: '< 100 m',
    frequency: 'Quotidien / Continu',
    historicalExample: 'Kīlauea (Hawaï)',
    climateImpact: 'Nul (pas d’injection stratosphérique)',
  },
  {
    level: 1,
    label: 'Strombolien',
    ejectaVolume: '> 10 000 m³',
    plumeHeight: '100 m – 1 km',
    frequency: 'Quotidien',
    historicalExample: 'Stromboli (Italie)',
    climateImpact: 'Nul',
  },
  {
    level: 2,
    label: 'Vulcanien',
    ejectaVolume: '> 1 000 000 m³',
    plumeHeight: '1 – 5 km',
    frequency: 'Hebdomadaire',
    historicalExample: 'Galeras (Colombie, 1992)',
    climateImpact: 'Nul (confiné à la troposphère basse)',
  },
  {
    level: 3,
    label: 'Sub-Plinien',
    ejectaVolume: '> 10 000 000 m³',
    plumeHeight: '3 – 15 km',
    frequency: 'Annuel (~25/an)',
    historicalExample: 'Nevado del Ruiz (1985)',
    climateImpact: 'Négligeable (retombée rapide)',
  },
  {
    level: 4,
    label: 'Plinien',
    ejectaVolume: '> 0,1 km³',
    plumeHeight: '10 – 25 km',
    frequency: '~1 fois par an',
    historicalExample: 'Eyjafjallajökull (2010)',
    climateImpact: 'Faible à modéré local si riche en SO₂',
  },
  {
    level: 5,
    label: 'Paroxystique',
    ejectaVolume: '> 1 km³',
    plumeHeight: '> 25 km (stratosphère)',
    frequency: '~1 tous les 10–12 ans',
    historicalExample: 'El Chichón (1982), Hunga Tonga (2022), Agung (1963)',
    climateImpact: 'Important : forçage mondial transitoire (-0,2 °C à -0,3 °C)',
  },
  {
    level: 6,
    label: 'Colossal',
    ejectaVolume: '> 10 km³',
    plumeHeight: '> 30 km (haute stratosphère)',
    frequency: '~1 tous les 100 ans',
    historicalExample: 'Pinatubo (1991), Krakatoa (1883), Novarupta (1912)',
    climateImpact: 'Majeur : voile global, baisse de ~0,4 °C à 0,5 °C pendant 2–3 ans',
  },
  {
    level: 7,
    label: 'Super-Colossal',
    ejectaVolume: '> 100 km³',
    plumeHeight: '> 40 km',
    frequency: '~1 tous les 1 000 ans',
    historicalExample: 'Tambora (1815 — « année sans été »)',
    climateImpact: 'Sévère : perturbation multi-annuelle (-1 °C à -1,5 °C)',
  },
  {
    level: 8,
    label: 'Méga-Colossal (Supervolcan)',
    ejectaVolume: '> 1 000 km³',
    plumeHeight: '> 50 km',
    frequency: '~1 tous les 50 000 ans',
    historicalExample: 'Toba (~74 000 BP), Yellowstone',
    climateImpact: 'Hiver volcanique pluriannuel majeur',
  },
];

export const VolcanoPage: React.FC = () => {
  const { theme } = useTheme();
  const palette = getChartPalette(theme);
  const volcanoColor = getDomainColor('volcano', theme);
  const tempColor = getDomainColor('temperature', theme);
  const oceanColor = getDomainColor('ocean', theme);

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
        category="Forçages Radiatifs"
        title="Volcanisme & Aérosols stratosphériques"
        description="Épaisseur optique des aérosols stratosphériques à 550 nm (NASA GISS SAOD), indice d’explosivité VEI et forçage radiatif transitoire des grandes éruptions."
        helpTitle="Aérosols volcaniques stratosphériques"
        helpContent="Les éruptions paroxystiques injectent du SO₂ au-delà de la tropopause, formant un voile d'acide sulfurique (H₂SO₄) qui réfléchit la lumière solaire pendant 1 à 3 ans."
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
          label="SAOD actuelle (550 nm)"
          accent="terracotta"
          loading={volcano.loading}
          value={latestSaod?.value != null ? latestSaod.value.toFixed(3) : 'Donnée indisponible'}
          referenceDate={latestSaod?.timestamp}
          sublabel="NASA GISS Sato et al."
        />
        <MetricCard
          label="Pic moderne (Pinatubo 1991)"
          accent="ochre"
          value="0,155"
          trend="−3,3 W/m² · −0,4 °C (1992)"
          sublabel="20 Mt de SO₂ injectées"
        />
        <MetricCard
          label="Temps de résorption"
          accent="ocean"
          value="1 – 3"
          unit="ans"
          sublabel="Sédimentation stratosphérique (~12 mois e-folding)"
        />
        <MetricCard
          label="Formule empirique"
          accent="neutral"
          value="−21 × SAOD"
          unit="W/m²"
          sublabel="Hansen et al. / NASA GISS"
        />
      </section>

      {/* Section View Tabs */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-2 flex flex-wrap gap-1">
        {[
          { id: 'chart' as const, label: 'Graphiques & Couplage' },
          { id: 'eruptions' as const, label: `Éruptions majeures (${MAJOR_ERUPTIONS.length})` },
          { id: 'vei-scale' as const, label: 'Échelle VEI & Règle du soufre' },
          { id: 'simulator' as const, label: 'Simulateur SO₂' },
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
                  ? 'Couplage SAOD et anomalie thermique mondiale (GISTEMP)'
                  : chartMode === 'saod'
                  ? 'Épaisseur optique des aérosols stratosphériques (SAOD 550 nm)'
                  : 'Forçage radiatif volcanique calculé (ΔF en W/m²)'
              }
              subtitle="Sources : NASA GISS (Sato et al.) & GISTEMP v4"
              controls={
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                  <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1">
                    {[
                      { id: 'combined-temp' as ChartMode, label: 'SAOD + Température' },
                      { id: 'saod' as ChartMode, label: 'SAOD seule' },
                      { id: 'forcing' as ChartMode, label: 'Forçage ΔF (W/m²)' },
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
                      { id: 'satellite', label: '1970–présent' },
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
                    Les pics du Pinatubo (1991) et d’El Chichón (1982) coïncident avec un refroidissement global transitoire de 12 à 24 mois.
                  </span>
                  <span className="font-mono text-[11px] shrink-0">Résorption en 2–3 ans</span>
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
                        if (name === 'SAOD') return [`${val} (adimensionnel)`, 'Épaisseur optique SAOD'];
                        if (name === 'Température')
                          return [`${Number(val) > 0 ? '+' : ''}${val} °C`, 'Anomalie GISTEMP'];
                        if (name === 'Forçage') return [`${val} W/m²`, 'Forçage radiatif estimé'];
                        return [String(val), String(name ?? '')];
                      }}
                      labelFormatter={(label) => {
                        const erupt = MAJOR_ERUPTIONS.find((e) => e.year.toString() === label);
                        return `Année ${label}${erupt ? ` — ${erupt.name} (VEI ${erupt.vei})` : ''}`;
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
                        name="Température"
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
                        name="Forçage"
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
                Éruptions majeures de l’ère instrumentale
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                Sélectionnez un événement pour consulter son injection de SO₂ et son impact thermique.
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
                      {erupt.name}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] mt-2 truncate">
                    {erupt.country}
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
                    {selectedEruption.name}
                  </h4>
                  <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                    ({selectedEruption.date}) · VEI {selectedEruption.vei}/8
                  </span>
                </div>
                <div className="text-xs text-[#78847D] dark:text-[#98A59E] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>
                    {selectedEruption.country} · {selectedEruption.volcano}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                {selectedEruption.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    SO₂ injecté
                  </span>
                  <strong className="text-sm text-[#26352F] dark:text-[#EDF1EE] mt-0.5 block">
                    {selectedEruption.so2InjectedMt} Mt
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    Pic SAOD (550 nm)
                  </span>
                  <strong className="text-sm text-[#A65339] dark:text-[#DC896E] mt-0.5 block">
                    {selectedEruption.peakSaod}
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    Forçage crête
                  </span>
                  <strong className="text-sm text-[#3F6F89] dark:text-[#8DC0DA] mt-0.5 block">
                    {selectedEruption.peakRadiativeForcingWm2 > 0 ? '+' : ''}
                    {selectedEruption.peakRadiativeForcingWm2} W/m²
                  </strong>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <span className="text-[11px] font-sans text-[#78847D] dark:text-[#98A59E] block">
                    Impact thermique
                  </span>
                  <strong className="text-sm text-[#3F6F89] dark:text-[#8DC0DA] mt-0.5 block">
                    {selectedEruption.globalCoolingAnomalyC > 0 ? '+' : ''}
                    {selectedEruption.globalCoolingAnomalyC} °C
                  </strong>
                </div>
              </div>

              {selectedEruption.id === 'hunga-tonga-2022' && (
                <div className="p-3.5 rounded-xl bg-[#EAF2F5] dark:bg-[#1A2830] border border-[#CFE0E8] dark:border-[#2A3F4B] text-xs text-[#26352F] dark:text-[#D5DDD8] leading-relaxed">
                  <strong>Singularité physique de Hunga Tonga :</strong> éruption sous-marine ayant vaporisé environ 150 Mt d’eau de mer jusqu’à 57 km d’altitude tout en injectant peu de soufre (0,4 Mt). La vapeur d’eau étant un gaz à effet de serre, l’événement a généré un léger forçage positif inhabituel.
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
                Indice d’explosivité volcanique (VEI — Newhall & Self, 1982)
              </h3>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                Échelle logarithmique de 0 à 8 fondée sur le volume de téphra éjecté et la hauteur du panache.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#E7EBE6] dark:border-[#2B3530] text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    <th className="py-2.5 px-3 font-sans font-medium">Indice</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Classification</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Volume</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Panache</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Fréquence</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Exemple</th>
                    <th className="py-2.5 px-3 font-sans font-medium">Impact climatique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3EF] dark:divide-[#26302B]">
                  {VEI_LEVELS.map((v) => (
                    <tr key={v.level} className="hover:bg-[#F7F8F5] dark:hover:bg-[#171E1B] transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-[#A65339] dark:text-[#DC896E]">
                        VEI {v.level}
                      </td>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#26352F] dark:text-[#EDF1EE]">
                        {v.label}
                      </td>
                      <td className="py-2.5 px-3 text-[#526059] dark:text-[#B8C4BD]">{v.ejectaVolume}</td>
                      <td className="py-2.5 px-3 text-[#3F6F89] dark:text-[#8DC0DA]">{v.plumeHeight}</td>
                      <td className="py-2.5 px-3 text-[#78847D] dark:text-[#98A59E]">{v.frequency}</td>
                      <td className="py-2.5 px-3 font-sans text-[#8F6420] dark:text-[#DFB468]">
                        {v.historicalExample}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[#526059] dark:text-[#B8C4BD]">
                        {v.climateImpact}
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
                1. Les cendres retombent en quelques jours
              </strong>
              <p>
                Le VEI mesure le volume de roches et cendres éjectées, mais 99 % de ces particules denses sédimentent en quelques jours à quelques semaines sans modifier durablement le climat.
              </p>
            </div>
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-1.5">
              <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium block">
                2. Seul le soufre stratosphérique agit à 1–3 ans
              </strong>
              <p>
                Le moteur climatique réel est la masse de <strong>SO₂ gazeux</strong> franchissant la tropopause (&gt; 15 km), qui s’oxyde en aérosols sulfatés à l’abri des précipitations.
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
              Simulateur de forçage volcanique instantané
            </h3>
            <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
              Estimez la SAOD maximale, le forçage radiatif et la baisse thermique transitoire selon la masse de SO₂ stratosphérique.
            </p>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="so2-sim-slider"
                className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Masse de SO₂ injectée dans la stratosphère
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
                { name: 'Mont Agung 1963', so2: 12 },
                { name: 'El Chichón 1982', so2: 14 },
                { name: 'Pinatubo 1991', so2: 20 },
                { name: 'Super-éruption', so2: 35 },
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
              label="Pic SAOD estimé"
              accent="terracotta"
              value={String(simResults.peakSaod)}
              sublabel={`~ ${simSo2} × 0,00775`}
            />
            <MetricCard
              label="Forçage radiatif crête"
              accent="ocean"
              value={String(simResults.radiativeForcing)}
              unit="W/m²"
              sublabel="ΔF ≈ −21 × SAOD"
            />
            <MetricCard
              label="Refroidissement maximal"
              accent="glacier"
              value={String(simResults.estimatedCooling)}
              unit="°C"
              sublabel="Transitoire sur 12 à 24 mois"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono text-center bg-[#F7F8F5] dark:bg-[#171E1B] p-4 rounded-xl border border-[#E7EBE6] dark:border-[#28322D]">
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">Année 1</span>
              <strong className="text-[#A65339] dark:text-[#DC896E]">100 % de l’impact</strong>
            </div>
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">Année 2</span>
              <strong className="text-[#8F6420] dark:text-[#DFB468]">~37 % résiduel</strong>
            </div>
            <div>
              <span className="text-[#78847D] dark:text-[#98A59E] block font-sans">Année 3</span>
              <strong className="text-[#526059] dark:text-[#B8C4BD]">&lt; 10 % (retour au fond)</strong>
            </div>
          </div>
        </section>
      )}

      <ContextualBanner
        screenId="volcano_saod"
        title="Forçage radiatif volcanique & épaisseur optique SAOD"
        summary="Les grandes éruptions explosives injectent du SO₂ dans la stratosphère, créant un voile d'aérosols sulfatés qui réfléchit la lumière solaire pendant 1 à 3 ans."
        sourceOrg="NASA GISS (Sato et al.) & Smithsonian Global Volcanism Program"
        methodologyNote="Épaisseur optique des aérosols stratosphériques à 550 nm reliée au forçage par ΔF ≈ -21 × SAOD (W/m²)."
        keyTakeaway="Contrairement au CO₂ persistant sur des siècles, le forçage volcanique est un choc transitoire qui s'estompe en 2 à 3 ans par sédimentation."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Formulation physique du forçage volcanique (Hansen et al. / Sato et al.)"
        subtitle="Mécanisme de conversion photochimique SO₂ → H₂SO₄ et décroissance exponentielle"
        icon={<ShieldCheck className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            Les modélisations radiatives de la NASA relient l’épaisseur optique moyenne globale à 550 nm (SAOD) au forçage instantané :
          </p>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#A65339] dark:text-[#DC896E]">
            ΔF_volcan ≈ −21 × SAOD (W/m²)
          </div>
          <p>
            Lors du pic du Pinatubo en 1992 (SAOD ≈ 0,155), le forçage a atteint environ <strong>−3,3 W/m²</strong>, provoquant un creux thermique visible sur la courbe GISTEMP avant le retour sur la tendance séculaire dès 1994–1995.
          </p>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
