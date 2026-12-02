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
} from 'recharts';
import { Info, CheckCircle2 } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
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
import { useDataset } from '../hooks/useDataset';
import { calculatePearsonCorrelation, calculateLinearTrend } from '../analysis/math';
import { formatAnomaly } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type TempSource =
  | 'temp-nasa-gistemp'
  | 'temp-nasa-gistemp-monthly'
  | 'temp-noaa-globaltemp'
  | 'temp-berkeley-earth'
  | 'compare-all';

export const TemperaturePage: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const palette = getChartPalette(theme);
  const tempColor = getDomainColor('temperature', theme);
  const noaaColor = getDomainColor('solar', theme);
  const berkeleyColor = getDomainColor('ocean', theme);

  const [selectedSource, setSelectedSource] = useState<TempSource>('temp-nasa-gistemp');

  const temp = useDataset(selectedSource === 'compare-all' ? 'temp-nasa-gistemp' : selectedSource);
  const nasa = useDataset('temp-nasa-gistemp');
  const noaa = useDataset('temp-noaa-globaltemp');
  const berkeley = useDataset('temp-berkeley-earth');

  const latestTemp =
    temp.dataset?.data && temp.dataset.data.length > 0
      ? temp.dataset.data[temp.dataset.data.length - 1]
      : undefined;

  const latestNasa =
    nasa.dataset?.data && nasa.dataset.data.length > 0
      ? nasa.dataset.data[nasa.dataset.data.length - 1]
      : undefined;
  const latestNoaa =
    noaa.dataset?.data && noaa.dataset.data.length > 0
      ? noaa.dataset.data[noaa.dataset.data.length - 1]
      : undefined;
  const latestBerkeley =
    berkeley.dataset?.data && berkeley.dataset.data.length > 0
      ? berkeley.dataset.data[berkeley.dataset.data.length - 1]
      : undefined;

  const comparisonStats = useMemo(() => {
    if (!nasa.dataset || !noaa.dataset || !berkeley.dataset) return null;

    const nasaVsNoaa = calculatePearsonCorrelation(
      nasa.dataset.data,
      noaa.dataset.data,
      'NASA GISTEMP',
      'NOAA GlobalTemp'
    );
    const nasaVsBerkeley = calculatePearsonCorrelation(
      nasa.dataset.data,
      berkeley.dataset.data,
      'NASA GISTEMP',
      'Berkeley Earth'
    );
    const noaaVsBerkeley = calculatePearsonCorrelation(
      noaa.dataset.data,
      berkeley.dataset.data,
      'NOAA GlobalTemp',
      'Berkeley Earth'
    );

    const trendNasa = calculateLinearTrend(nasa.dataset.data);
    const trendNoaa = calculateLinearTrend(noaa.dataset.data);
    const trendBerkeley = calculateLinearTrend(berkeley.dataset.data);

    const yearMap = new Map<string, { year: string; nasa?: number; noaa?: number; berkeley?: number }>();

    nasa.dataset.data.forEach((p) => {
      yearMap.set(p.timestamp, { year: p.timestamp, nasa: p.value });
    });
    noaa.dataset.data.forEach((p) => {
      const existing = yearMap.get(p.timestamp) || { year: p.timestamp };
      existing.noaa = p.value;
      yearMap.set(p.timestamp, existing);
    });
    berkeley.dataset.data.forEach((p) => {
      const existing = yearMap.get(p.timestamp) || { year: p.timestamp };
      existing.berkeley = p.value;
      yearMap.set(p.timestamp, existing);
    });

    const mergedData = Array.from(yearMap.values()).sort(
      (a, b) => parseInt(a.year, 10) - parseInt(b.year, 10)
    );

    const validPairs = mergedData.filter((d) => d.nasa !== undefined && d.berkeley !== undefined);
    const mse =
      validPairs.reduce((acc, d) => acc + Math.pow(d.nasa! - d.berkeley!, 2), 0) /
      Math.max(1, validPairs.length);
    const rmse = Math.sqrt(mse);

    return {
      nasaVsNoaa,
      nasaVsBerkeley,
      noaaVsBerkeley,
      trendNasa,
      trendNoaa,
      trendBerkeley,
      mergedData,
      rmse: Number(rmse.toFixed(3)),
      overlapCount: validPairs.length,
    };
  }, [nasa.dataset, noaa.dataset, berkeley.dataset]);

  const sourceOptions: Array<{ id: TempSource; label: string }> = [
    { id: 'temp-nasa-gistemp', label: tr('NASA GISTEMP (Annuel)', 'NASA GISTEMP (Annual)') },
    { id: 'temp-nasa-gistemp-monthly', label: tr('NASA GISTEMP (Mensuel)', 'NASA GISTEMP (Monthly)') },
    { id: 'temp-noaa-globaltemp', label: 'NOAA GlobalTemp' },
    { id: 'temp-berkeley-earth', label: 'Berkeley Earth' },
    { id: 'compare-all', label: tr('Comparaison 3 instituts', '3-institute comparison') },
  ];

  const provenanceLabel =
    temp.dataset?.metadata.provenanceType === 'live_feed'
      ? tr('Flux en direct', 'Live feed')
      : tr('Historique embarqué', 'Embedded historical');

  const lastFetchText = temp.dataset?.metadata.lastSuccessfulFetch
    ? new Date(temp.dataset.metadata.lastSuccessfulFetch).toLocaleString(
        language === 'en' ? 'en-US' : 'fr-FR',
        {
          dateStyle: 'short',
          timeStyle: 'short',
        }
      )
    : temp.status === 'live'
    ? tr('À l’instant', 'Just now')
    : tr('Non actualisé en direct', 'Not live-refreshed');

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="temperature"
        category={tr('Atmosphère & Surface', 'Atmosphere & Surface')}
        title={tr('Température globale', 'Global temperature')}
        description={tr(
          'Reconstructions indépendantes de l’anomalie thermique terre et océan depuis 1880 (NASA GISS, NOAA NCEI et Berkeley Earth).',
          'Independent reconstructions of global land and ocean temperature anomalies since 1880 (NASA GISS, NOAA NCEI, and Berkeley Earth).'
        )}
        helpTitle={tr('Séries thermométriques indépendantes', 'Independent temperature records')}
        helpContent={tr(
          "GISTEMP v4 applique une interpolation jusqu'à 1 200 km, NOAA GlobalTemp utilise un maillage 5°×5° et Berkeley Earth un krigeage géostatistique sur plus de 30 000 stations.",
          'GISTEMP v4 applies spatial interpolation up to 1,200 km, NOAA GlobalTemp uses a 5°×5° grid, and Berkeley Earth applies geostatistical kriging across over 30,000 stations.'
        )}
        actions={
          <>
            <StatusBadge
              status={temp.status}
              onRefresh={temp.refresh}
              lastObservationDate={temp.dataset?.metadata.lastObservationDate || temp.dataset?.metadata.endDate}
              retrievedAt={temp.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={temp.qualityReport} />
          </>
        }
      />

      {/* Essential KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="NASA GISTEMP v4"
          accent="terracotta"
          loading={nasa.loading}
          value={
            latestNasa?.value != null
              ? formatAnomaly(latestNasa.value)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestNasa?.value != null ? '°C' : undefined}
          referenceDate={latestNasa?.timestamp}
          sublabel={tr('Réf. 1951–1980', 'Base 1951–1980')}
          helpTitle="NASA GISS GISTEMP v4"
          helpContent={tr(
            'Moyenne annuelle terre et océan (GHCN v4 + ERSST v5) exprimée en écart à la période de référence 1951–1980.',
            'Annual land and ocean mean (GHCN v4 + ERSST v5) expressed as departure from the 1951–1980 baseline.'
          )}
        />

        <MetricCard
          label="NOAA GlobalTemp"
          accent="ochre"
          loading={noaa.loading}
          value={
            latestNoaa?.value != null
              ? formatAnomaly(latestNoaa.value)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestNoaa?.value != null ? '°C' : undefined}
          referenceDate={latestNoaa?.timestamp}
          sublabel={tr('Réf. 1901–2000', 'Base 1901–2000')}
          helpTitle="NOAA NCEI GlobalTemp"
          helpContent={tr(
            'Reconstruction indépendante de la NOAA calculée par rapport à la moyenne du XXe siècle (1901–2000).',
            'Independent NOAA reconstruction computed relative to the 20th-century mean (1901–2000).'
          )}
        />

        <MetricCard
          label="Berkeley Earth"
          accent="ocean"
          loading={berkeley.loading}
          value={
            latestBerkeley?.value != null
              ? formatAnomaly(latestBerkeley.value)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestBerkeley?.value != null ? '°C' : undefined}
          referenceDate={latestBerkeley?.timestamp}
          sublabel={tr('Réf. 1951–1980', 'Base 1951–1980')}
          helpTitle="Berkeley Earth Surface Temperature"
          helpContent={tr(
            'Reconstruction par krigeage géostatistique sur un réseau étendu de stations terrestres combiné aux températures océaniques.',
            'Reconstruction using geostatistical kriging over an expanded land station network combined with sea-surface temperatures.'
          )}
        />

        <MetricCard
          label={tr('Concordance inter-instituts', 'Cross-institute agreement')}
          accent="sage"
          loading={nasa.loading || noaa.loading || berkeley.loading}
          value={
            comparisonStats
              ? `r = ${comparisonStats.nasaVsNoaa.pearsonR.toFixed(3)}`
              : tr('Donnée indisponible', 'Data unavailable')
          }
          trend={comparisonStats ? `RMSE : ${comparisonStats.rmse} °C` : undefined}
          sublabel={
            comparisonStats
              ? `${comparisonStats.overlapCount} ${tr('ans communs', 'common yrs')}`
              : 'NASA ↔ NOAA'
          }
          helpTitle={tr('Validation croisée', 'Cross-validation')}
          helpContent={tr(
            'Malgré des méthodes statistiques et corrections distinctes, les trois reconstructions convergent étroitement sur la trajectoire séculaire.',
            'Despite distinct statistical methods and adjustments, all three reconstructions converge closely on the long-term warming trajectory.'
          )}
        />
      </section>

      {/* Source & Comparison Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-1 text-xs font-medium text-[#526059] dark:text-[#B8C4BD]">
          <span>{tr('Série affichée', 'Displayed series')}</span>
          <HelpTooltip
            title={tr("Mode d'observation", 'Observation mode')}
            content={tr(
              'Consultez chaque série individuellement ou superposez les 3 reconstructions annuelles indépendantes.',
              'Inspect each series individually or overlay all 3 independent annual reconstructions.'
            )}
          />
        </div>
        <div className="inline-flex flex-wrap rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] gap-1 text-xs">
          {sourceOptions.map((item) => {
            const active = selectedSource === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedSource(item.id)}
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

      {/* Primary Visualization */}
      {selectedSource !== 'compare-all' && (
        <>
          {temp.loading && !temp.dataset && <LoadingState />}
          {temp.error && !temp.dataset && (
            <ErrorState message={temp.error} onRetry={temp.refresh} />
          )}
          {temp.dataset && (
            <TimeSeriesChart
              data={temp.dataset.data}
              metadata={temp.dataset.metadata}
              status={temp.status}
              color={tempColor}
              showMovingAverageDefault={true}
              baselineZero={true}
            />
          )}
        </>
      )}

      {selectedSource === 'compare-all' && (
        <div className="space-y-6">
          {!comparisonStats ? (
            <LoadingState
              label={tr(
                'Synchronisation des trois séries indépendantes...',
                'Synchronizing all three independent series...'
              )}
            />
          ) : (
            <>
              <ChartCard
                title={tr(
                  'Comparaison des trois reconstructions indépendantes',
                  'Comparison of three independent reconstructions'
                )}
                subtitle={tr(
                  'Superposition des anomalies annuelles NASA GISTEMP v4, NOAA GlobalTemp et Berkeley Earth',
                  'Overlay of annual anomalies from NASA GISTEMP v4, NOAA GlobalTemp, and Berkeley Earth'
                )}
                headerRight={
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: tempColor }} />
                      NASA GISS
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: noaaColor }} />
                      NOAA NCEI
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: berkeleyColor }} />
                      Berkeley Earth
                    </span>
                  </div>
                }
                footer={
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                    <span>
                      {tr('Recouvrement :', 'Overlap:')}{' '}
                      <strong className="text-[#26352F] dark:text-[#EDF1EE]">
                        {comparisonStats.overlapCount} {tr('ans', 'yrs')}
                      </strong>{' '}
                      · RMSE NASA ↔ Berkeley :{' '}
                      <strong className="text-[#26352F] dark:text-[#EDF1EE]">{comparisonStats.rmse} °C</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#365C4A] dark:text-[#8CAE96] font-sans font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {tr(
                        'Trois protocoles de spatialisation indépendants',
                        'Three independent spatialization protocols'
                      )}
                    </span>
                  </div>
                }
              >
                <div className="h-[340px] sm:h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={comparisonStats.mergedData}
                      margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                      <XAxis
                        dataKey="year"
                        stroke={palette.axis}
                        tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                        minTickGap={36}
                      />
                      <YAxis
                        stroke={palette.axis}
                        tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                        unit=" °C"
                        domain={[-0.6, 1.5]}
                        width={64}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: palette.tooltipBg,
                          borderColor: palette.tooltipBorder,
                          borderRadius: '0.75rem',
                          boxShadow: '0 8px 24px rgba(38, 53, 47, 0.1)',
                          color: palette.tooltipText,
                          fontSize: '12px',
                        }}
                        labelStyle={{
                          color: palette.tooltipMuted,
                          fontFamily: 'var(--font-mono)',
                          marginBottom: '4px',
                        }}
                        formatter={(val: any, name?: any) => [
                          val != null
                            ? `${Number(val) > 0 ? '+' : ''}${Number(val).toFixed(2)} °C`
                            : tr('Indisponible', 'Unavailable'),
                          String(name ?? ''),
                        ]}
                      />
                      <Legend
                        verticalAlign="top"
                        height={34}
                        wrapperStyle={{ fontSize: '12px' }}
                        formatter={(value) => (
                          <span className="text-[#526059] dark:text-[#B8C4BD]">{value}</span>
                        )}
                      />
                      <ReferenceLine y={0} stroke={palette.zeroLine} strokeDasharray="4 4" />

                      <Line
                        type="monotone"
                        dataKey="nasa"
                        name="NASA GISTEMP v4"
                        stroke={tempColor}
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="noaa"
                        name="NOAA GlobalTemp"
                        stroke={noaaColor}
                        strokeWidth={1.8}
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="berkeley"
                        name="Berkeley Earth"
                        stroke={berkeleyColor}
                        strokeWidth={1.8}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              {/* Statistical Cross-Validation Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard
                  label={tr('Corrélation NASA ↔ NOAA', 'NASA ↔ NOAA correlation')}
                  accent="terracotta"
                  value={`r = ${comparisonStats.nasaVsNoaa.pearsonR.toFixed(4)}`}
                  trend={`R² = ${comparisonStats.nasaVsNoaa.rSquared.toFixed(3)}`}
                  sublabel={tr('Accord statistique sur la série commune', 'Statistical agreement on common period')}
                />
                <MetricCard
                  label={tr('Corrélation NASA ↔ Berkeley', 'NASA ↔ Berkeley correlation')}
                  accent="ocean"
                  value={`r = ${comparisonStats.nasaVsBerkeley.pearsonR.toFixed(4)}`}
                  trend={`R² = ${comparisonStats.nasaVsBerkeley.rSquared.toFixed(3)}`}
                  sublabel={tr('Krigeage géostatistique vs interpolation', 'Geostatistical kriging vs interpolation')}
                />
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-2.5">
                  <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                    {tr('Tendances séculaires (OLS)', 'Long-term trends (OLS)')}
                  </div>
                  <div className="space-y-1.5 font-mono text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">NASA GISS</span>
                      <strong style={{ color: tempColor }}>
                        {comparisonStats.trendNasa
                          ? `+${(comparisonStats.trendNasa.slope * 10).toFixed(3)} ${tr('°C/déc.', '°C/dec.')}`
                          : tr('Indisponible', 'Unavailable')}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">NOAA NCEI</span>
                      <strong style={{ color: noaaColor }}>
                        {comparisonStats.trendNoaa
                          ? `+${(comparisonStats.trendNoaa.slope * 10).toFixed(3)} ${tr('°C/déc.', '°C/dec.')}`
                          : tr('Indisponible', 'Unavailable')}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">Berkeley Earth</span>
                      <strong style={{ color: berkeleyColor }}>
                        {comparisonStats.trendBerkeley
                          ? `+${(comparisonStats.trendBerkeley.slope * 10).toFixed(3)} ${tr('°C/déc.', '°C/dec.')}`
                          : tr('Indisponible', 'Unavailable')}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Progressive Disclosure: Methodological Note & Provenance */}
      <ContextualBanner
        screenId="temperature"
        title={tr(
          'Reconstructions globales de surface (Terre-Océan)',
          'Global surface reconstructions (Land–Ocean)'
        )}
        howItWorks={tr(
          'Choisissez une reconstruction individuelle (NASA, NOAA ou Berkeley Earth) ou activez « Comparer les 3 instituts » pour vérifier leur convergence et les coefficients de corrélation r et RMSE.',
          'Select an individual reconstruction (NASA, NOAA, or Berkeley Earth) or enable "Compare all 3 institutes" to inspect their convergence, Pearson r, and RMSE.'
        )}
        summary={tr(
          "Suivi de l'anomalie de température moyenne à la surface du globe depuis 1880, calculée indépendamment par la NASA, la NOAA et Berkeley Earth.",
          'Tracking global mean surface temperature anomaly since 1880, independently computed by NASA, NOAA, and Berkeley Earth.'
        )}
        sourceOrg="NASA GISS GISTEMP v4, NOAA NCEI GlobalTemp & Berkeley Earth"
        methodologyNote={tr(
          'Combinaison des stations météorologiques terrestres (GHCN v4) et des mesures de température de surface de la mer par bouées et navires (ERSST v5).',
          'Combines land weather stations (GHCN v4) and sea-surface temperature measurements from buoys and ships (ERSST v5).'
        )}
        keyTakeaway={tr(
          'Les 3 instituts indépendants utilisent des méthodes de spatialisation distinctes mais aboutissent à un accord statistique élevé (r > 0,98) sur le réchauffement planétaire.',
          'The 3 independent institutes use distinct spatialization methods yet reach a very high statistical agreement (r > 0.98) on planetary warming.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Pourquoi raisonner en anomalie thermique et état détaillé de la série',
          'Why use thermal anomalies & detailed series status'
        )}
        subtitle={tr(
          'Notion de climatologie de référence, portée spatiale et provenance active',
          'Reference climatology, spatial reach, and active provenance'
        )}
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          <div className="lg:col-span-2 space-y-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            <p>
              <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium">
                {tr('Anomalie vs température absolue :', 'Anomaly vs absolute temperature:')}
              </strong>{' '}
              {tr(
                'La température absolue moyenne varie fortement selon l’altitude ou le relief (-50 °C aux pôles, +40 °C aux tropiques). À l’inverse, les anomalies (écarts par rapport à la moyenne locale d’une période de référence fixe comme 1951–1980) restent cohérentes sur des rayons de plus de 1 200 km, offrant une estimation mondiale robuste même avec des stations espacées.',
                'Mean absolute temperature varies strongly with elevation and geography (-50 °C at the poles, +40 °C in the tropics). By contrast, anomalies (departures from the local mean over a fixed baseline such as 1951–1980) remain coherent over distances exceeding 1,200 km, yielding a robust global estimate even with sparse stations.'
              )}
            </p>
            <p>
              {tr(
                'Bien que la NASA, la NOAA et Berkeley Earth appliquent des protocoles distincts de correction des îlots de chaleur urbains et d’interpolation des régions polaires, leurs reconstructions convergent sur l’amplitude et le rythme du réchauffement séculaire.',
                'Although NASA, NOAA, and Berkeley Earth apply distinct adjustments for urban heat islands and polar interpolation, their reconstructions converge on both the magnitude and pace of secular warming.'
              )}
            </p>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-2 font-mono text-xs tabular-nums">
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">{tr('Provenance', 'Provenance')}</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE] font-medium">{provenanceLabel}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">{tr('Période', 'Period')}</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE]">
                {temp.dataset?.metadata.startDate || '1880'} → {temp.dataset?.metadata.endDate || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">{tr('Dernière obs.', 'Latest obs.')}</span>
              <span className="text-[#365C4A] dark:text-[#8CAE96] font-semibold">
                {latestTemp?.timestamp || temp.dataset?.metadata.lastObservationDate || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">{tr('Actualisation', 'Updated')}</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE]">{lastFetchText}</span>
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
