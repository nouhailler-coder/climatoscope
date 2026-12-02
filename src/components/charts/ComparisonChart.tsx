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
} from 'recharts';
import { calculatePearsonCorrelation, CORRELATION_DISCLAIMER } from '../../analysis/math';
import { normalizeSeries } from '../../analysis/normalization';
import { NormalizationMode, TimeSeriesPoint, DatasetMetadata } from '../../types/dataset';
import { AlertCircle, Sliders, Scale } from 'lucide-react';
import { HelpTooltip } from '../common/HelpTooltip';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { localizeDatasetMetadata } from '../../i18n/datasetTranslations';
import { getChartPalette } from '../../styles/themeTokens';
import { EmptyState } from '../ui';

export interface SeriesConfig {
  id: string;
  metadata: DatasetMetadata;
  data: TimeSeriesPoint[];
  color: string;
  enabled: boolean;
}

export type PeriodPreset = '1880-2025' | '1900-2025' | '1950-2025' | '1980-2025' | '2000-2025';

interface ComparisonChartProps {
  seriesConfigs: SeriesConfig[];
  onToggleSeries: (id: string) => void;
}

export const ComparisonChart: React.FC<ComparisonChartProps> = ({
  seriesConfigs,
  onToggleSeries,
}) => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
  const palette = getChartPalette(theme);

  const localizedConfigs = useMemo(
    () =>
      seriesConfigs.map((s) => ({
        ...s,
        metadata: localizeDatasetMetadata(s.metadata, language),
      })),
    [seriesConfigs, language]
  );

  const [normMode, setNormMode] = useState<NormalizationMode>('zscore');
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('1950-2025');

  const dateCutoff = useMemo(() => {
    const [start] = periodPreset.split('-');
    return start;
  }, [periodPreset]);

  const activeSeries = useMemo(() => {
    return localizedConfigs.filter((s) => s.enabled);
  }, [localizedConfigs]);

  const normalizedSeriesMap = useMemo(() => {
    const map = new Map<string, Array<{ timestamp: string; val: number }>>();

    activeSeries.forEach((s) => {
      const filtered = s.data.filter((p) => p.timestamp >= dateCutoff);
      const norm = normalizeSeries(filtered, s.id, { mode: normMode });
      map.set(
        s.id,
        norm.map((p) => ({ timestamp: p.timestamp.substring(0, 4), val: p.normalizedValue }))
      );
    });

    return map;
  }, [activeSeries, dateCutoff, normMode]);

  const mergedTimeline = useMemo(() => {
    const yearSet = new Set<string>();
    normalizedSeriesMap.forEach((pts) => {
      pts.forEach((p) => yearSet.add(p.timestamp));
    });

    const sortedYears = Array.from(yearSet).sort();

    return sortedYears.map((year) => {
      const row: Record<string, any> = { year };
      activeSeries.forEach((s) => {
        const pts = normalizedSeriesMap.get(s.id);
        const match = pts?.find((p) => p.timestamp === year);
        row[s.id] = match !== undefined ? match.val : null;
      });
      return row;
    });
  }, [normalizedSeriesMap, activeSeries]);

  const correlationInfo = useMemo(() => {
    if (activeSeries.length < 2) return null;
    const sA = activeSeries[0];
    const sB = activeSeries[1];

    const filteredA = sA.data.filter((p) => p.timestamp >= dateCutoff);
    const filteredB = sB.data.filter((p) => p.timestamp >= dateCutoff);

    return calculatePearsonCorrelation(filteredA, filteredB, sA.metadata.shortName, sB.metadata.shortName);
  }, [activeSeries, dateCutoff]);

  const correlationInterpretation = useMemo(() => {
    if (!correlationInfo) return '';
    if (language === 'fr') return correlationInfo.interpretation;
    if (correlationInfo.commonPointsCount < 5) {
      return 'Insufficient synchronous points for a robust correlation (min 5).';
    }
    const r = correlationInfo.pearsonR;
    const absR = Math.abs(r);
    if (absR >= 0.8) {
      return `Strong ${r > 0 ? 'positive' : 'negative'} linear correlation (|r| = ${r.toFixed(2)}).`;
    }
    if (absR >= 0.5) {
      return `Moderate ${r > 0 ? 'positive' : 'negative'} linear correlation (|r| = ${r.toFixed(2)}).`;
    }
    if (absR >= 0.2) {
      return `Weak linear correlation (|r| = ${r.toFixed(2)}).`;
    }
    return `Virtually no linear correlation (|r| = ${r.toFixed(2)}).`;
  }, [correlationInfo, language]);

  const correlationDisclaimer = tr(
    CORRELATION_DISCLAIMER,
    'Both series show a measured mathematical evolution over this period. Caution: statistical correlation never constitutes proof of causality.'
  );

  return (
    <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(38,53,47,0.03)] space-y-6">
      {/* Series selection controls */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E] flex items-center gap-1.5">
          <span>{tr('Séries à superposer :', 'Series to overlay:')}</span>
          <HelpTooltip
            title={tr('Sélection des variables', 'Variable selection')}
            content={tr(
              'Activez ou masquez les indicateurs à tracer simultanément. Le panneau de corrélation de Pearson en bas compare automatiquement les deux premières séries actives.',
              'Toggle indicators to plot simultaneously. The Pearson correlation panel below automatically compares the first two active series.'
            )}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {localizedConfigs.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onToggleSeries(s.id)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                s.enabled
                  ? 'bg-[#F7F8F5] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE]'
                  : 'bg-[#FFFFFF] dark:bg-[#171E1B] text-[#78847D] dark:text-[#98A59E] border-[#E7EBE6] dark:border-[#28322D] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
              }`}
              style={{
                borderColor: s.enabled ? s.color : undefined,
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: s.enabled ? s.color : palette.tick }}
                aria-hidden="true"
              />
              <span>{s.metadata.shortName}</span>
              <span className="text-[11px] font-mono text-[#78847D] dark:text-[#98A59E]">
                ({s.metadata.unitSymbol})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls: Normalization & Period */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E7EBE6] dark:border-[#2B3530]">
        <div className="space-y-1.5">
          <span className="text-xs text-[#78847D] dark:text-[#98A59E] flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
            <span>{tr('Normalisation mathématique :', 'Mathematical normalization:')}</span>
            <HelpTooltip
              title={tr('Modes de normalisation', 'Normalization modes')}
              content={tr(
                "Le Z-score (centré-réduit) divise l'écart à la moyenne par l'écart-type afin de comparer des grandeurs aux unités différentes (ppm, W/m², °C). L'Indice 100 fixe la valeur initiale à 100.",
                'Z-score standardization divides the deviation from the mean by the standard deviation so quantities with different units (ppm, W/m², °C) can be compared directly. Index 100 sets the starting value to 100.'
              )}
            />
          </span>
          <div className="inline-flex flex-wrap rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] text-xs gap-0.5">
            {[
              { id: 'zscore' as NormalizationMode, label: 'Z-Score', desc: '(x - μ) / σ' },
              {
                id: 'index100' as NormalizationMode,
                label: tr('Indice 100', 'Index 100'),
                desc: tr('Base 100 au départ', 'Base 100 at start'),
              },
              {
                id: 'anomaly' as NormalizationMode,
                label: tr('Anomalie', 'Anomaly'),
                desc: tr('Écart à la moyenne', 'Deviation from mean'),
              },
              {
                id: 'raw' as NormalizationMode,
                label: tr('Brut', 'Raw'),
                desc: tr('Unités physiques', 'Physical units'),
              },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setNormMode(mode.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                  normMode === mode.id
                    ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] shadow-xs'
                    : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
                title={mode.desc}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs text-[#78847D] dark:text-[#98A59E] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#719DB5]" aria-hidden="true" />
            <span>{tr('Fenêtre temporelle :', 'Time window:')}</span>
            <HelpTooltip
              title={tr('Période d’analyse', 'Analysis window')}
              content={tr(
                'Restreint la normalisation et le calcul de corrélation à partir de l’année choisie (ex. 1950–2025 pour couvrir la période instrumentale moderne).',
                'Restricts normalization and correlation calculation starting from the chosen year (e.g., 1950–2025 for the modern instrumental era).'
              )}
            />
          </span>
          <div className="inline-flex flex-wrap rounded-xl bg-[#F0F3EF] dark:bg-[#171E1B] p-1 border border-[#E7EBE6] dark:border-[#28322D] text-xs gap-0.5">
            {(['1880-2025', '1900-2025', '1950-2025', '1980-2025', '2000-2025'] as PeriodPreset[]).map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriodPreset(p)}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors font-mono cursor-pointer ${
                    periodPreset === p
                      ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] shadow-xs font-medium'
                      : 'text-[#78847D] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[360px] sm:h-[420px] w-full">
        {activeSeries.length === 0 ? (
          <EmptyState
            title={tr('Aucune série active', 'No active series')}
            description={tr(
              'Sélectionnez au moins une série ci-dessus pour tracer le graphique comparatif.',
              'Select at least one series above to plot the comparison chart.'
            )}
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={mergedTimeline} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
              <XAxis
                dataKey="year"
                stroke={palette.axis}
                tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                minTickGap={30}
              />
              <YAxis
                stroke={palette.axis}
                tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                domain={['auto', 'auto']}
                width={65}
                unit={normMode === 'zscore' ? ' σ' : normMode === 'index100' ? ' pts' : ''}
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
                formatter={(val: any, name: any) => {
                  const nameStr = String(name || '');
                  if (val === null || val === undefined) return ['—', nameStr];
                  const s = localizedConfigs.find((cfg) => cfg.id === nameStr);
                  const num = Number(val);
                  const suffix =
                    normMode === 'zscore'
                      ? ' σ'
                      : normMode === 'index100'
                      ? ' (base 100)'
                      : ` ${s?.metadata.unitSymbol || ''}`;
                  return [`${num.toFixed(2)}${suffix}`, s?.metadata.shortName || nameStr];
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11.5px', paddingTop: '10px' }}
                formatter={(val) => {
                  const s = localizedConfigs.find((cfg) => cfg.id === val);
                  return (
                    <span className="text-[#526059] dark:text-[#B8C4BD]">
                      {s?.metadata.shortName || val}
                    </span>
                  );
                }}
              />

              {activeSeries.map((s) => (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Correlation Summary Panel */}
      {correlationInfo && (
        <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE]">
              {tr('Corrélation statistique :', 'Statistical correlation:')}{' '}
              <span className="text-[#365C4A] dark:text-[#8CAE96] font-mono">
                {correlationInfo.seriesA} ↔ {correlationInfo.seriesB}
              </span>
            </div>
            <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
              {correlationInfo.commonPointsCount}{' '}
              {tr('années synchronisées', 'synchronized years')} ({dateCutoff}–2025)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-xl p-3">
              <span className="text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                {tr('Coefficient de Pearson (r)', 'Pearson coefficient (r)')}
              </span>
              <span className="text-lg font-mono font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums">
                {correlationInfo.pearsonR > 0 ? '+' : ''}
                {correlationInfo.pearsonR}
              </span>
            </div>

            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-xl p-3">
              <span className="text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                {tr('Variance partagée (R²)', 'Shared variance (R²)')}
              </span>
              <span className="text-lg font-mono font-semibold text-[#26352F] dark:text-[#EDF1EE] tabular-nums">
                {(correlationInfo.rSquared * 100).toFixed(1)} %
              </span>
            </div>

            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-xl p-3">
              <span className="text-[#78847D] dark:text-[#98A59E] block text-[11px]">
                {tr('Lecture mathématique', 'Mathematical reading')}
              </span>
              <span className="text-[#26352F] dark:text-[#D5DDD8] text-xs block mt-1">
                {correlationInterpretation}
              </span>
            </div>
          </div>

          <div className="bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#6E4D19] dark:text-[#E5C996] leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8F6420] dark:text-[#D6A552]" aria-hidden="true" />
            <div>
              <strong className="font-semibold block mb-0.5">
                {tr('Règle épistémologique : Corrélation ≠ Causalité', 'Epistemological rule: Correlation ≠ Causality')}
              </strong>
              {correlationDisclaimer}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
