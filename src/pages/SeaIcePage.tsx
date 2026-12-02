import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
  BarChart,
  Bar,
} from 'recharts';
import { Download, ExternalLink, Info, RotateCcw, SlidersHorizontal, Zap } from 'lucide-react';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import {
  PageHeader,
  MetricCard,
  ChartCard,
  CollapsiblePanel,
} from '../components/ui';
import { useDataset } from '../hooks/useDataset';
import { CacheStatus } from '../types/api';
import { getSeasonalCycleMonths, SeasonalCycleMonth } from '../data/baseline/seaice-nsidc';
import { calculateSeaIceTrend, SeaIceTrendResult } from '../analysis/math';
import { exportToCsv, exportToJson } from '../utils/export';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type IceViewMode = 'arctic-september' | 'antarctic-february' | 'both-poles' | 'seasonal-cycle';

const MONTH_NAME_EN: Record<string, string> = {
  Jan: 'Jan',
  'Fév': 'Feb',
  Mar: 'Mar',
  Avr: 'Apr',
  Mai: 'May',
  Juin: 'Jun',
  Juil: 'Jul',
  'Août': 'Aug',
  Sep: 'Sep',
  Oct: 'Oct',
  Nov: 'Nov',
  'Déc': 'Dec',
};

export const SeaIcePage: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const palette = getChartPalette(theme);
  const arcticColor = getDomainColor('ice', theme);
  const antarcticColor = getDomainColor('ocean', theme);
  const arcticBaselineColor = getDomainColor('biosphere', theme);
  const antarcticBaselineColor = getDomainColor('aerosols', theme);

  const [viewMode, setViewMode] = useState<IceViewMode>('arctic-september');
  const [albedoAreaLoss, setAlbedoAreaLoss] = useState<number>(2.8);
  const [avgSolarFlux, setAvgSolarFlux] = useState<number>(310);
  const [iceAlbedo, setIceAlbedo] = useState<number>(0.7);
  const [waterAlbedo, setWaterAlbedo] = useState<number>(0.06);

  const arcticSept = useDataset('seaice-arctic-september-nsidc');
  const antarcticFeb = useDataset('seaice-antarctic-february-nsidc');
  const seasonalCycle = useDataset('seaice-seasonal-cycle-nsidc');

  const referenceBaselines = useMemo(() => {
    const arcPoints = arcticSept.dataset?.data || [];
    const antPoints = antarcticFeb.dataset?.data || [];

    const compute1981_2010Mean = (points: typeof arcPoints, fallback: number) => {
      const baselinePts = points.filter((p) => {
        const y = parseInt(p.timestamp, 10);
        return y >= 1981 && y <= 2010 && typeof p.value === 'number' && !isNaN(p.value);
      });
      if (baselinePts.length >= 20) {
        const sum = baselinePts.reduce((acc, p) => acc + p.value, 0);
        return Number((sum / baselinePts.length).toFixed(2));
      }
      return fallback;
    };

    return {
      arctic: compute1981_2010Mean(arcPoints, 6.41),
      antarctic: compute1981_2010Mean(antPoints, 2.87),
    };
  }, [arcticSept.dataset?.data, antarcticFeb.dataset?.data]);

  const combinedAnnualData = useMemo(() => {
    const arcPoints = arcticSept.dataset?.data || [];
    const antPoints = antarcticFeb.dataset?.data || [];

    const yearSet = new Set<string>();
    arcPoints.forEach((d) => yearSet.add(d.timestamp));
    antPoints.forEach((d) => yearSet.add(d.timestamp));

    const arcMap = new Map<string, number>();
    arcPoints.forEach((d) => arcMap.set(d.timestamp, d.value));

    const antMap = new Map<string, number>();
    antPoints.forEach((d) => antMap.set(d.timestamp, d.value));

    const sortedYears = Array.from(yearSet).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    return sortedYears.map((yearStr) => {
      const year = parseInt(yearStr, 10);
      const arcVal = arcMap.has(yearStr) ? arcMap.get(yearStr)! : null;
      const antVal = antMap.has(yearStr) ? antMap.get(yearStr)! : null;

      return {
        year,
        arctic: arcVal,
        antarctic: antVal,
        arcticAnomaly: arcVal !== null ? Number((arcVal - referenceBaselines.arctic).toFixed(2)) : null,
        antarcticAnomaly:
          antVal !== null ? Number((antVal - referenceBaselines.antarctic).toFixed(2)) : null,
      };
    });
  }, [arcticSept.dataset?.data, antarcticFeb.dataset?.data, referenceBaselines]);

  const seasonalCycleData: SeasonalCycleMonth[] = useMemo(() => {
    const months = getSeasonalCycleMonths();
    if (language === 'fr') return months;
    return months.map((m) => ({
      ...m,
      monthName: MONTH_NAME_EN[m.monthName] ?? m.monthName,
    }));
  }, [seasonalCycle.dataset, language]);

  const latestArctic = useMemo(() => {
    for (let i = combinedAnnualData.length - 1; i >= 0; i--) {
      if (combinedAnnualData[i].arctic !== null) return combinedAnnualData[i];
    }
    return combinedAnnualData[combinedAnnualData.length - 1];
  }, [combinedAnnualData]);

  const latestAntarctic = useMemo(() => {
    for (let i = combinedAnnualData.length - 1; i >= 0; i--) {
      if (combinedAnnualData[i].antarctic !== null) return combinedAnnualData[i];
    }
    return combinedAnnualData[combinedAnnualData.length - 1];
  }, [combinedAnnualData]);

  const records = useMemo(() => {
    let minArc: { year: number; extent: number } | null = null;
    let minAnt: { year: number; extent: number } | null = null;

    combinedAnnualData.forEach((row) => {
      if (row.arctic !== null && (!minArc || row.arctic < minArc.extent)) {
        minArc = { year: row.year, extent: row.arctic };
      }
      if (row.antarctic !== null && (!minAnt || row.antarctic < minAnt.extent)) {
        minAnt = { year: row.year, extent: row.antarctic };
      }
    });

    return {
      arcticMin: minArc || { year: 2012, extent: 3.39 },
      antarcticMin: minAnt || { year: 2023, extent: 1.79 },
    };
  }, [combinedAnnualData]);

  const arcticTrend: SeaIceTrendResult | null = useMemo(() => {
    const validPoints = combinedAnnualData
      .filter((d) => d.arctic !== null)
      .map((d) => ({ year: d.year, value: d.arctic as number }));
    return calculateSeaIceTrend(validPoints, referenceBaselines.arctic);
  }, [combinedAnnualData, referenceBaselines.arctic]);

  const maxYear = useMemo(() => {
    const y1 = latestArctic?.year || 2024;
    const y2 = latestAntarctic?.year || 2025;
    return Math.max(y1, y2);
  }, [latestArctic, latestAntarctic]);

  const handleRefreshAll = () => {
    arcticSept.refresh();
    antarcticFeb.refresh();
    seasonalCycle.refresh();
  };

  const combinedStatus: CacheStatus =
    arcticSept.status === 'syncing' || antarcticFeb.status === 'syncing'
      ? 'syncing'
      : arcticSept.status === 'fresh' || antarcticFeb.status === 'fresh'
      ? 'fresh'
      : arcticSept.status === 'cached' || antarcticFeb.status === 'cached'
      ? 'cached'
      : arcticSept.status;

  const albedoCalculations = useMemo(() => {
    const deltaAbsorptionCoeff = 1 - waterAlbedo - (1 - iceAlbedo);
    const surplusFluxPerM2 = avgSolarFlux * deltaAbsorptionCoeff;
    const areaM2 = albedoAreaLoss * 1e12;
    const extraPowerWatts = surplusFluxPerM2 * areaM2;
    const extraPowerTerawatts = extraPowerWatts / 1e12;
    const globalRadiativeForcing = extraPowerWatts / 5.1e14;

    return {
      deltaAbsorptionCoeff: Number(deltaAbsorptionCoeff.toFixed(3)),
      surplusFluxPerM2: Math.round(surplusFluxPerM2),
      extraPowerTerawatts: Math.round(extraPowerTerawatts),
      globalRadiativeForcing: Number(globalRadiativeForcing.toFixed(3)),
    };
  }, [albedoAreaLoss, avgSolarFlux, iceAlbedo, waterAlbedo]);

  const handleExport = (format: 'csv' | 'json') => {
    const exportData = combinedAnnualData.map((d) => ({
      Annee: d.year,
      Banquise_Arctique_Septembre_Mkm2: d.arctic,
      Anomalie_Arctique_Mkm2: d.arcticAnomaly,
      Banquise_Antarctique_Fevrier_Mkm2: d.antarctic,
      Anomalie_Antarctique_Mkm2: d.antarcticAnomaly,
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'csv') {
      exportToCsv(exportData, `climatoscope-banquise-nsidc-${stamp}.csv`);
    } else {
      exportToJson(exportData, `climatoscope-banquise-nsidc-${stamp}.json`);
    }
  };

  const chartTitle =
    viewMode === 'arctic-september'
      ? tr(
          `Banquise arctique en septembre (1979–${latestArctic?.year || maxYear})`,
          `September Arctic sea ice extent (1979–${latestArctic?.year || maxYear})`
        )
      : viewMode === 'antarctic-february'
      ? tr(
          `Banquise antarctique en février (1979–${latestAntarctic?.year || maxYear})`,
          `February Antarctic sea ice extent (1979–${latestAntarctic?.year || maxYear})`
        )
      : viewMode === 'both-poles'
      ? tr(
          `Comparaison Arctique vs Antarctique (1979–${maxYear})`,
          `Arctic vs. Antarctic comparison (1979–${maxYear})`
        )
      : tr(
          'Cycle saisonnier mensuel : référence 1981–2010 vs période récente',
          'Monthly seasonal cycle: 1981–2010 baseline vs. recent period'
        );

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="ice"
        category={tr('Océans & Cryosphère', 'Oceans & Cryosphere')}
        title={tr('Cryosphère & Banquise polaire', 'Cryosphere & Polar Sea Ice')}
        description={tr(
          'Observation satellitaire par radiométrie micro-ondes de l’étendue des glaces de mer en Arctique et en Antarctique depuis 1979 (NSIDC).',
          'Satellite passive microwave radiometry observations of Arctic and Antarctic sea ice extent since 1979 (NSIDC).'
        )}
        helpTitle={tr("Seuil d'étendue NSIDC", 'NSIDC extent threshold')}
        helpContent={tr(
          'Surface océanique couverte à au moins 15 % de glace de mer mesurée par radiométrie passive micro-ondes.',
          'Ocean surface area covered by at least 15% sea ice concentration measured via passive microwave radiometry.'
        )}
        actions={
          <>
            <StatusBadge
              status={combinedStatus}
              onRefresh={handleRefreshAll}
              lastObservationDate={String(maxYear)}
              retrievedAt={arcticSept.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={arcticSept.qualityReport} />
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
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label={tr('Arctique (Septembre)', 'Arctic (September)')}
          accent="glacier"
          loading={arcticSept.loading}
          value={
            latestArctic?.arctic != null
              ? latestArctic.arctic.toFixed(2)
              : tr('Donnée indisponible', 'Unavailable')
          }
          unit={latestArctic?.arctic != null ? 'M km²' : undefined}
          referenceDate={latestArctic?.year ? String(latestArctic.year) : undefined}
          trend={
            latestArctic?.arcticAnomaly != null
              ? `${latestArctic.arcticAnomaly > 0 ? '+' : ''}${latestArctic.arcticAnomaly} M km² vs 1981–2010`
              : undefined
          }
          sublabel={tr(
            `Record bas : ${records.arcticMin.extent} M km² (${records.arcticMin.year})`,
            `Record low: ${records.arcticMin.extent} M km² (${records.arcticMin.year})`
          )}
        />

        <MetricCard
          label={tr('Tendance arctique', 'Arctic trend')}
          accent="terracotta"
          loading={arcticSept.loading}
          value={
            arcticTrend
              ? `${arcticTrend.decadalRatePercent > 0 ? '+' : ''}${arcticTrend.decadalRatePercent}`
              : tr('Donnée indisponible', 'Unavailable')
          }
          unit={arcticTrend ? tr('% / déc.', '% / dec.') : undefined}
          trend={
            arcticTrend
              ? `${arcticTrend.annualLossKm2.toLocaleString(language === 'en' ? 'en-US' : 'fr-FR')} ${tr('km²/an', 'km²/yr')}`
              : undefined
          }
          sublabel={
            arcticTrend
              ? `OLS · R² = ${arcticTrend.rSquared}`
              : tr('Régression linéaire', 'Linear regression')
          }
        />

        <MetricCard
          label={tr('Antarctique (Février)', 'Antarctic (February)')}
          accent="ocean"
          loading={antarcticFeb.loading}
          value={
            latestAntarctic?.antarctic != null
              ? latestAntarctic.antarctic.toFixed(2)
              : tr('Donnée indisponible', 'Unavailable')
          }
          unit={latestAntarctic?.antarctic != null ? 'M km²' : undefined}
          referenceDate={latestAntarctic?.year ? String(latestAntarctic.year) : undefined}
          trend={
            latestAntarctic?.antarcticAnomaly != null
              ? `${latestAntarctic.antarcticAnomaly > 0 ? '+' : ''}${latestAntarctic.antarcticAnomaly} M km² vs 1981–2010`
              : undefined
          }
          sublabel={tr(
            `Record bas : ${records.antarcticMin.extent} M km² (${records.antarcticMin.year})`,
            `Record low: ${records.antarcticMin.extent} M km² (${records.antarcticMin.year})`
          )}
        />

        <MetricCard
          label={tr('Contraste d’albédo', 'Albedo contrast')}
          accent="ochre"
          value={`${iceAlbedo.toFixed(2)} vs ${waterAlbedo.toFixed(2)}`}
          trend={`+${Math.round(albedoCalculations.deltaAbsorptionCoeff * 100)} % ${tr('d’absorption', 'absorption')}`}
          sublabel={tr('Glace enneigée vs eau libre', 'Snow-covered ice vs. open water')}
        />
      </section>

      <ChartCard
        title={chartTitle}
        subtitle={tr(
          'NSIDC Sea Ice Index v3 · Radiométrie micro-ondes passive SMMR / SSMIS',
          'NSIDC Sea Ice Index v3 · SMMR / SSMIS passive microwave radiometry'
        )}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 text-xs">
              {[
                { id: 'arctic-september' as IceViewMode, label: tr('Arctique (Septembre)', 'Arctic (September)') },
                { id: 'antarctic-february' as IceViewMode, label: tr('Antarctique (Février)', 'Antarctic (February)') },
                { id: 'both-poles' as IceViewMode, label: tr('Deux pôles', 'Both poles') },
                { id: 'seasonal-cycle' as IceViewMode, label: tr('Cycle saisonnier', 'Seasonal cycle') },
              ].map((mode) => {
                const active = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                      active
                        ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                        : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
            <HelpTooltip
              title={tr('Modes de vue polaire', 'Polar view modes')}
              content={tr(
                'Inspectez le minimum estival arctique (septembre), le minimum antarctique (février), la comparaison des deux pôles ou le cycle saisonnier mensuel.',
                'Inspect Arctic summer minimum (September), Antarctic minimum (February), both poles together, or the monthly seasonal cycle.'
              )}
            />
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] tabular-nums">
              {tr('Réf. 1981–2010 :', '1981–2010 Ref.:')} {tr('Arctique', 'Arctic')}{' '}
              {referenceBaselines.arctic} M km² · {tr('Antarctique', 'Antarctic')}{' '}
              {referenceBaselines.antarctic} M km²
            </span>
            <a
              href="https://nsidc.org/data/seaice_index"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium"
            >
              <span>NSIDC / NOAA Sea Ice Index</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        }
      >
        <div className="h-[340px] sm:h-[400px] w-full">
          {viewMode === 'seasonal-cycle' ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seasonalCycleData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  dataKey="monthName"
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                  unit=" M km²"
                  domain={[0, 20]}
                  width={74}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: palette.tooltipBg,
                    borderColor: palette.tooltipBorder,
                    borderRadius: '0.75rem',
                    color: palette.tooltipText,
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={34}
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(v) => <span className="text-[#526059] dark:text-[#B8C4BD]">{v}</span>}
                />
                <Bar dataKey="arcticBaseline" name={tr('Arctique (1981–2010)', 'Arctic (1981–2010)')} fill={arcticBaselineColor} radius={[4, 4, 0, 0]} />
                <Bar dataKey="arcticRecent" name={tr('Arctique (2011–2025)', 'Arctic (2011–2025)')} fill={arcticColor} radius={[4, 4, 0, 0]} />
                <Bar dataKey="antarcticBaseline" name={tr('Antarctique (1981–2010)', 'Antarctic (1981–2010)')} fill={antarcticBaselineColor} radius={[4, 4, 0, 0]} />
                <Bar dataKey="antarcticRecent" name={tr('Antarctique (2011–2025)', 'Antarctic (2011–2025)')} fill={antarcticColor} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={combinedAnnualData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  dataKey="year"
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                  unit=" M km²"
                  domain={[1, 8.5]}
                  width={74}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: palette.tooltipBg,
                    borderColor: palette.tooltipBorder,
                    borderRadius: '0.75rem',
                    color: palette.tooltipText,
                    fontSize: '12px',
                  }}
                  formatter={(val: any, name?: any) => [
                    val != null ? `${val} M km²` : tr('Indisponible', 'Unavailable'),
                    String(name ?? ''),
                  ]}
                />
                <Legend
                  verticalAlign="top"
                  height={34}
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(v) => <span className="text-[#526059] dark:text-[#B8C4BD]">{v}</span>}
                />

                {(viewMode === 'arctic-september' || viewMode === 'both-poles') && (
                  <>
                    <ReferenceLine
                      y={referenceBaselines.arctic}
                      stroke={arcticColor}
                      strokeDasharray="4 4"
                      label={{
                        value: `${tr('Moy. Arctique 81–10', 'Arctic 81–10 Mean')} (${referenceBaselines.arctic} M km²)`,
                        fill: arcticColor,
                        fontSize: 10,
                        position: 'insideTopLeft',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="arctic"
                      name={tr('Arctique (Septembre)', 'Arctic (September)')}
                      stroke={arcticColor}
                      strokeWidth={2.2}
                      dot={false}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  </>
                )}

                {(viewMode === 'antarctic-february' || viewMode === 'both-poles') && (
                  <>
                    <ReferenceLine
                      y={referenceBaselines.antarctic}
                      stroke={antarcticColor}
                      strokeDasharray="4 4"
                      label={{
                        value: `${tr('Moy. Antarctique 81–10', 'Antarctic 81–10 Mean')} (${referenceBaselines.antarctic} M km²)`,
                        fill: antarcticColor,
                        fontSize: 10,
                        position: 'insideBottomLeft',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="antarctic"
                      name={tr('Antarctique (Février)', 'Antarctic (February)')}
                      stroke={antarcticColor}
                      strokeWidth={2.2}
                      dot={false}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </ChartCard>

      <ContextualBanner
        screenId="seaice"
        title={tr(
          'Cryosphère polaire & rétroaction d’albédo',
          'Polar Cryosphere & Ice–Albedo Feedback'
        )}
        howItWorks={tr(
          'Basculez entre Arctique, Antarctique, Deux pôles ou Cycle saisonnier ci-dessus, puis ouvrez le simulateur glace-albédo pour calculer l’énergie absorbée par la fonte.',
          'Switch between Arctic, Antarctic, Both poles, or Seasonal cycle above, then open the ice–albedo simulator to compute absorbed energy from ice loss.'
        )}
        summary={tr(
          "Suivi par satellite micro-ondes de l'étendue des glaces de mer polaires (Arctique en septembre et Antarctique en février) depuis 1979.",
          'Satellite passive microwave tracking of polar sea ice extent (Arctic September and Antarctic February) since 1979.'
        )}
        sourceOrg="National Snow and Ice Data Center (NSIDC Sea Ice Index v3) & NASA GSFC"
        methodologyNote={tr(
          'Radiomètres micro-ondes passifs (SMMR, SSM/I, SSMIS) détectant la surface océanique couverte à au moins 15 % de glace.',
          'Passive microwave radiometers (SMMR, SSM/I, SSMIS) detecting ocean surface with at least 15% ice concentration.'
        )}
        keyTakeaway={tr(
          'La fonte estivale arctique remplace une surface très réfléchissante (α ≈ 0,70) par un océan sombre absorbant (α ≈ 0,06), amplifiant le réchauffement polaire.',
          'Arctic summer melt replaces a highly reflective ice surface (α ≈ 0.70) with dark absorbing open ocean (α ≈ 0.06), amplifying polar warming.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Simulateur physique — Rétroaction glace-albédo',
          'Physical Simulator — Ice–Albedo Feedback'
        )}
        subtitle={tr(
          'Calculer la puissance thermique injectée et le forçage radiatif équivalent',
          'Compute injected thermal power and equivalent global radiative forcing'
        )}
        icon={<Zap className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-5 pt-2">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#526059] dark:text-[#B8C4BD] inline-flex items-center gap-1.5">
                  <span>
                    {tr(
                      'Surface de banquise perdue par rapport à 1979',
                      'Sea ice area lost relative to 1979'
                    )}
                  </span>
                  <HelpTooltip
                    title={tr('Simulateur glace–albédo', 'Ice–albedo simulator')}
                    content={tr(
                      'Faites glisser ce curseur pour simuler une perte d’étendue estivale et observer immédiatement le supplément de chaleur absorbé par l’océan sombre.',
                      'Drag this slider to simulate summer extent loss and observe the additional solar heat absorbed by dark open ocean water.'
                    )}
                  />
                </span>
                <strong className="font-mono text-sm text-[#3C748C] dark:text-[#90C7DE] tabular-nums">
                  {albedoAreaLoss.toFixed(1)} M km²
                </strong>
              </div>
              <input
                type="range"
                min="0"
                max="5.0"
                step="0.1"
                value={albedoAreaLoss}
                onChange={(e) => setAlbedoAreaLoss(parseFloat(e.target.value))}
                className="w-full accent-[#5E9BB5] h-1.5 bg-[#E7EBE6] dark:bg-[#2B3530] rounded-lg cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-[#E7EBE6] dark:border-[#28322D] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#526059] dark:text-[#B8C4BD] font-medium">
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  {tr('Paramètres physiques radiatifs', 'Physical radiative parameters')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAvgSolarFlux(310);
                    setIceAlbedo(0.7);
                    setWaterAlbedo(0.06);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  {tr('Réinitialiser', 'Reset')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="flex justify-between mb-1.5">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E]">
                      {tr('Flux solaire estival', 'Summer solar flux')}
                    </span>
                    <strong>{avgSolarFlux} W/m²</strong>
                  </div>
                  <input
                    type="range"
                    min="240"
                    max="380"
                    step="5"
                    value={avgSolarFlux}
                    onChange={(e) => setAvgSolarFlux(parseFloat(e.target.value))}
                    className="w-full accent-[#B88635] h-1.5 cursor-pointer"
                  />
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="flex justify-between mb-1.5">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E]">
                      {tr('Albédo glace', 'Ice albedo')}
                    </span>
                    <strong>{(iceAlbedo * 100).toFixed(0)} %</strong>
                  </div>
                  <input
                    type="range"
                    min="0.50"
                    max="0.85"
                    step="0.01"
                    value={iceAlbedo}
                    onChange={(e) => setIceAlbedo(parseFloat(e.target.value))}
                    className="w-full accent-[#5E9BB5] h-1.5 cursor-pointer"
                  />
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] p-3 rounded-xl border border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="flex justify-between mb-1.5">
                    <span className="font-sans text-[#78847D] dark:text-[#98A59E]">
                      {tr('Albédo océan libre', 'Open ocean albedo')}
                    </span>
                    <strong>{(waterAlbedo * 100).toFixed(0)} %</strong>
                  </div>
                  <input
                    type="range"
                    min="0.04"
                    max="0.12"
                    step="0.01"
                    value={waterAlbedo}
                    onChange={(e) => setWaterAlbedo(parseFloat(e.target.value))}
                    className="w-full accent-[#C26B4F] h-1.5 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label={tr('Surplus absorbé au m²', 'Extra absorbed flux / m²')}
              accent="ochre"
              value={`+${albedoCalculations.surplusFluxPerM2}`}
              unit="W/m²"
              sublabel={`Δα = ${albedoCalculations.deltaAbsorptionCoeff}`}
            />
            <MetricCard
              label={tr('Puissance injectée', 'Injected thermal power')}
              accent="glacier"
              value={`+${albedoCalculations.extraPowerTerawatts}`}
              unit="TW"
              sublabel={tr(
                `Sur ${albedoAreaLoss.toFixed(1)} M km² libérés`,
                `Across ${albedoAreaLoss.toFixed(1)} M km² ice-free`
              )}
            />
            <MetricCard
              label={tr('Forçage planétaire équivalent', 'Equivalent global forcing')}
              accent="terracotta"
              value={`+${albedoCalculations.globalRadiativeForcing}`}
              unit="W/m²"
              sublabel={tr('Rapporté à 5,1×10¹⁴ m²', 'Normalized over 5.1×10¹⁴ m²')}
            />
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel
        title={tr(
          'Méthodologie NSIDC, calcul OLS et asymétrie polaire',
          'NSIDC Methodology, OLS Trend & Polar Asymmetry'
        )}
        subtitle={tr(
          'Convention des 15 %, référence 1981–2010 et géométrie des deux pôles',
          '15% concentration threshold, 1981–2010 baseline, and polar geography'
        )}
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <div className="space-y-1">
            <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
              {tr('1. Tendances OLS normalisées', '1. Normalized OLS trends')}
            </strong>
            <p>
              {tr(
                `Régression linéaire ordinaire sur les observations (${arcticTrend ? `${arcticTrend.startYear}–${arcticTrend.endYear}` : '1979–présent'}). Le taux décennal est exprimé par rapport à la moyenne 1981–2010 (${referenceBaselines.arctic} M km²).`,
                `Ordinary least squares regression over observations (${arcticTrend ? `${arcticTrend.startYear}–${arcticTrend.endYear}` : '1979–present'}). The decadal rate is expressed relative to the 1981–2010 mean (${referenceBaselines.arctic} M km²).`
              )}
            </p>
          </div>
          <div className="space-y-1">
            <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
              {tr('2. Radiométrie micro-ondes', '2. Microwave radiometry')}
            </strong>
            <p>
              {tr(
                'L’étendue (Sea Ice Extent) somme les mailles océaniques ayant au moins 15 % de couverture de glace, mesurées à travers les nuages et durant la nuit polaire.',
                'Sea Ice Extent sums ocean grid cells with at least 15% ice coverage, measured continuously through cloud cover and polar darkness.'
              )}
            </p>
          </div>
          <div className="space-y-1">
            <strong className="text-[#26352F] dark:text-[#EDF1EE] block">
              {tr('3. Asymétrie géographique', '3. Geographic asymmetry')}
            </strong>
            <p>
              {tr(
                'L’Arctique est un océan fermé entouré de continents ; l’Antarctique est un continent ceinturé d’un océan ouvert soumis à des circulations atmosphériques et océaniques distinctes.',
                'The Arctic is a semi-enclosed ocean surrounded by continents; the Antarctic is an ice-covered continent encircled by an open ocean with distinct circulation patterns.'
              )}
            </p>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
