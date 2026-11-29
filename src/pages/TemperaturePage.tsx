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
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type TempSource =
  | 'temp-nasa-gistemp'
  | 'temp-nasa-gistemp-monthly'
  | 'temp-noaa-globaltemp'
  | 'temp-berkeley-earth'
  | 'compare-all';

export const TemperaturePage: React.FC = () => {
  const { theme } = useTheme();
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
    { id: 'temp-nasa-gistemp', label: 'NASA GISTEMP (Annuel)' },
    { id: 'temp-nasa-gistemp-monthly', label: 'NASA GISTEMP (Mensuel)' },
    { id: 'temp-noaa-globaltemp', label: 'NOAA GlobalTemp' },
    { id: 'temp-berkeley-earth', label: 'Berkeley Earth' },
    { id: 'compare-all', label: 'Comparaison 3 instituts' },
  ];

  const provenanceLabel =
    temp.dataset?.metadata.provenanceType === 'live_feed'
      ? 'Flux en direct'
      : 'Historique embarqué';

  const lastFetchText = temp.dataset?.metadata.lastSuccessfulFetch
    ? new Date(temp.dataset.metadata.lastSuccessfulFetch).toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : temp.status === 'live'
    ? 'À l’instant'
    : 'Non actualisé en direct';

  return (
    <div className="space-y-8">
      <PageHeader
        category="Atmosphère & Surface"
        title="Température globale"
        description="Reconstructions indépendantes de l’anomalie thermique terre et océan depuis 1880 (NASA GISS, NOAA NCEI et Berkeley Earth)."
        helpTitle="Séries thermométriques indépendantes"
        helpContent="GISTEMP v4 applique une interpolation jusqu'à 1 200 km, NOAA GlobalTemp utilise un maillage 5°×5° et Berkeley Earth un krigeage géostatistique sur plus de 30 000 stations."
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
          value={latestNasa?.value != null ? formatAnomaly(latestNasa.value) : 'Donnée indisponible'}
          unit={latestNasa?.value != null ? '°C' : undefined}
          referenceDate={latestNasa?.timestamp}
          sublabel="Réf. 1951–1980"
          helpTitle="NASA GISS GISTEMP v4"
          helpContent="Moyenne annuelle terre et océan (GHCN v4 + ERSST v5) exprimée en écart à la période de référence 1951–1980."
        />

        <MetricCard
          label="NOAA GlobalTemp"
          accent="ochre"
          loading={noaa.loading}
          value={latestNoaa?.value != null ? formatAnomaly(latestNoaa.value) : 'Donnée indisponible'}
          unit={latestNoaa?.value != null ? '°C' : undefined}
          referenceDate={latestNoaa?.timestamp}
          sublabel="Réf. 1901–2000"
          helpTitle="NOAA NCEI GlobalTemp"
          helpContent="Reconstruction indépendante de la NOAA calculée par rapport à la moyenne du XXe siècle (1901–2000)."
        />

        <MetricCard
          label="Berkeley Earth"
          accent="ocean"
          loading={berkeley.loading}
          value={
            latestBerkeley?.value != null ? formatAnomaly(latestBerkeley.value) : 'Donnée indisponible'
          }
          unit={latestBerkeley?.value != null ? '°C' : undefined}
          referenceDate={latestBerkeley?.timestamp}
          sublabel="Réf. 1951–1980"
          helpTitle="Berkeley Earth Surface Temperature"
          helpContent="Reconstruction par krigeage géostatistique sur un réseau étendu de stations terrestres combiné aux températures océaniques."
        />

        <MetricCard
          label="Concordance inter-instituts"
          accent="sage"
          loading={nasa.loading || noaa.loading || berkeley.loading}
          value={
            comparisonStats
              ? `r = ${comparisonStats.nasaVsNoaa.pearsonR.toFixed(3)}`
              : 'Donnée indisponible'
          }
          trend={comparisonStats ? `RMSE : ${comparisonStats.rmse} °C` : undefined}
          sublabel={comparisonStats ? `${comparisonStats.overlapCount} ans communs` : 'NASA ↔ NOAA'}
          helpTitle="Validation croisée"
          helpContent="Malgré des méthodes statistiques et corrections distinctes, les trois reconstructions convergent étroitement sur la trajectoire séculaire."
        />
      </section>

      {/* Source & Comparison Switcher */}
      <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-1 text-xs font-medium text-[#526059] dark:text-[#B8C4BD]">
          <span>Série affichée</span>
          <HelpTooltip
            title="Mode d'observation"
            content="Consultez chaque série individuellement ou superposez les 3 reconstructions annuelles indépendantes."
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
            <LoadingState label="Synchronisation des trois séries indépendantes..." />
          ) : (
            <>
              <ChartCard
                title="Comparaison des trois reconstructions indépendantes"
                subtitle="Superposition des anomalies annuelles NASA GISTEMP v4, NOAA GlobalTemp et Berkeley Earth"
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
                      Recouvrement : <strong className="text-[#26352F] dark:text-[#EDF1EE]">{comparisonStats.overlapCount} ans</strong> · RMSE NASA ↔ Berkeley :{' '}
                      <strong className="text-[#26352F] dark:text-[#EDF1EE]">{comparisonStats.rmse} °C</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#365C4A] dark:text-[#8CAE96] font-sans font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Trois protocoles de spatialisation indépendants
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
                          val != null ? `${Number(val) > 0 ? '+' : ''}${Number(val).toFixed(2)} °C` : 'Indisponible',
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
                  label="Corrélation NASA ↔ NOAA"
                  accent="terracotta"
                  value={`r = ${comparisonStats.nasaVsNoaa.pearsonR.toFixed(4)}`}
                  trend={`R² = ${comparisonStats.nasaVsNoaa.rSquared.toFixed(3)}`}
                  sublabel="Accord statistique sur la série commune"
                />
                <MetricCard
                  label="Corrélation NASA ↔ Berkeley"
                  accent="ocean"
                  value={`r = ${comparisonStats.nasaVsBerkeley.pearsonR.toFixed(4)}`}
                  trend={`R² = ${comparisonStats.nasaVsBerkeley.rSquared.toFixed(3)}`}
                  sublabel="Krigeage géostatistique vs interpolation"
                />
                <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-2.5">
                  <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                    Tendances séculaires (OLS)
                  </div>
                  <div className="space-y-1.5 font-mono text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">NASA GISS</span>
                      <strong style={{ color: tempColor }}>
                        {comparisonStats.trendNasa
                          ? `+${(comparisonStats.trendNasa.slope * 10).toFixed(3)} °C/déc.`
                          : 'Indisponible'}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">NOAA NCEI</span>
                      <strong style={{ color: noaaColor }}>
                        {comparisonStats.trendNoaa
                          ? `+${(comparisonStats.trendNoaa.slope * 10).toFixed(3)} °C/déc.`
                          : 'Indisponible'}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526059] dark:text-[#B8C4BD]">Berkeley Earth</span>
                      <strong style={{ color: berkeleyColor }}>
                        {comparisonStats.trendBerkeley
                          ? `+${(comparisonStats.trendBerkeley.slope * 10).toFixed(3)} °C/déc.`
                          : 'Indisponible'}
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
        title="Reconstructions globales de surface (Terre-Océan)"
        summary="Suivi de l'anomalie de température moyenne à la surface du globe depuis 1880, calculée indépendamment par la NASA, la NOAA et Berkeley Earth."
        sourceOrg="NASA GISS GISTEMP v4, NOAA NCEI GlobalTemp & Berkeley Earth"
        methodologyNote="Combinaison des stations météorologiques terrestres (GHCN v4) et des mesures de température de surface de la mer par bouées et navires (ERSST v5)."
        keyTakeaway="Les 3 instituts indépendants utilisent des méthodes de spatialisation distinctes mais aboutissent à un accord statistique élevé (r > 0,98) sur le réchauffement planétaire."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Pourquoi raisonner en anomalie thermique et état détaillé de la série"
        subtitle="Notion de climatologie de référence, portée spatiale et provenance active"
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          <div className="lg:col-span-2 space-y-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            <p>
              <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium">
                Anomalie vs température absolue :
              </strong>{' '}
              La température absolue moyenne varie fortement selon l’altitude ou le relief (-50 °C aux pôles, +40 °C aux tropiques). À l’inverse, les{' '}
              <em>anomalies</em> (écarts par rapport à la moyenne locale d’une période de référence fixe comme 1951–1980) restent cohérentes sur des rayons de plus de 1 200 km, offrant une estimation mondiale robuste même avec des stations espacées.
            </p>
            <p>
              Bien que la NASA, la NOAA et Berkeley Earth appliquent des protocoles distincts de correction des îlots de chaleur urbains et d’interpolation des régions polaires, leurs reconstructions convergent sur l’amplitude et le rythme du réchauffement séculaire.
            </p>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-2 font-mono text-xs tabular-nums">
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">Provenance</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE] font-medium">{provenanceLabel}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">Période</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE]">
                {temp.dataset?.metadata.startDate || '1880'} → {temp.dataset?.metadata.endDate || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">Dernière obs.</span>
              <span className="text-[#365C4A] dark:text-[#8CAE96] font-semibold">
                {latestTemp?.timestamp || temp.dataset?.metadata.lastObservationDate || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#78847D] dark:text-[#98A59E]">Actualisation</span>
              <span className="text-[#26352F] dark:text-[#EDF1EE]">{lastFetchText}</span>
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
