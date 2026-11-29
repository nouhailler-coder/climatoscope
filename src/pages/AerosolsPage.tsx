import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Area,
  Bar,
} from 'recharts';
import { Download, ExternalLink, Info, Zap, SlidersHorizontal } from 'lucide-react';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import {
  PageHeader,
  MetricCard,
  ChartCard,
  CollapsiblePanel,
} from '../components/ui';
import { useDataset } from '../hooks/useDataset';
import { AEROSOLS_ANNUAL_DATA } from '../data/baseline/aerosols-cams-aeronet';
import { exportToCsv, exportToJson } from '../utils/export';
import { useTheme } from '../context/ThemeContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type AerosolGraphView = 'total-aod' | 'speciation' | 'forcing-so2';

export const AerosolsPage: React.FC = () => {
  const { theme } = useTheme();
  const palette = getChartPalette(theme);
  const aerosolColor = getDomainColor('aerosols', theme);
  const solarColor = getDomainColor('solar', theme);
  const bioColor = getDomainColor('biosphere', theme);
  const tempColor = getDomainColor('temperature', theme);
  const oceanColor = getDomainColor('ocean', theme);

  const [view, setView] = useState<AerosolGraphView>('speciation');
  const [reductionPercent, setReductionPercent] = useState<number>(50);

  const aod = useDataset('aerosols-cams-total-aod');

  const latest = AEROSOLS_ANNUAL_DATA[AEROSOLS_ANNUAL_DATA.length - 1];
  const peakSo2Year = AEROSOLS_ANNUAL_DATA.reduce(
    (max, r) => (r.so2EmissionsMt > max.so2EmissionsMt ? r : max),
    AEROSOLS_ANNUAL_DATA[0]
  );

  const unmaskingCalc = useMemo(() => {
    const baselineMaskingForcing = 1.05;
    const unmaskedForcing = baselineMaskingForcing * (reductionPercent / 100);
    const unmaskedTempRise = Number((unmaskedForcing * 0.48).toFixed(2));
    return {
      unmaskedForcing: Number(unmaskedForcing.toFixed(2)),
      unmaskedTempRise,
    };
  }, [reductionPercent]);

  const handleExport = (format: 'csv' | 'json') => {
    const exportData = AEROSOLS_ANNUAL_DATA.map((r) => ({
      Annee: r.year,
      AOD_Totale_550nm: r.totalAod,
      Sulfates_SO4: r.sulfate,
      Poussieres_Desertiques: r.dust,
      Carbone_Suie: r.blackCarbon,
      Matiere_Organique: r.organicMatter,
      Sel_Marin: r.seaSalt,
      Emissions_SO2_Mt: r.so2EmissionsMt,
      Forcage_Net_Wm2: r.netForcingWm2,
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'csv') {
      exportToCsv(exportData, `climatoscope-aerosols-cams-${stamp}.csv`);
    } else {
      exportToJson(exportData, `climatoscope-aerosols-cams-${stamp}.json`);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Forçages Radiatifs"
        title="Aérosols troposphériques & Qualité de l’air"
        description="Épaisseur optique des aérosols à 550 nm (Copernicus CAMS & AERONET), spéciation chimique, effet parasol (Twomey) et démasquage lié à la dépollution."
        helpTitle="Aérosols et effet parasol"
        helpContent="Les particules fines (sulfates, poussières, matière organique) réfléchissent la lumière solaire et augmentent la réflectance des nuages, masquant une fraction de l'effet de serre."
        actions={
          <>
            <StatusBadge
              status={aod.status}
              onRefresh={aod.refresh}
              lastObservationDate={String(latest.year)}
              retrievedAt={aod.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={aod.qualityReport} />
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
          label="Épaisseur optique AOD"
          accent="ocean"
          value={latest.totalAod.toFixed(3)}
          unit="à 550 nm"
          referenceDate={String(latest.year)}
          sublabel="Moyenne planétaire troposphérique"
        />
        <MetricCard
          label="Forçage radiatif net"
          accent="glacier"
          value={latest.netForcingWm2.toFixed(2)}
          unit="W/m²"
          sublabel="Effet refroidissant masquant ~1/3 des GES"
        />
        <MetricCard
          label="Émissions mondiales de SO₂"
          accent="ochre"
          value={latest.so2EmissionsMt.toFixed(1)}
          unit="Mt/an"
          sublabel={`Pic : ${peakSo2Year.so2EmissionsMt} Mt (${peakSo2Year.year})`}
        />
        <MetricCard
          label="Durée de vie troposphérique"
          accent="neutral"
          value="5 – 10"
          unit="jours"
          sublabel="Lessivés par les précipitations"
        />
      </section>

      <ChartCard
        title={
          view === 'speciation'
            ? 'Composition et spéciation des aérosols troposphériques (1950–2024)'
            : view === 'forcing-so2'
            ? 'Forçage radiatif net des aérosols vs Émissions de SO₂'
            : 'Épaisseur optique moyenne globale AOD à 550 nm'
        }
        subtitle="Réanalyses atmosphériques Copernicus CAMS (EAC4) & Inventaire CEDS"
        controls={
          <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 text-xs">
            {[
              { id: 'speciation' as AerosolGraphView, label: 'Spéciation chimique' },
              { id: 'forcing-so2' as AerosolGraphView, label: 'Forçage net vs SO₂' },
              { id: 'total-aod' as AerosolGraphView, label: 'AOD totale (550 nm)' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setView(mode.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${
                  view === mode.id
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px]">
              ERF calculé selon GIEC AR6 Chap. 7 · Inventaire CEDS v2024_07_08
            </span>
            <a
              href="https://atmosphere.copernicus.eu/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium"
            >
              <span>Copernicus Atmosphere CAMS</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        }
      >
        <div className="h-[340px] sm:h-[400px] w-full">
          {view === 'speciation' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={AEROSOLS_ANNUAL_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  dataKey="year"
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                  domain={[0, 0.18]}
                  unit=" AOD"
                  width={68}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: palette.tooltipBg,
                    borderColor: palette.tooltipBorder,
                    borderRadius: '0.75rem',
                    color: palette.tooltipText,
                    fontSize: '12px',
                  }}
                  formatter={(val: any, name?: any) => [`${val} AOD`, String(name ?? '')]}
                />
                <Legend
                  verticalAlign="top"
                  height={34}
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(v) => <span className="text-[#526059] dark:text-[#B8C4BD]">{v}</span>}
                />
                <Area type="monotone" dataKey="sulfate" stackId="1" name="Sulfates SO₄" stroke={oceanColor} fill={oceanColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="dust" stackId="1" name="Poussières minérales" stroke={solarColor} fill={solarColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="organicMatter" stackId="1" name="Matière organique" stroke={bioColor} fill={bioColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="blackCarbon" stackId="1" name="Carbone suie" stroke={tempColor} fill={tempColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="seaSalt" stackId="1" name="Embruns marins" stroke={aerosolColor} fill={aerosolColor} fillOpacity={0.45} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {view === 'forcing-so2' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={AEROSOLS_ANNUAL_DATA} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  dataKey="year"
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  yAxisId="left"
                  stroke={oceanColor}
                  tick={{ fontSize: 11, fill: oceanColor, fontFamily: 'var(--font-mono)' }}
                  unit=" W/m²"
                  domain={[-1.6, 0]}
                  width={68}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke={solarColor}
                  tick={{ fontSize: 11, fill: solarColor, fontFamily: 'var(--font-mono)' }}
                  unit=" Mt"
                  domain={[0, 150]}
                  width={56}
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
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="netForcingWm2"
                  name="Forçage net aérosols (W/m²)"
                  stroke={oceanColor}
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Bar
                  yAxisId="right"
                  dataKey="so2EmissionsMt"
                  name="Émissions mondiales SO₂ (Mt/an)"
                  fill={solarColor}
                  opacity={0.35}
                  radius={[3, 3, 0, 0]}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {view === 'total-aod' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={AEROSOLS_ANNUAL_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  dataKey="year"
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  stroke={palette.axis}
                  tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                  domain={[0.1, 0.18]}
                  unit=" AOD"
                  width={68}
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
                <Line
                  type="monotone"
                  dataKey="totalAod"
                  name="AOD troposphérique totale (550 nm)"
                  stroke={aerosolColor}
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </ChartCard>

      <ContextualBanner
        screenId="aerosols_cams"
        title="Aérosols troposphériques & paradoxe de la dépollution"
        summary="Les aérosols anthropiques exercent un forçage radiatif négatif (~-1,1 W/m²) qui masque partiellement le réchauffement causé par les gaz à effet de serre."
        sourceOrg="Copernicus CAMS & Réseau mondial AERONET"
        methodologyNote="Épaisseur optique à 550 nm décomposée par espèce chimique (sulfates, poussières, carbone suie, matière organique, sel marin)."
        keyTakeaway="La réduction des émissions soufrées (ex. norme maritime OMI 2020) améliore la qualité de l'air tout en supprimant cet effet parasol, révélant le réchauffement sous-jacent."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Simulateur physique — Le paradoxe de la dépollution (Clean Air Paradox)"
        subtitle="Estimer le forçage et le réchauffement démasqués lors de l’élimination des sulfates"
        icon={<Zap className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-5 pt-2">
          <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            Les aérosols sulfatés réfléchissent directement le rayonnement solaire et rendent les nuages plus brillants (effet Twomey). Lorsqu’on réduit la pollution soufrée, ce refroidissement artificiel disparaît en quelques jours.
          </p>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="aerosol-cut-slider"
                className="font-medium text-[#526059] dark:text-[#B8C4BD] inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Part des aérosols refroidissants éliminés
              </label>
              <strong className="font-mono text-sm text-[#8F6420] dark:text-[#DFB468] tabular-nums">
                {reductionPercent} %
              </strong>
            </div>
            <input
              id="aerosol-cut-slider"
              type="range"
              min="0"
              max="100"
              step="5"
              value={reductionPercent}
              onChange={(e) => setReductionPercent(parseInt(e.target.value, 10))}
              className="w-full accent-[#B88635] h-1.5 bg-[#E7EBE6] dark:bg-[#2B3530] rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#78847D] dark:text-[#98A59E]">
              <span>0 %</span>
              <span>~50 % (OMI 2020 + charbon)</span>
              <span>100 %</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricCard
              label="Forçage masqué révélé"
              accent="ochre"
              value={`+${unmaskingCalc.unmaskedForcing}`}
              unit="W/m²"
              sublabel="Rayonnement solaire absorbé supplémentaire"
            />
            <MetricCard
              label="Réchauffement transitoire démasqué"
              accent="terracotta"
              value={`+${unmaskingCalc.unmaskedTempRise}`}
              unit="°C"
              sublabel="Réponse sur 5 à 15 ans"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-xs text-[#26352F] dark:text-[#D5DDD8] leading-relaxed">
            <strong>Cas observé OMI 2020 :</strong> l’abaissement de la teneur en soufre des carburants maritimes (de 3,5 % à 0,5 %) au 1er janvier 2020 a réduit de plus de 8 Mt/an le SO₂ océanique, réduisant la luminosité des traînées nuageuses de navires sur l’Atlantique Nord.
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel
        title="Distinction : aérosols troposphériques vs stratosphériques (volcans)"
        subtitle="Altitude, origine, temps de résidence et portée climatique"
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <strong className="text-[#3F6F89] dark:text-[#8DC0DA] block">
              Aérosols troposphériques (0–12 km)
            </strong>
            <p>
              Issus des activités humaines continues, feux et déserts. Durée de vie courte (<strong>5 à 10 jours</strong>) car lessivés par les pluies ; maintiennent un effet refroidissant tant qu’ils sont réémis.
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <strong className="text-[#A65339] dark:text-[#DC896E] block">
              Aérosols stratosphériques (15–35 km)
            </strong>
            <p>
              Injectés par les grandes éruptions explosives au-dessus des nuages. Durée de vie de <strong>1 à 3 ans</strong> sans lessivage, générant un choc de refroidissement transitoire.
            </p>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
