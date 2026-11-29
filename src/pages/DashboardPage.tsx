import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { NavTab } from '../components/common/Header';
import { ClimatoscopeLogo } from '../components/common/ClimatoscopeLogo';
import { useDataset } from '../hooks/useDataset';
import { calculateSeaIceTrend } from '../analysis/math';
import { formatScientificValue, formatAnomaly, formatYearOrMonth } from '../utils/formatters';
import { MetricCard, ChartCard, SectionHeader, LoadingState } from '../components/ui';
import { NAV_CATEGORIES } from '../data/navigation';
import { useTheme } from '../context/ThemeContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

type FlagshipSeriesKey = 'temperature' | 'co2' | 'ocean' | 'ice';

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { theme } = useTheme();
  const chartPalette = getChartPalette(theme);

  const temp = useDataset('temp-nasa-gistemp');
  const co2 = useDataset('co2-noaa-mauna-loa');
  const ocean = useDataset('ocean-ohc-argo-2000m');
  const ice = useDataset('seaice-arctic-september-nsidc');

  const [selectedFlagship, setSelectedFlagship] = useState<FlagshipSeriesKey>('temperature');

  // Latest observations directly from loaded datasets
  const tempData = temp.dataset?.data;
  const latestTemp = tempData && tempData.length > 0 ? tempData[tempData.length - 1] : undefined;
  const preindustrialAnomaly =
    latestTemp?.value != null ? Number((latestTemp.value + 0.28).toFixed(2)) : null;

  const co2Data = co2.dataset?.data;
  const latestCo2 = co2Data && co2Data.length > 0 ? co2Data[co2Data.length - 1] : undefined;

  const prevCo2 = useMemo(() => {
    if (!co2Data || co2Data.length < 2 || !latestCo2) return undefined;
    if (latestCo2.timestamp.includes('-')) {
      const [yearStr, monthStr] = latestCo2.timestamp.split('-');
      const targetTimestamp = `${parseInt(yearStr, 10) - 1}-${monthStr}`;
      const found = co2Data.find((p) => p.timestamp === targetTimestamp);
      if (found) return found;
      if (co2Data.length >= 13) return co2Data[co2Data.length - 13];
    } else {
      const targetYear = `${parseInt(latestCo2.timestamp, 10) - 1}`;
      const found = co2Data.find((p) => p.timestamp === targetYear);
      if (found) return found;
      return co2Data[co2Data.length - 2];
    }
    return undefined;
  }, [co2Data, latestCo2]);

  const co2DeltaYear =
    latestCo2 && prevCo2 ? Number((latestCo2.value - prevCo2.value).toFixed(2)) : null;

  const oceanData = ocean.dataset?.data;
  const latestOcean = oceanData && oceanData.length > 0 ? oceanData[oceanData.length - 1] : undefined;
  const prevOcean = oceanData && oceanData.length > 1 ? oceanData[oceanData.length - 2] : undefined;
  const oceanDeltaYear =
    latestOcean && prevOcean ? Number((latestOcean.value - prevOcean.value).toFixed(1)) : null;

  const iceData = ice.dataset?.data;
  const latestIce = iceData && iceData.length > 0 ? iceData[iceData.length - 1] : undefined;

  const iceTrend = useMemo(() => {
    if (!iceData || iceData.length < 3) return null;
    const pts = iceData
      .filter((d) => typeof d.value === 'number' && !isNaN(d.value))
      .map((d) => ({ year: parseInt(d.timestamp, 10), value: d.value }));
    return calculateSeaIceTrend(pts, 6.41);
  }, [iceData]);

  // Flagship Chart Configuration
  const flagshipConfig = useMemo(() => {
    const configs: Record<
      FlagshipSeriesKey,
      {
        label: string;
        title: string;
        subtitle: string;
        unit: string;
        color: string;
        targetTab: NavTab;
        sourceLabel: string;
        sourceUrl?: string;
        baselineZero: boolean;
        hook: typeof temp;
      }
    > = {
      temperature: {
        label: 'Température globale',
        title: 'Anomalie de température mondiale (1880 – présent)',
        subtitle: 'Écart annuel terre et océan par rapport à la période de référence 1951–1980 · NASA GISS GISTEMP v4',
        unit: '°C',
        color: getDomainColor('temperature', theme),
        targetTab: 'temperature',
        sourceLabel: 'NASA GISS',
        sourceUrl: temp.dataset?.metadata.sourceUrl,
        baselineZero: true,
        hook: temp,
      },
      co2: {
        label: 'CO₂ atmosphérique',
        title: 'Concentration atmosphérique en CO₂ à Mauna Loa',
        subtitle: 'Courbe de Keeling — mesures directes par spectroscopie infrarouge · NOAA GML',
        unit: 'ppm',
        color: getDomainColor('gases', theme),
        targetTab: 'co2',
        sourceLabel: 'NOAA GML',
        sourceUrl: co2.dataset?.metadata.sourceUrl,
        baselineZero: false,
        hook: co2,
      },
      ocean: {
        label: 'Océans (OHC)',
        title: 'Contenu thermique océanique mondial (0 – 2 000 m)',
        subtitle: 'Accumulation de chaleur dans la colonne océanique en Zettajoules · NOAA NCEI / Argo',
        unit: 'ZJ',
        color: getDomainColor('ocean', theme),
        targetTab: 'ocean',
        sourceLabel: 'NOAA / Argo',
        sourceUrl: ocean.dataset?.metadata.sourceUrl,
        baselineZero: true,
        hook: ocean,
      },
      ice: {
        label: 'Banquise arctique',
        title: 'Étendue minimale de la banquise arctique (septembre)',
        subtitle: 'Observations satellitaires passives micro-ondes depuis 1979 · NSIDC Sea Ice Index',
        unit: 'M km²',
        color: getDomainColor('ice', theme),
        targetTab: 'ice',
        sourceLabel: 'NSIDC',
        sourceUrl: ice.dataset?.metadata.sourceUrl,
        baselineZero: false,
        hook: ice,
      },
    };
    return configs[selectedFlagship];
  }, [selectedFlagship, theme, temp, co2, ocean, ice]);

  const flagshipPoints = useMemo(() => {
    return flagshipConfig.hook.dataset?.data || [];
  }, [flagshipConfig]);

  const flagshipPeriod = useMemo(() => {
    if (flagshipPoints.length === 0) return '';
    return `${flagshipPoints[0].timestamp} — ${flagshipPoints[flagshipPoints.length - 1].timestamp}`;
  }, [flagshipPoints]);

  return (
    <div className="space-y-14">
      {/* ZONE 1 — En-tête éditorial */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-[#E7EBE6] dark:border-[#2B3530]">
        <div className="lg:col-span-8 space-y-4">
          <ClimatoscopeLogo size="sm" />
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#26352F] dark:text-[#EDF1EE] leading-[1.15]">
            Comprendre notre climat
          </h1>
          <p className="text-base sm:text-lg text-[#526059] dark:text-[#B8C4BD] leading-relaxed max-w-2xl">
            Un observatoire scientifique indépendant pour lire les mesures climatiques ouvertes — sans bruit visuel, directement à la source des grands instituts de recherche.
          </p>
          <p className="text-xs sm:text-sm text-[#78847D] dark:text-[#98A59E] max-w-2xl leading-relaxed">
            Températures globales, gaz à effet de serre, chaleur océanique, banquises polaires et bilan radiatif spatial : chaque série présentée conserve son unité, sa période de référence et sa provenance vérifiable.
          </p>
        </div>

        {/* Discreet Atmospheric / Terrestrial Horizon Illustration */}
        <div className="lg:col-span-4 hidden sm:flex justify-end" aria-hidden="true">
          <div className="w-full max-w-[300px] rounded-2xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] p-5">
            <svg viewBox="0 0 260 140" fill="none" className="w-full h-auto">
              {/* Atmospheric Concentric Arcs */}
              <path
                d="M 20 112 A 110 80 0 0 1 240 112"
                stroke={theme === 'dark' ? '#2A3F4B' : '#CFE0E8'}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <path
                d="M 42 112 A 88 64 0 0 1 218 112"
                stroke={theme === 'dark' ? '#365C4A' : '#789681'}
                strokeWidth="1.3"
                opacity="0.7"
              />
              {/* Solar point */}
              <circle
                cx="196"
                cy="42"
                r="10"
                fill={theme === 'dark' ? '#2C2418' : '#F7F1E6'}
                stroke={theme === 'dark' ? '#D6A552' : '#B88635'}
                strokeWidth="1.4"
              />
              {/* Terrestrial curve */}
              <path
                d="M 16 112 C 62 112, 86 92, 130 92 C 174 92, 198 112, 244 112"
                fill={theme === 'dark' ? '#1A2830' : '#EAF2F5'}
                stroke={theme === 'dark' ? '#7BB0CA' : '#719DB5'}
                strokeWidth="1.5"
              />
              {/* Rising thermal signal */}
              <path
                d="M 28 102 C 70 100, 102 86, 138 78 C 172 70, 200 54, 232 48"
                stroke={theme === 'dark' ? '#DC896E' : '#C26B4F'}
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <circle cx="232" cy="48" r="3" fill={theme === 'dark' ? '#DC896E' : '#C26B4F'} />
              <line
                x1="16"
                y1="112"
                x2="244"
                y2="112"
                stroke={theme === 'dark' ? '#2B3530' : '#E7EBE6'}
                strokeWidth="1.2"
              />
            </svg>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[#78847D] dark:text-[#98A59E]">
              <span>Atmosphère · Océan</span>
              <span>Mesures ouvertes</span>
            </div>
          </div>
        </div>
      </section>

      {/* ZONE 2 — 4 Indicateurs essentiels */}
      <section className="space-y-5">
        <SectionHeader
          title="Indicateurs essentiels"
          subtitle="Quatre repères majeurs observés en continu pour suivre l’évolution du système climatique."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Température globale"
            accent="terracotta"
            loading={temp.loading}
            value={
              latestTemp?.value != null ? formatAnomaly(latestTemp.value) : 'Donnée indisponible'
            }
            unit={latestTemp?.value != null ? '°C' : undefined}
            trend={
              preindustrialAnomaly != null
                ? `~+${preindustrialAnomaly} °C vs 1850–1900`
                : undefined
            }
            referenceDate={latestTemp?.timestamp}
            sublabel="Réf. 1951–1980 · NASA GISS"
            helpTitle="Anomalie de température globale"
            helpContent="Écart de température moyenne à la surface des terres et des océans par rapport à la moyenne de référence 1951–1980 (NASA GISTEMP v4)."
            onClick={() => onNavigate('temperature')}
            actionLabel="Détails"
          />

          <MetricCard
            label="CO₂ atmosphérique"
            accent="forest"
            loading={co2.loading}
            value={
              latestCo2?.value != null
                ? formatScientificValue(latestCo2.value, '')
                : 'Donnée indisponible'
            }
            unit={latestCo2?.value != null ? 'ppm' : undefined}
            trend={
              co2DeltaYear !== null
                ? `${co2DeltaYear > 0 ? '+' : ''}${co2DeltaYear} ppm sur 1 an`
                : undefined
            }
            referenceDate={latestCo2?.timestamp}
            sublabel="Mauna Loa · NOAA GML"
            helpTitle="Dioxyde de carbone (Mauna Loa)"
            helpContent="Concentration molaire moyenne dans l'air sec mesurée à l'observatoire de référence de Mauna Loa à Hawaï depuis 1958."
            onClick={() => onNavigate('co2')}
            actionLabel="Détails"
          />

          <MetricCard
            label="Contenu thermique océanique"
            accent="ocean"
            loading={ocean.loading}
            value={
              latestOcean?.value != null
                ? formatScientificValue(latestOcean.value, '')
                : 'Donnée indisponible'
            }
            unit={latestOcean?.value != null ? 'ZJ' : undefined}
            trend={
              oceanDeltaYear !== null
                ? `${oceanDeltaYear > 0 ? '+' : ''}${oceanDeltaYear} ZJ / an`
                : undefined
            }
            referenceDate={latestOcean?.timestamp}
            sublabel="0–2 000 m · Argo / NOAA"
            helpTitle="Chaleur stockée dans les océans"
            helpContent="Chaleur accumulée dans les 2 000 premiers mètres des océans en Zettajoules (10²¹ J). Plus de 90 % de l'excédent énergétique terrestre s'y accumule."
            onClick={() => onNavigate('ocean')}
            actionLabel="Détails"
          />

          <MetricCard
            label="Banquise arctique"
            accent="glacier"
            loading={ice.loading}
            value={latestIce?.value != null ? `${latestIce.value.toFixed(2)}` : 'Donnée indisponible'}
            unit={latestIce?.value != null ? 'M km²' : undefined}
            trend={
              iceTrend
                ? `${iceTrend.decadalRatePercent > 0 ? '+' : ''}${iceTrend.decadalRatePercent}% / décennie`
                : undefined
            }
            referenceDate={latestIce?.timestamp ? `Sept. ${latestIce.timestamp}` : undefined}
            sublabel="Minimum estival · NSIDC"
            helpTitle="Étendue minimale arctique"
            helpContent="Surface océanique couverte à au moins 15 % de glace de mer lors du minimum annuel de septembre en Arctique."
            onClick={() => onNavigate('ice')}
            actionLabel="Détails"
          />
        </div>
      </section>

      {/* ZONE 3 — Visualisation principale */}
      <section className="space-y-5">
        <SectionHeader
          title="Évolution observée"
          subtitle="Sélectionnez un indicateur pour inspecter sa trajectoire historique avant d’ouvrir le module complet."
        />

        <ChartCard
          title={flagshipConfig.title}
          subtitle={flagshipConfig.subtitle}
          headerRight={
            <button
              type="button"
              onClick={() => onNavigate(flagshipConfig.targetTab)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#24312B] hover:bg-[#E7EBE6] dark:hover:bg-[#2F3D37] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] transition-colors cursor-pointer"
            >
              <span>Approfondir dans le module</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          }
          controls={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 text-xs">
                {(
                  [
                    { id: 'temperature', label: 'Température globale' },
                    { id: 'co2', label: 'CO₂ atmosphérique' },
                    { id: 'ocean', label: 'Chaleur océanique' },
                    { id: 'ice', label: 'Banquise arctique' },
                  ] as Array<{ id: FlagshipSeriesKey; label: string }>
                ).map((item) => {
                  const active = selectedFlagship === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedFlagship(item.id)}
                      className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                        active
                          ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                          : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
                Unité : <strong className="text-[#26352F] dark:text-[#EDF1EE]">{flagshipConfig.unit}</strong>
                {flagshipPeriod && <> · Période : {flagshipPeriod}</>}
              </div>
            </div>
          }
          footer={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: flagshipConfig.color }}
                  aria-hidden="true"
                />
                <span>{flagshipConfig.label} ({flagshipConfig.unit})</span>
              </div>
              {flagshipConfig.sourceUrl && (
                <a
                  href={flagshipConfig.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium"
                >
                  <span>Source officielle : {flagshipConfig.sourceLabel}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          }
        >
          {flagshipConfig.hook.loading ? (
            <LoadingState />
          ) : (
            <div className="h-[320px] sm:h-[380px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={flagshipPoints} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id={`dashGrad-${selectedFlagship}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={flagshipConfig.color} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={flagshipConfig.color} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.grid} />
                  <XAxis
                    dataKey="timestamp"
                    stroke={chartPalette.axis}
                    tick={{ fontSize: 11, fill: chartPalette.tick, fontFamily: 'var(--font-mono)' }}
                    tickFormatter={(v) => (String(v).length > 4 ? String(v).substring(0, 4) : String(v))}
                    minTickGap={40}
                  />
                  <YAxis
                    stroke={chartPalette.axis}
                    tick={{ fontSize: 11, fill: chartPalette.tick, fontFamily: 'var(--font-mono)' }}
                    domain={['auto', 'auto']}
                    unit={` ${flagshipConfig.unit}`}
                    width={68}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartPalette.tooltipBg,
                      borderColor: chartPalette.tooltipBorder,
                      borderRadius: '0.75rem',
                      boxShadow: '0 8px 24px rgba(38, 53, 47, 0.1)',
                      color: chartPalette.tooltipText,
                      fontSize: '12px',
                    }}
                    labelStyle={{ color: chartPalette.tooltipMuted, fontFamily: 'var(--font-mono)', marginBottom: '4px' }}
                    labelFormatter={(lbl: any) => formatYearOrMonth(String(lbl ?? ''))}
                    formatter={(val: any) => [
                      `${Number(val).toFixed(2)} ${flagshipConfig.unit}`,
                      flagshipConfig.label,
                    ]}
                  />
                  {flagshipConfig.baselineZero && (
                    <ReferenceLine y={0} stroke={chartPalette.zeroLine} strokeDasharray="4 4" />
                  )}
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={flagshipConfig.color}
                    strokeWidth={2.2}
                    fill={`url(#dashGrad-${selectedFlagship})`}
                    dot={false}
                    activeDot={{ r: 4.5, fill: flagshipConfig.color }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </section>

      {/* ZONE 4 — Exploration thématique (6 catégories) */}
      <section className="space-y-5">
        <SectionHeader
          title="Exploration thématique"
          subtitle="Accédez aux 14 modules scientifiques regroupés par domaine physique et outils d’analyse."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {NAV_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif text-base font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                  {category.title}
                </h3>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] leading-relaxed">
                  {category.description}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#F0F3EF] dark:border-[#26302B]">
                {category.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left bg-[#F7F8F5] dark:bg-[#171E1B] hover:bg-[#EAF2EE] dark:hover:bg-[#23322A] text-[#26352F] dark:text-[#EDF1EE] transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate group-hover:text-[#365C4A] dark:group-hover:text-[#8CAE96]">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] truncate">
                        {item.institutions}
                      </div>
                    </div>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#78847D] group-hover:text-[#365C4A] dark:group-hover:text-[#8CAE96] group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
