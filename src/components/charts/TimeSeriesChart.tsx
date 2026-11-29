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
import { calculateMovingAverage, calculateLinearTrend } from '../../analysis/math';
import { DatasetMetadata, TimeSeriesPoint } from '../../types/dataset';
import { formatScientificValue, formatYearOrMonth } from '../../utils/formatters';
import { ExternalLink, TrendingUp, Sliders, Calculator } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { CacheStatus } from '../../types/api';
import { HelpTooltip } from '../common/HelpTooltip';
import { useTheme } from '../../context/ThemeContext';
import { getChartPalette } from '../../styles/themeTokens';
import { CollapsiblePanel, EmptyState } from '../ui';

interface TimeSeriesChartProps {
  data: TimeSeriesPoint[];
  metadata: DatasetMetadata;
  color?: string;
  showMovingAverageDefault?: boolean;
  baselineZero?: boolean;
  status?: CacheStatus;
}

export type PeriodFilter = '10y' | '30y' | '100y' | 'max';

export const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
  data,
  metadata,
  color,
  showMovingAverageDefault = false,
  baselineZero = false,
  status,
}) => {
  const { theme } = useTheme();
  const palette = getChartPalette(theme);
  const seriesColor = color || (theme === 'dark' ? '#8CAE96' : '#365C4A');

  const [period, setPeriod] = useState<PeriodFilter>('max');
  const [movingAvgWindow, setMovingAvgWindow] = useState<number>(showMovingAverageDefault ? 12 : 0);
  const [showTrend, setShowTrend] = useState<boolean>(false);

  const filteredData = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (period === 'max') return data;

    const latestPoint = data[data.length - 1];
    const latestYear = parseInt(latestPoint.timestamp.substring(0, 4), 10);
    const yearsBack = period === '10y' ? 10 : period === '30y' ? 30 : 100;
    const cutoffYear = latestYear - yearsBack;

    return data.filter((p) => {
      const y = parseInt(p.timestamp.substring(0, 4), 10);
      return y >= cutoffYear;
    });
  }, [data, period]);

  const movingAvgData = useMemo(() => {
    if (movingAvgWindow <= 1) return null;
    return calculateMovingAverage(filteredData, movingAvgWindow, true);
  }, [filteredData, movingAvgWindow]);

  const trendResult = useMemo(() => {
    if (!showTrend) return null;
    return calculateLinearTrend(filteredData);
  }, [filteredData, showTrend]);

  const chartPayload = useMemo(() => {
    return filteredData.map((pt, idx) => {
      let trendVal: number | null = null;
      if (trendResult && trendResult.slope !== undefined) {
        trendVal = Number((trendResult.intercept + trendResult.slope * idx).toFixed(4));
      }

      return {
        timestamp: pt.timestamp,
        value: pt.value,
        movingAvg: movingAvgData ? movingAvgData[idx]?.value : null,
        trend: trendVal,
      };
    });
  }, [filteredData, movingAvgData, trendResult]);

  const stats = useMemo(() => {
    if (filteredData.length === 0) return null;
    const values = filteredData.map((p) => p.value).filter((v) => typeof v === 'number' && !isNaN(v));
    if (values.length === 0) return null;
    const firstVal = values[0];
    const lastVal = values[values.length - 1];
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const delta = lastVal - firstVal;

    return { firstVal, lastVal, minVal, maxVal, delta, count: values.length };
  }, [filteredData]);

  if (!data || data.length === 0) {
    return <EmptyState title="Aucune donnée disponible" description="La série demandée ne contient pas d'observations exploitables." />;
  }

  const lastObs =
    metadata.lastObservationDate ||
    (data.length > 0 ? data[data.length - 1].timestamp : metadata.endDate);

  return (
    <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(38,53,47,0.03)] space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#E7EBE6] dark:border-[#2B3530]">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE] tracking-tight">
              {metadata.name}
            </h3>
            <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
              ({metadata.unitSymbol})
            </span>
          </div>
          <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
            {metadata.organization}
            {metadata.baselinePeriod && ` · Référence ${metadata.baselinePeriod}`}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Period */}
          <div className="inline-flex rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] text-xs">
            {(['10y', '30y', '100y', 'max'] as PeriodFilter[]).map((p) => {
              const labels: Record<PeriodFilter, string> = {
                '10y': '10 ans',
                '30y': '30 ans',
                '100y': '100 ans',
                max: 'Max',
              };
              const active = period === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-2.5 py-1 rounded-lg transition-colors font-medium cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] shadow-xs'
                      : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                  }`}
                >
                  {labels[p]}
                </button>
              );
            })}
          </div>

          {/* Moving Average */}
          <div className="inline-flex items-center rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] text-xs">
            <span className="px-2 py-1 text-[#78847D] dark:text-[#98A59E] flex items-center gap-1 text-[11px]">
              <Sliders className="w-3 h-3" aria-hidden="true" />
              <span>Lissage</span>
              <HelpTooltip
                title="Moyenne mobile"
                content="Moyenne glissante centrée sur 12 mois, 5 ans ou 10 ans pour atténuer les fluctuations saisonnières ou interannuelles (ex. El Niño) et révéler la tendance de fond."
              />
            </span>
            {[
              { w: 0, l: 'Brut' },
              { w: 12, l: '12m' },
              { w: 60, l: '5a' },
              { w: 120, l: '10a' },
            ].map((opt) => {
              const active = movingAvgWindow === opt.w;
              return (
                <button
                  key={opt.w}
                  type="button"
                  onClick={() => setMovingAvgWindow(opt.w)}
                  className={`px-2 py-1 rounded-lg transition-colors font-mono text-[11px] cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#8F6420] dark:text-[#D6A552] font-medium shadow-xs'
                      : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                  }`}
                >
                  {opt.l}
                </button>
              );
            })}
          </div>

          {/* Linear Trend Toggle */}
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowTrend(!showTrend)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                showTrend
                  ? 'bg-[#F8EDE9] dark:bg-[#311E19] border-[#E8CEC6] dark:border-[#54342B] text-[#A65339] dark:text-[#E5987F]'
                  : 'bg-[#FFFFFF] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tendance</span>
            </button>
            <HelpTooltip
              title="Régression linéaire (moindres carrés)"
              content="Calcule la pente moyenne sur la fenêtre affichée et le coefficient de détermination R²."
            />
          </div>
        </div>
      </div>

      {/* Compact Stats Strip */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3">
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
              Dernière mesure
            </span>
            <div className="text-base font-mono font-semibold text-[#26352F] dark:text-[#EDF1EE] tabular-nums mt-0.5">
              {formatScientificValue(stats.lastVal, metadata.unitSymbol)}
            </div>
            <span className="text-[11px] font-mono text-[#78847D] dark:text-[#98A59E]">
              {filteredData[filteredData.length - 1]?.timestamp}
            </span>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3">
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
              Variation sur la plage
            </span>
            <div
              className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${
                stats.delta > 0
                  ? 'text-[#A65339] dark:text-[#DC896E]'
                  : stats.delta < 0
                  ? 'text-[#456D82] dark:text-[#7BB0CA]'
                  : 'text-[#26352F] dark:text-[#EDF1EE]'
              }`}
            >
              {stats.delta > 0 ? '+' : ''}
              {formatScientificValue(stats.delta, metadata.unitSymbol)}
            </div>
            <span className="text-[11px] font-mono text-[#78847D] dark:text-[#98A59E]">
              Depuis {filteredData[0]?.timestamp}
            </span>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3">
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
              Minimum observé
            </span>
            <div className="text-base font-mono font-semibold text-[#26352F] dark:text-[#EDF1EE] tabular-nums mt-0.5">
              {formatScientificValue(stats.minVal, metadata.unitSymbol)}
            </div>
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E]">
              Sur la fenêtre active
            </span>
          </div>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3">
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E] block">
              Maximum observé
            </span>
            <div className="text-base font-mono font-semibold text-[#26352F] dark:text-[#EDF1EE] tabular-nums mt-0.5">
              {formatScientificValue(stats.maxVal, metadata.unitSymbol)}
            </div>
            <span className="text-[11px] text-[#78847D] dark:text-[#98A59E]">
              Sur la fenêtre active
            </span>
          </div>
        </div>
      )}

      {/* Primary Chart */}
      <div className="h-[320px] sm:h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartPayload} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
            <XAxis
              dataKey="timestamp"
              stroke={palette.axis}
              tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
              tickFormatter={(v) => (v.length > 4 ? v.substring(0, 4) : v)}
              minTickGap={36}
            />
            <YAxis
              stroke={palette.axis}
              tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
              domain={['auto', 'auto']}
              unit={` ${metadata.unitSymbol}`}
              width={72}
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
              labelStyle={{ color: palette.tooltipMuted, fontFamily: 'var(--font-mono)', marginBottom: '4px' }}
              labelFormatter={(lbl: any) => formatYearOrMonth(String(lbl ?? ''))}
              formatter={(val: any, name: any) => {
                if (val === null || val === undefined) return ['—', String(name || '')];
                const num = Number(val);
                const nameStr = String(name || '');
                const labelMap: Record<string, string> = {
                  value: metadata.shortName || 'Mesure brute',
                  movingAvg: `Moyenne mobile (${movingAvgWindow} pts)`,
                  trend: 'Tendance linéaire',
                };
                return [`${num.toFixed(3)} ${metadata.unitSymbol}`, labelMap[nameStr] || nameStr];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11.5px', paddingTop: '10px' }}
              formatter={(val) => {
                const labelMap: Record<string, string> = {
                  value: 'Observations',
                  movingAvg: `Moyenne lissée (${movingAvgWindow} pts)`,
                  trend: 'Régression linéaire',
                };
                return (
                  <span className="text-[#526059] dark:text-[#B8C4BD]">
                    {labelMap[val] || val}
                  </span>
                );
              }}
            />

            {baselineZero && <ReferenceLine y={0} stroke={palette.zeroLine} strokeDasharray="4 4" />}

            <Line
              type="monotone"
              dataKey="value"
              stroke={seriesColor}
              strokeWidth={movingAvgWindow > 0 ? 1.15 : 2}
              opacity={movingAvgWindow > 0 ? 0.42 : 1}
              dot={filteredData.length < 40 ? { r: 2.5, fill: seriesColor } : false}
              activeDot={{ r: 4.5, fill: seriesColor }}
              isAnimationActive={false}
            />

            {movingAvgWindow > 0 && (
              <Line
                type="monotone"
                dataKey="movingAvg"
                stroke={palette.movingAvg}
                strokeWidth={2.25}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {showTrend && (
              <Line
                type="monotone"
                dataKey="trend"
                stroke={palette.trendLine}
                strokeWidth={1.75}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Linear trend statistical summary */}
      {showTrend && trendResult && (
        <div className="bg-[#F8EDE9]/60 dark:bg-[#311E19]/60 border border-[#E8CEC6] dark:border-[#54342B] rounded-xl px-4 py-2.5 text-xs text-[#26352F] dark:text-[#EDF1EE] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
            <span>
              Pente :{' '}
              <strong>
                {trendResult.slope > 0 ? '+' : ''}
                {trendResult.slope} {metadata.unitSymbol}/pt
              </strong>
            </span>
            <span>
              R² : <strong>{trendResult.rSquared}</strong>
            </span>
          </div>
          <span className="text-[11px] text-[#78847D] dark:text-[#B8C4BD]">
            Régression linéaire par moindres carrés
          </span>
        </div>
      )}

      {/* Provenance & Metadata Footer */}
      <div className="pt-4 border-t border-[#E7EBE6] dark:border-[#2B3530] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <StatusBadge
              status={
                status ||
                (metadata.provenanceType === 'embedded_historical'
                  ? ('embedded_historical' as const)
                  : ('live' as const))
              }
              lastObservationDate={lastObs}
              retrievedAt={metadata.retrievedAt}
              compact
            />
            <span className="text-[#78847D] dark:text-[#98A59E]">
              Source :{' '}
              <a
                href={metadata.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium inline-flex items-center gap-1"
              >
                {metadata.organization} · {metadata.source}
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
            <span>
              Dernière obs. : <strong className="text-[#26352F] dark:text-[#EDF1EE]">{lastObs}</strong>
            </span>
            <span>·</span>
            <span>
              Extraction : <strong className="text-[#26352F] dark:text-[#EDF1EE]">{metadata.retrievedAt}</strong>
            </span>
            <span>·</span>
            <span>Fréq. : {metadata.frequency}</span>
          </div>
        </div>

        {(metadata.isDerived || metadata.calculationMethod) && (
          <CollapsiblePanel
            title="Méthode de calcul et dérivation"
            icon={<Calculator className="w-4 h-4" />}
            defaultOpen={false}
          >
            <p className="text-xs text-[#526059] dark:text-[#B8C4BD] font-mono leading-relaxed">
              {metadata.calculationMethod ||
                'Série dérivée par agrégation temporelle et pondération physique.'}
            </p>
          </CollapsiblePanel>
        )}
      </div>
    </section>
  );
};
