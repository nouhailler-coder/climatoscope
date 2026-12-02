import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { calculateMean, CORRELATION_DISCLAIMER } from '../../analysis/math';
import { TimeSeriesPoint, DatasetMetadata } from '../../types/dataset';
import { AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { localizeDatasetMetadata } from '../../i18n/datasetTranslations';
import { getChartPalette } from '../../styles/themeTokens';

interface ScatterPlotChartProps {
  seriesA: { metadata: DatasetMetadata; data: TimeSeriesPoint[]; color: string };
  seriesB: { metadata: DatasetMetadata; data: TimeSeriesPoint[]; color: string };
  periodCutoff?: string;
}

export const ScatterPlotChart: React.FC<ScatterPlotChartProps> = ({
  seriesA,
  seriesB,
  periodCutoff = '1950',
}) => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const palette = getChartPalette(theme);

  const metaA = useMemo(() => localizeDatasetMetadata(seriesA.metadata, language), [seriesA.metadata, language]);
  const metaB = useMemo(() => localizeDatasetMetadata(seriesB.metadata, language), [seriesB.metadata, language]);

  const { pairs, regressionLine, r, rSquared } = useMemo(() => {
    const mapB = new Map<string, number>();
    seriesB.data.forEach((p) => {
      const year = p.timestamp.substring(0, 4);
      if (year >= periodCutoff && typeof p.value === 'number' && !isNaN(p.value)) {
        mapB.set(year, p.value);
      }
    });

    const pts: Array<{ x: number; y: number; year: string }> = [];
    seriesA.data.forEach((p) => {
      const year = p.timestamp.substring(0, 4);
      if (year >= periodCutoff && mapB.has(year) && typeof p.value === 'number' && !isNaN(p.value)) {
        pts.push({
          x: p.value,
          y: mapB.get(year)!,
          year,
        });
      }
    });

    if (pts.length < 3) {
      return { pairs: [], regressionLine: [], r: 0, rSquared: 0 };
    }

    const xVals = pts.map((p) => p.x);
    const yVals = pts.map((p) => p.y);
    const minXVal = Math.min(...xVals);
    const maxXVal = Math.max(...xVals);

    const meanX = calculateMean(xVals);
    const meanY = calculateMean(yVals);

    let num = 0;
    let denX = 0;
    let denY = 0;
    for (let i = 0; i < pts.length; i++) {
      const dx = pts[i].x - meanX;
      const dy = pts[i].y - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }

    const slope = denX === 0 ? 0 : num / denX;
    const intercept = meanY - slope * meanX;
    const rVal = Math.sqrt(denX * denY) === 0 ? 0 : num / Math.sqrt(denX * denY);
    const r2Val = rVal * rVal;

    const linePts = [
      { x: minXVal, lineY: Number((intercept + slope * minXVal).toFixed(3)) },
      { x: maxXVal, lineY: Number((intercept + slope * maxXVal).toFixed(3)) },
    ];

    return {
      pairs: pts,
      regressionLine: linePts,
      r: Number(rVal.toFixed(4)),
      rSquared: Number(r2Val.toFixed(4)),
    };
  }, [seriesA, seriesB, periodCutoff]);

  if (pairs.length < 3) {
    return (
      <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-6 text-center text-xs text-[#78847D] dark:text-[#98A59E]">
        {tr(
          `Nombre insuffisant de points synchrones (${pairs.length}) pour tracer le nuage de dispersion.`,
          `Insufficient synchronous points (${pairs.length}) to plot the scatter chart.`
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
            {tr('Dispersion bivariée', 'Bivariate scatter')} ({metaA.shortName} → {metaB.shortName})
          </h4>
          <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
            {pairs.length} {tr('années comparées', 'years compared')} ({periodCutoff}–2025)
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span className="px-2.5 py-1 rounded-md bg-[#F0F3EF] dark:bg-[#25302B] text-[#365C4A] dark:text-[#8CAE96] font-medium">
            r = {r > 0 ? '+' : ''}
            {r}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[#F0F3EF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE]">
            R² = {(rSquared * 100).toFixed(1)} %
          </span>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart margin={{ top: 10, right: 20, bottom: 16, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
            <XAxis
              type="number"
              dataKey="x"
              name={metaA.shortName}
              unit={` ${metaA.unitSymbol}`}
              stroke={palette.axis}
              tick={{ fontSize: 10, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
              domain={['auto', 'auto']}
            />
            <YAxis
              type="number"
              dataKey="y"
              name={metaB.shortName}
              unit={` ${metaB.unitSymbol}`}
              stroke={palette.axis}
              tick={{ fontSize: 10, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
              domain={['auto', 'auto']}
              width={65}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: palette.tooltipBg,
                borderColor: palette.tooltipBorder,
                borderRadius: '0.75rem',
                fontSize: '11.5px',
                color: palette.tooltipText,
              }}
              formatter={(val: any, name: any) => {
                if (name === 'lineY') {
                  return [Number(val).toFixed(2), tr('Droite de régression', 'Regression line')];
                }
                return [`${Number(val).toFixed(2)}`, String(name)];
              }}
              labelFormatter={(_: any, payload: any) => {
                const pt = payload?.[0]?.payload;
                return pt?.year ? `${tr('Année', 'Year')} ${pt.year}` : tr('Observation', 'Observation');
              }}
            />

            <Scatter
              name={`${metaA.shortName} vs ${metaB.shortName}`}
              data={pairs}
              fill={seriesB.color}
              opacity={0.78}
            />

            <Line
              data={regressionLine}
              dataKey="lineY"
              type="linear"
              stroke={palette.trendLine}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-start gap-2 bg-[#F7F1E6] dark:bg-[#2C2418] p-3 rounded-xl border border-[#E5D7BE] dark:border-[#473A26] text-xs text-[#6E4D19] dark:text-[#E5C996]">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8F6420] dark:text-[#D6A552]" aria-hidden="true" />
        <span>
          {tr(
            CORRELATION_DISCLAIMER,
            'Both series show a measured mathematical evolution over this period. Caution: statistical correlation never constitutes proof of causality.'
          )}
        </span>
      </div>
    </div>
  );
};
