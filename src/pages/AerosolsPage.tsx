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
import { HelpTooltip } from '../components/common/HelpTooltip';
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
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

type AerosolGraphView = 'total-aod' | 'speciation' | 'forcing-so2';

export const AerosolsPage: React.FC = () => {
  const { theme } = useTheme();
  const { tr } = useLanguage();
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
        visualId="aerosols"
        category={tr('Forçages Radiatifs', 'Radiative Forcings')}
        title={tr(
          'Aérosols troposphériques & Qualité de l’air',
          'Tropospheric Aerosols & Air Quality'
        )}
        description={tr(
          'Épaisseur optique des aérosols à 550 nm (Copernicus CAMS & AERONET), spéciation chimique, effet parasol (Twomey) et démasquage lié à la dépollution.',
          'Aerosol optical depth at 550 nm (Copernicus CAMS & AERONET), chemical speciation, parasol/Twomey effect, and unmasking from air pollution controls.'
        )}
        helpTitle={tr('Aérosols et effet parasol', 'Aerosols & parasol effect')}
        helpContent={tr(
          "Les particules fines (sulfates, poussières, matière organique) réfléchissent la lumière solaire et augmentent la réflectance des nuages, masquant une fraction de l'effet de serre.",
          'Fine particles (sulfates, dust, organic matter) scatter sunlight back to space and brighten clouds, masking a fraction of greenhouse warming.'
        )}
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
          label={tr('Épaisseur optique AOD', 'Aerosol optical depth (AOD)')}
          accent="ocean"
          value={latest.totalAod.toFixed(3)}
          unit={tr('à 550 nm', 'at 550 nm')}
          referenceDate={String(latest.year)}
          sublabel={tr('Moyenne planétaire troposphérique', 'Tropospheric global mean')}
        />
        <MetricCard
          label={tr('Forçage radiatif net', 'Net radiative forcing')}
          accent="glacier"
          value={latest.netForcingWm2.toFixed(2)}
          unit="W/m²"
          sublabel={tr('Effet refroidissant masquant ~1/3 des GES', 'Cooling masking ~1/3 of GHG warming')}
        />
        <MetricCard
          label={tr('Émissions mondiales de SO₂', 'Global SO₂ emissions')}
          accent="ochre"
          value={latest.so2EmissionsMt.toFixed(1)}
          unit={tr('Mt/an', 'Mt/yr')}
          sublabel={`${tr('Pic :', 'Peak:')} ${peakSo2Year.so2EmissionsMt} Mt (${peakSo2Year.year})`}
        />
        <MetricCard
          label={tr('Durée de vie troposphérique', 'Tropospheric lifetime')}
          accent="neutral"
          value="5 – 10"
          unit={tr('jours', 'days')}
          sublabel={tr('Lessivés par les précipitations', 'Scavenged by precipitation')}
        />
      </section>

      <ChartCard
        title={
          view === 'speciation'
            ? tr(
                'Composition et spéciation des aérosols troposphériques (1950–2024)',
                'Tropospheric aerosol composition & speciation (1950–2024)'
              )
            : view === 'forcing-so2'
            ? tr(
                'Forçage radiatif net des aérosols vs Émissions de SO₂',
                'Aerosol net radiative forcing vs SO₂ emissions'
              )
            : tr(
                'Épaisseur optique moyenne globale AOD à 550 nm',
                'Global mean aerosol optical depth (AOD at 550 nm)'
              )
        }
        subtitle={tr(
          'Réanalyses atmosphériques Copernicus CAMS (EAC4) & Inventaire CEDS',
          'Copernicus CAMS atmospheric reanalysis (EAC4) & CEDS inventory'
        )}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] gap-1 text-xs">
              {[
                { id: 'speciation' as AerosolGraphView, label: tr('Spéciation chimique', 'Chemical speciation') },
                { id: 'forcing-so2' as AerosolGraphView, label: tr('Forçage net vs SO₂', 'Net forcing vs SO₂') },
                { id: 'total-aod' as AerosolGraphView, label: tr('AOD totale (550 nm)', 'Total AOD (550 nm)') },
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
            <HelpTooltip
              title={tr('Vues des aérosols CAMS', 'CAMS aerosol views')}
              content={tr(
                'Affichez la composition par famille chimique (sulfates, poussières, carbone suie…), le lien entre émissions de SO₂ et forçage radiatif, ou l’épaisseur optique globale à 550 nm.',
                'Display chemical speciation (sulfates, dust, black carbon…), the relationship between SO₂ emissions and radiative forcing, or total 550 nm optical depth.'
              )}
            />
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px]">
              {tr(
                'ERF calculé selon GIEC AR6 Chap. 7 · Inventaire CEDS v2024_07_08',
                'ERF derived per IPCC AR6 Ch. 7 · CEDS v2024_07_08 inventory'
              )}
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
                <Area type="monotone" dataKey="sulfate" stackId="1" name={tr('Sulfates SO₄', 'Sulfates SO₄')} stroke={oceanColor} fill={oceanColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="dust" stackId="1" name={tr('Poussières minérales', 'Mineral dust')} stroke={solarColor} fill={solarColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="organicMatter" stackId="1" name={tr('Matière organique', 'Organic matter')} stroke={bioColor} fill={bioColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="blackCarbon" stackId="1" name={tr('Carbone suie', 'Black carbon')} stroke={tempColor} fill={tempColor} fillOpacity={0.55} isAnimationActive={false} />
                <Area type="monotone" dataKey="seaSalt" stackId="1" name={tr('Embruns marins', 'Sea salt')} stroke={aerosolColor} fill={aerosolColor} fillOpacity={0.45} isAnimationActive={false} />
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
                  name={tr('Forçage net aérosols (W/m²)', 'Aerosol net forcing (W/m²)')}
                  stroke={oceanColor}
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Bar
                  yAxisId="right"
                  dataKey="so2EmissionsMt"
                  name={tr('Émissions mondiales SO₂ (Mt/an)', 'Global SO₂ emissions (Mt/yr)')}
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
                  name={tr('AOD troposphérique totale (550 nm)', 'Total tropospheric AOD (550 nm)')}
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
        title={tr(
          'Aérosols troposphériques & paradoxe de la dépollution',
          'Tropospheric aerosols & the clean-air paradox'
        )}
        howItWorks={tr(
          'Alternez entre spéciation chimique, forçage net vs SO₂ et AOD totale dans le graphique, puis utilisez le simulateur de dépollution en bas de page pour chiffrer l’effet de démasquage.',
          'Switch between chemical speciation, net forcing vs SO₂, and total AOD above, then use the clean-air simulator below to quantify aerosol unmasking.'
        )}
        summary={tr(
          "Les aérosols anthropiques exercent un forçage radiatif négatif (~-1,1 W/m²) qui masque partiellement le réchauffement causé par les gaz à effet de serre.",
          'Anthropogenic aerosols exert a negative radiative forcing (~-1.1 W/m²) that partially masks greenhouse gas warming.'
        )}
        sourceOrg={tr(
          'Copernicus CAMS & Réseau mondial AERONET',
          'Copernicus CAMS & AERONET Global Network'
        )}
        methodologyNote={tr(
          'Épaisseur optique à 550 nm décomposée par espèce chimique (sulfates, poussières, carbone suie, matière organique, sel marin).',
          'Optical depth at 550 nm partitioned by chemical species (sulfates, dust, black carbon, organic matter, sea salt).'
        )}
        keyTakeaway={tr(
          "La réduction des émissions soufrées (ex. norme maritime OMI 2020) améliore la qualité de l'air tout en supprimant cet effet parasol, révélant le réchauffement sous-jacent.",
          'Cutting sulfur emissions (e.g., IMO 2020 shipping rule) improves air quality while removing this parasol cooling, unmasking underlying warming.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Simulateur physique — Le paradoxe de la dépollution (Clean Air Paradox)',
          'Physical simulator — The Clean Air Paradox'
        )}
        subtitle={tr(
          'Estimer le forçage et le réchauffement démasqués lors de l’élimination des sulfates',
          'Estimate the forcing and warming unmasked as sulfates are phased out'
        )}
        icon={<Zap className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-5 pt-2">
          <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
            {tr(
              'Les aérosols sulfatés réfléchissent directement le rayonnement solaire et rendent les nuages plus brillants (effet Twomey). Lorsqu’on réduit la pollution soufrée, ce refroidissement artificiel disparaît en quelques jours.',
              'Sulfate aerosols scatter sunlight directly and brighten clouds (Twomey effect). When sulfur pollution is reduced, this artificial cooling vanishes within days.'
            )}
          </p>

          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="aerosol-cut-slider"
                className="font-medium text-[#526059] dark:text-[#B8C4BD] inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Part des aérosols refroidissants éliminés', 'Share of cooling aerosols removed')}
                <HelpTooltip
                  title={tr('Curseur de dépollution soufrée', 'Sulfur abatement slider')}
                  content={tr(
                    'Simule la suppression progressive des aérosols sulfatés réfléchissants et calcule la part du réchauffement jusque-là masquée qui se révèle.',
                    'Simulates phasing out reflective sulfate aerosols and calculates how much previously masked warming becomes unmasked.'
                  )}
                />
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
              <span>{tr('~50 % (OMI 2020 + charbon)', '~50% (IMO 2020 + coal)')}</span>
              <span>100 %</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricCard
              label={tr('Forçage masqué révélé', 'Unmasked radiative forcing')}
              accent="ochre"
              value={`+${unmaskingCalc.unmaskedForcing}`}
              unit="W/m²"
              sublabel={tr('Rayonnement solaire absorbé supplémentaire', 'Additional absorbed solar radiation')}
            />
            <MetricCard
              label={tr('Réchauffement transitoire démasqué', 'Transient warming unmasked')}
              accent="terracotta"
              value={`+${unmaskingCalc.unmaskedTempRise}`}
              unit="°C"
              sublabel={tr('Réponse sur 5 à 15 ans', 'Response over 5 to 15 years')}
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-xs text-[#26352F] dark:text-[#D5DDD8] leading-relaxed">
            <strong>{tr('Cas observé OMI 2020 :', 'Observed IMO 2020 case:')}</strong>{' '}
            {tr(
              'l’abaissement de la teneur en soufre des carburants maritimes (de 3,5 % à 0,5 %) au 1er janvier 2020 a réduit de plus de 8 Mt/an le SO₂ océanique, réduisant la luminosité des traînées nuageuses de navires sur l’Atlantique Nord.',
              'lowering marine fuel sulfur content (from 3.5% to 0.5%) on January 1, 2020 cut oceanic SO₂ by more than 8 Mt/yr, dimming ship cloud tracks across the North Atlantic.'
            )}
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel
        title={tr(
          'Distinction : aérosols troposphériques vs stratosphériques (volcans)',
          'Distinction: tropospheric vs stratospheric aerosols (volcanoes)'
        )}
        subtitle={tr(
          'Altitude, origine, temps de résidence et portée climatique',
          'Altitude, origin, residence time, and climate impact'
        )}
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <strong className="text-[#3F6F89] dark:text-[#8DC0DA] block">
              {tr('Aérosols troposphériques (0–12 km)', 'Tropospheric aerosols (0–12 km)')}
            </strong>
            <p>
              {tr(
                'Issus des activités humaines continues, feux et déserts. Durée de vie courte (5 à 10 jours) car lessivés par les pluies ; maintiennent un effet refroidissant tant qu’ils sont réémis.',
                'Emitted continuously by human activities, fires, and deserts. Short lifetime (5 to 10 days) as they are washed out by rain; maintain cooling only while continuously replenished.'
              )}
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <strong className="text-[#A65339] dark:text-[#DC896E] block">
              {tr('Aérosols stratosphériques (15–35 km)', 'Stratospheric aerosols (15–35 km)')}
            </strong>
            <p>
              {tr(
                'Injectés par les grandes éruptions explosives au-dessus des nuages. Durée de vie de 1 à 3 ans sans lessivage, générant un choc de refroidissement transitoire.',
                'Injected by major explosive eruptions above cloud decks. Residence time of 1 to 3 years without rainout, generating a transient cooling shock.'
              )}
            </p>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
