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
import { ArrowRight, ExternalLink, FileText } from 'lucide-react';
import { NavTab } from '../components/common/Header';
import { ClimatoscopeLogo } from '../components/common/ClimatoscopeLogo';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import { PageVisualPlate } from '../components/common/PageVisualPlate';
import { useDataset } from '../hooks/useDataset';
import { calculateSeaIceTrend } from '../analysis/math';
import { formatScientificValue, formatAnomaly, formatYearOrMonth } from '../utils/formatters';
import { MetricCard, ChartCard, SectionHeader, LoadingState } from '../components/ui';
import { getLocalizedNavCategories } from '../data/navigation';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

type FlagshipSeriesKey = 'temperature' | 'co2' | 'ocean' | 'ice';

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const chartPalette = getChartPalette(theme);
  const navCategories = useMemo(() => getLocalizedNavCategories(language), [language]);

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
        label: tr('Température globale', 'Global temperature'),
        title: tr(
          'Anomalie de température mondiale (1880 – présent)',
          'Global temperature anomaly (1880 – present)'
        ),
        subtitle: tr(
          'Écart annuel terre et océan par rapport à la période de référence 1951–1980 · NASA GISS GISTEMP v4',
          'Annual land & ocean departure from the 1951–1980 baseline · NASA GISS GISTEMP v4'
        ),
        unit: '°C',
        color: getDomainColor('temperature', theme),
        targetTab: 'temperature',
        sourceLabel: 'NASA GISS',
        sourceUrl: temp.dataset?.metadata.sourceUrl,
        baselineZero: true,
        hook: temp,
      },
      co2: {
        label: tr('CO₂ atmosphérique', 'Atmospheric CO₂'),
        title: tr(
          'Concentration atmosphérique en CO₂ à Mauna Loa',
          'Atmospheric CO₂ concentration at Mauna Loa'
        ),
        subtitle: tr(
          'Courbe de Keeling — mesures directes par spectroscopie infrarouge · NOAA GML',
          'Keeling Curve — direct infrared spectroscopy measurements · NOAA GML'
        ),
        unit: 'ppm',
        color: getDomainColor('gases', theme),
        targetTab: 'co2',
        sourceLabel: 'NOAA GML',
        sourceUrl: co2.dataset?.metadata.sourceUrl,
        baselineZero: false,
        hook: co2,
      },
      ocean: {
        label: tr('Océans (OHC)', 'Oceans (OHC)'),
        title: tr(
          'Contenu thermique océanique mondial (0 – 2 000 m)',
          'Global ocean heat content (0 – 2,000 m)'
        ),
        subtitle: tr(
          'Accumulation de chaleur dans la colonne océanique en Zettajoules · NOAA NCEI / Argo',
          'Heat accumulation across the ocean column in Zettajoules · NOAA NCEI / Argo'
        ),
        unit: 'ZJ',
        color: getDomainColor('ocean', theme),
        targetTab: 'ocean',
        sourceLabel: 'NOAA / Argo',
        sourceUrl: ocean.dataset?.metadata.sourceUrl,
        baselineZero: true,
        hook: ocean,
      },
      ice: {
        label: tr('Banquise arctique', 'Arctic sea ice'),
        title: tr(
          'Étendue minimale de la banquise arctique (septembre)',
          'Arctic sea ice minimum extent (September)'
        ),
        subtitle: tr(
          'Observations satellitaires passives micro-ondes depuis 1979 · NSIDC Sea Ice Index',
          'Passive microwave satellite observations since 1979 · NSIDC Sea Ice Index'
        ),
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
  }, [selectedFlagship, theme, temp, co2, ocean, ice, tr]);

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
            {tr('Comprendre notre climat', 'Understanding our climate')}
          </h1>
          <p className="text-base sm:text-lg text-[#526059] dark:text-[#B8C4BD] leading-relaxed max-w-2xl">
            {tr(
              'Un observatoire scientifique indépendant pour lire les mesures climatiques ouvertes — sans bruit visuel, directement à la source des grands instituts de recherche.',
              'An independent scientific observatory for reading open climate measurements — without visual noise, straight from leading research institutes.'
            )}
          </p>
          <p className="text-xs sm:text-sm text-[#78847D] dark:text-[#98A59E] max-w-2xl leading-relaxed">
            {tr(
              'Températures globales, gaz à effet de serre, chaleur océanique, banquises polaires et bilan radiatif spatial : chaque série présentée conserve son unité, sa période de référence et sa provenance vérifiable.',
              'Global temperatures, greenhouse gases, ocean heat, polar sea ice, and satellite radiation budgets: every series preserves its physical unit, baseline period, and verifiable provenance.'
            )}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigate('docs')}
              className="inline-flex items-center gap-1.5 text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Documentation de l’application', 'Application Documentation')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('encyclopedia')}
              className="inline-flex items-center gap-1.5 text-[#526059] dark:text-[#B8C4BD] hover:text-[#365C4A] dark:hover:text-[#8CAE96] hover:underline cursor-pointer"
            >
              <span>{tr('Encyclopédie du climat', 'Climate Encyclopedia')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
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
              <span>{tr('Atmosphère · Océan', 'Atmosphere · Ocean')}</span>
              <span>{tr('Mesures ouvertes', 'Open measurements')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Onboarding contextuel du tableau de bord */}
      <ContextualBanner
        screenId="dashboard"
        defaultOpen={true}
        title={tr('Observatoire général ClimatOSCOPE', 'ClimatOSCOPE General Observatory')}
        howItWorks={tr(
          'Cliquez sur l’une des 4 cartes d’indicateurs pour ouvrir son module détaillé, utilisez les onglets du graphique pour basculer de courbe, ou ouvrez le menu Hamburger (≡) pour parcourir les 14 outils et l’Encyclopédie classés par thème.',
          'Click any of the 4 indicator cards to open its detailed module, use the chart tabs to switch curves, or open the Hamburger menu (≡) to browse all 14 tools and the Encyclopedia by theme.'
        )}
        summary={tr(
          'Vue synthétique des 4 marqueurs cardinaux du système climatique : température de surface, CO₂ atmosphérique, chaleur océanique et banquise arctique.',
          'Unified overview of four cardinal climate markers: surface temperature, atmospheric CO₂, ocean heat content, and Arctic sea ice.'
        )}
        sourceOrg="NASA GISS · NOAA GML & NCEI · Argo · NSIDC"
        methodologyNote={tr(
          'Chaque chiffre affiché provient directement des séries instrumentales officielles mises en cache localement (IndexedDB) pour la consultation hors ligne.',
          'Each figure comes directly from official instrumental series cached locally (IndexedDB) for offline inspection.'
        )}
        keyTakeaway={tr(
          'Survolez ou touchez les icônes (?) à côté de chaque carte ou champ pour afficher une explication scientifique concise.',
          'Hover or tap the (?) icons next to any card or control to display a concise scientific explanation.'
        )}
      />

      {/* ZONE 2 — 4 Indicateurs essentiels */}
      <section className="space-y-5">
        <SectionHeader
          title={tr('Indicateurs essentiels', 'Essential indicators')}
          subtitle={tr(
            'Quatre repères majeurs observés en continu pour suivre l’évolution du système climatique.',
            'Four key benchmarks monitored continuously to track the evolution of the climate system.'
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label={tr('Température globale', 'Global temperature')}
            accent="terracotta"
            loading={temp.loading}
            value={
              latestTemp?.value != null
                ? formatAnomaly(latestTemp.value)
                : tr('Donnée indisponible', 'Data unavailable')
            }
            unit={latestTemp?.value != null ? '°C' : undefined}
            trend={
              preindustrialAnomaly != null
                ? `~+${preindustrialAnomaly} °C vs 1850–1900`
                : undefined
            }
            referenceDate={latestTemp?.timestamp}
            sublabel={tr('Réf. 1951–1980 · NASA GISS', 'Base 1951–1980 · NASA GISS')}
            helpTitle={tr('Anomalie de température globale', 'Global temperature anomaly')}
            helpContent={tr(
              'Écart de température moyenne à la surface des terres et des océans par rapport à la moyenne de référence 1951–1980 (NASA GISTEMP v4).',
              'Departure of mean land and ocean surface temperature relative to the 1951–1980 baseline mean (NASA GISTEMP v4).'
            )}
            onClick={() => onNavigate('temperature')}
            actionLabel={tr('Détails', 'Details')}
          />

          <MetricCard
            label={tr('CO₂ atmosphérique', 'Atmospheric CO₂')}
            accent="forest"
            loading={co2.loading}
            value={
              latestCo2?.value != null
                ? formatScientificValue(latestCo2.value, '', 2, language)
                : tr('Donnée indisponible', 'Data unavailable')
            }
            unit={latestCo2?.value != null ? 'ppm' : undefined}
            trend={
              co2DeltaYear !== null
                ? `${co2DeltaYear > 0 ? '+' : ''}${co2DeltaYear} ppm ${tr('sur 1 an', 'over 1 yr')}`
                : undefined
            }
            referenceDate={latestCo2?.timestamp}
            sublabel="Mauna Loa · NOAA GML"
            helpTitle={tr('Dioxyde de carbone (Mauna Loa)', 'Carbon dioxide (Mauna Loa)')}
            helpContent={tr(
              "Concentration molaire moyenne dans l'air sec mesurée à l'observatoire de référence de Mauna Loa à Hawaï depuis 1958.",
              'Mean dry-air mole fraction measured at the Mauna Loa reference observatory in Hawaii since 1958.'
            )}
            onClick={() => onNavigate('co2')}
            actionLabel={tr('Détails', 'Details')}
          />

          <MetricCard
            label={tr('Contenu thermique océanique', 'Ocean heat content')}
            accent="ocean"
            loading={ocean.loading}
            value={
              latestOcean?.value != null
                ? formatScientificValue(latestOcean.value, '', 2, language)
                : tr('Donnée indisponible', 'Data unavailable')
            }
            unit={latestOcean?.value != null ? 'ZJ' : undefined}
            trend={
              oceanDeltaYear !== null
                ? `${oceanDeltaYear > 0 ? '+' : ''}${oceanDeltaYear} ZJ / ${tr('an', 'yr')}`
                : undefined
            }
            referenceDate={latestOcean?.timestamp}
            sublabel={tr('0–2 000 m · Argo / NOAA', '0–2,000 m · Argo / NOAA')}
            helpTitle={tr('Chaleur stockée dans les océans', 'Heat stored in the oceans')}
            helpContent={tr(
              "Chaleur accumulée dans les 2 000 premiers mètres des océans en Zettajoules (10²¹ J). Plus de 90 % de l'excédent énergétique terrestre s'y accumule.",
              'Heat accumulated in the upper 2,000 meters of the oceans in Zettajoules (10²¹ J). Over 90% of Earth’s excess energy accumulates there.'
            )}
            onClick={() => onNavigate('ocean')}
            actionLabel={tr('Détails', 'Details')}
          />

          <MetricCard
            label={tr('Banquise arctique', 'Arctic sea ice')}
            accent="glacier"
            loading={ice.loading}
            value={
              latestIce?.value != null
                ? `${latestIce.value.toFixed(2)}`
                : tr('Donnée indisponible', 'Data unavailable')
            }
            unit={latestIce?.value != null ? 'M km²' : undefined}
            trend={
              iceTrend
                ? `${iceTrend.decadalRatePercent > 0 ? '+' : ''}${iceTrend.decadalRatePercent}% / ${tr('décennie', 'decade')}`
                : undefined
            }
            referenceDate={latestIce?.timestamp ? `Sept. ${latestIce.timestamp}` : undefined}
            sublabel={tr('Minimum estival · NSIDC', 'Summer minimum · NSIDC')}
            helpTitle={tr('Étendue minimale arctique', 'Arctic minimum extent')}
            helpContent={tr(
              'Surface océanique couverte à au moins 15 % de glace de mer lors du minimum annuel de septembre en Arctique.',
              'Ocean surface covered by at least 15% sea ice during the annual September minimum in the Arctic.'
            )}
            onClick={() => onNavigate('ice')}
            actionLabel={tr('Détails', 'Details')}
          />
        </div>
      </section>

      {/* ZONE 3 — Visualisation principale */}
      <section className="space-y-5">
        <SectionHeader
          title={tr('Évolution observée', 'Observed evolution')}
          subtitle={tr(
            'Sélectionnez un indicateur pour inspecter sa trajectoire historique avant d’ouvrir le module complet.',
            'Select an indicator to inspect its historical trajectory before opening the full module.'
          )}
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
              <span>{tr('Approfondir dans le module', 'Explore full module')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          }
          controls={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 text-xs">
                  {(
                    [
                      { id: 'temperature', label: tr('Température globale', 'Global temperature') },
                      { id: 'co2', label: tr('CO₂ atmosphérique', 'Atmospheric CO₂') },
                      { id: 'ocean', label: tr('Chaleur océanique', 'Ocean heat') },
                      { id: 'ice', label: tr('Banquise arctique', 'Arctic sea ice') },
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
                <HelpTooltip
                  title={tr('Sélecteur d’indicateur principal', 'Main indicator selector')}
                  content={tr(
                    'Basculez instantanément entre les quatre courbes de référence mondiales avant d’ouvrir l’analyse complète du module.',
                    'Switch instantly between the four global reference curves before opening the full module analysis.'
                  )}
                />
              </div>

              <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
                {tr('Unité :', 'Unit:')}{' '}
                <strong className="text-[#26352F] dark:text-[#EDF1EE]">{flagshipConfig.unit}</strong>
                {flagshipPeriod && (
                  <>
                    {' '}
                    · {tr('Période :', 'Period:')} {flagshipPeriod}
                  </>
                )}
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
                  <span>
                    {tr('Source officielle :', 'Official source:')} {flagshipConfig.sourceLabel}
                  </span>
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
                    labelFormatter={(lbl: any) => formatYearOrMonth(String(lbl ?? ''), language)}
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
          title={tr('Exploration thématique', 'Thematic exploration')}
          subtitle={tr(
            'Accédez aux 16 modules scientifiques, documentaires et encyclopédiques regroupés par domaine physique et outils d’analyse.',
            'Access all 16 scientific, documentation, and encyclopedia modules grouped by physical domain and analytical tools.'
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {navCategories.map((category) => (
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

              <div className="space-y-2 pt-2 border-t border-[#F0F3EF] dark:border-[#26302B]">
                {category.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left bg-[#F7F8F5] dark:bg-[#171E1B] hover:bg-[#EAF2EE] dark:hover:bg-[#23322A] text-[#26352F] dark:text-[#EDF1EE] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PageVisualPlate tabId={item.id} variant="thumbnail" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate group-hover:text-[#365C4A] dark:group-hover:text-[#8CAE96]">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] truncate">
                          {item.institutions}
                        </div>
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
