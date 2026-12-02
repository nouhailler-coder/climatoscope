import React, { useState } from 'react';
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
import { Download, ExternalLink, Flame } from 'lucide-react';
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
import { ZONAL_ANNUAL_DATA } from '../data/baseline/zonal-era5-polar';
import { exportToCsv, exportToJson } from '../utils/export';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

export const ZonalPage: React.FC = () => {
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const palette = getChartPalette(theme);
  const arctic = useDataset('zonal-temp-arctic-era5');

  const [selectedBands, setSelectedBands] = useState<Record<string, boolean>>({
    arctic: true,
    northMid: true,
    tropics: false,
    southMid: false,
    antarctic: false,
    global: true,
  });

  const toggleBand = (key: string) => {
    setSelectedBands((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const latestRecord = ZONAL_ANNUAL_DATA[ZONAL_ANNUAL_DATA.length - 1];

  const handleExport = (format: 'csv' | 'json') => {
    const exportData = ZONAL_ANNUAL_DATA.map((r) => ({
      Annee: r.year,
      Arctique_90N_64N_C: r.arctic,
      Tempere_Nord_64N_24N_C: r.northMid,
      Tropiques_24N_24S_C: r.tropics,
      Tempere_Sud_24S_64S_C: r.southMid,
      Antarctique_64S_90S_C: r.antarctic,
      Moyenne_Mondiale_C: r.global,
      Facteur_Amplification_Arctique: r.amplificationFactor,
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'csv') {
      exportToCsv(exportData, `climatoscope-zonal-era5-${stamp}.csv`);
    } else {
      exportToJson(exportData, `climatoscope-zonal-era5-${stamp}.json`);
    }
  };

  const bands = [
    {
      id: 'arctic',
      label: tr('Arctique (90°N–64°N)', 'Arctic (90°N–64°N)'),
      color: getDomainColor('temperature', theme),
      width: 2.6,
    },
    {
      id: 'northMid',
      label: tr('Tempéré Nord (64°N–24°N)', 'Northern mid-latitudes (64°N–24°N)'),
      color: getDomainColor('volcano', theme),
      width: 1.8,
    },
    {
      id: 'tropics',
      label: tr('Tropiques (24°N–24°S)', 'Tropics (24°N–24°S)'),
      color: getDomainColor('biosphere', theme),
      width: 1.8,
    },
    {
      id: 'southMid',
      label: tr('Tempéré Sud (24°S–64°S)', 'Southern mid-latitudes (24°S–64°S)'),
      color: getDomainColor('ocean', theme),
      width: 1.8,
    },
    {
      id: 'antarctic',
      label: tr('Antarctique (64°S–90°S)', 'Antarctic (64°S–90°S)'),
      color: getDomainColor('aerosols', theme),
      width: 1.8,
    },
    {
      id: 'global',
      label: tr('Moyenne mondiale', 'Global mean'),
      color: getDomainColor('solar', theme),
      width: 2.2,
      dashed: true,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="zonal"
        category={tr('Atmosphère & Surface', 'Atmosphere & Surface')}
        title={tr('Réanalyses ERA5 & Amplification polaire', 'ERA5 Reanalysis & Polar Amplification')}
        description={tr(
          'Décomposition des anomalies thermiques par bandes latitudinales pour observer l’asymétrie entre hautes latitudes et tropiques.',
          'Breakdown of temperature anomalies across latitudinal bands highlighting the asymmetry between high latitudes and the tropics.'
        )}
        helpTitle={tr('Amplification arctique', 'Arctic amplification')}
        helpContent={tr(
          'Les réanalyses Copernicus ERA5 et NASA GISS montrent que le bassin arctique se réchauffe 3 à 4 fois plus vite que la moyenne planétaire.',
          'Copernicus ERA5 and NASA GISS reanalyses show that the Arctic basin is warming 3 to 4 times faster than the global average.'
        )}
        actions={
          <>
            <StatusBadge
              status={arctic.status}
              onRefresh={arctic.refresh}
              lastObservationDate={String(latestRecord.year)}
              retrievedAt={arctic.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={arctic.qualityReport} />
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
          label={tr('Arctique (90°N–64°N)', 'Arctic (90°N–64°N)')}
          accent="terracotta"
          value={`+${latestRecord.arctic.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel={tr('Réf. 1951–1980', 'Base 1951–1980')}
          helpTitle={tr('Bande Arctique', 'Arctic band')}
          helpContent={tr(
            'Comprend le bassin océanique arctique, le Groenland et le nord de la Sibérie et du Canada.',
            'Includes the Arctic ocean basin, Greenland, and northern Siberia and Canada.'
          )}
        />
        <MetricCard
          label={tr('Moyenne mondiale', 'Global mean')}
          accent="ochre"
          value={`+${latestRecord.global.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel={tr('Pondération cos(latitude)', 'cos(latitude) weighted')}
        />
        <MetricCard
          label={tr('Amplification arctique', 'Arctic amplification')}
          accent="ocean"
          value={`${latestRecord.amplificationFactor.toFixed(1)}×`}
          unit={tr('plus rapide', 'faster')}
          sublabel={tr('Ratio ΔT Arctique / ΔT Global', 'Arctic ΔT / Global ΔT ratio')}
        />
        <MetricCard
          label={tr('Ceinture tropicale (24°N–24°S)', 'Tropical belt (24°N–24°S)')}
          accent="sage"
          value={`+${latestRecord.tropics.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel={tr('Forte inertie thermique océanique', 'High oceanic thermal inertia')}
        />
      </section>

      <ChartCard
        title={tr(
          'Anomalies de température par bande latitudinale (1950–2024)',
          'Temperature anomalies by latitudinal band (1950–2024)'
        )}
        subtitle={tr(
          'Référence climatologique 1951–1980 (0,00 °C) · Copernicus ERA5 & NASA GISS',
          'Climatological baseline 1951–1980 (0.00 °C) · Copernicus ERA5 & NASA GISS'
        )}
        controls={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#78847D] dark:text-[#98A59E] font-medium mr-1 inline-flex items-center gap-1.5">
              <span>{tr('Bandes affichées :', 'Displayed bands:')}</span>
              <HelpTooltip
                title={tr('Bandes latitudinales', 'Latitudinal bands')}
                content={tr(
                  'Activez ou masquez chaque zone géographique (Arctique, Tropiques, Antarctique, Moyenne mondiale) pour comparer l’ampleur du réchauffement selon la latitude.',
                  'Toggle individual geographic bands (Arctic, Tropics, Antarctic, Global mean) to compare warming rates across latitudes.'
                )}
              />
            </span>
            {bands.map((band) => {
              const active = selectedBands[band.id];
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => toggleBand(band.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] border-[#CEDCD3] dark:border-[#3A4A42] font-medium shadow-xs'
                      : 'bg-transparent text-[#78847D] dark:text-[#98A59E] border-[#E7EBE6] dark:border-[#28322D] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: band.color, opacity: active ? 1 : 0.4 }}
                    aria-hidden="true"
                  />
                  <span>{band.label}</span>
                </button>
              );
            })}
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] tabular-nums">
              {tr('Dernière obs. :', 'Latest obs.:')}{' '}
              <strong className="text-[#26352F] dark:text-[#EDF1EE]">{latestRecord.year}</strong> ·{' '}
              {tr(
                'Grille 0,25° × 0,25° pondérée cos(latitude)',
                '0.25° × 0.25° grid weighted by cos(latitude)'
              )}
            </span>
            <a
              href="https://cds.climate.copernicus.eu/cdsapp#!/dataset/reanalysis-era5-single-levels-monthly-means"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#365C4A] dark:text-[#8CAE96] hover:underline font-medium"
            >
              <span>Copernicus ERA5 / ECMWF</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        }
      >
        <div className="h-[340px] sm:h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={ZONAL_ANNUAL_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
              <XAxis
                dataKey="year"
                stroke={palette.axis}
                tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
              />
              <YAxis
                stroke={palette.axis}
                tick={{ fontSize: 11, fill: palette.tick, fontFamily: 'var(--font-mono)' }}
                unit=" °C"
                domain={[-0.6, 4.2]}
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
                  `${Number(val) > 0 ? '+' : ''}${Number(val).toFixed(2)} °C`,
                  String(name ?? ''),
                ]}
              />
              <Legend
                verticalAlign="top"
                height={34}
                wrapperStyle={{ fontSize: '12px' }}
                formatter={(v) => <span className="text-[#526059] dark:text-[#B8C4BD]">{v}</span>}
              />
              <ReferenceLine y={0} stroke={palette.zeroLine} strokeDasharray="4 4" />

              {bands.map(
                (band) =>
                  selectedBands[band.id] && (
                    <Line
                      key={band.id}
                      type="monotone"
                      dataKey={band.id}
                      name={band.label}
                      stroke={band.color}
                      strokeWidth={band.width}
                      strokeDasharray={band.dashed ? '5 4' : undefined}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ContextualBanner
        screenId="zonal_era5"
        title={tr(
          'Amplification polaire et distribution latitudinale',
          'Polar amplification & latitudinal distribution'
        )}
        howItWorks={tr(
          'Cliquez sur les boutons de bandes latitudinales au-dessus du graphique pour isoler l’Arctique, les tropiques ou l’Antarctique, et exporter les données brutes en CSV ou JSON.',
          'Click the latitudinal band buttons above the chart to isolate the Arctic, Tropics, or Antarctic, and export raw records as CSV or JSON.'
        )}
        summary={tr(
          "Les réanalyses ERA5 et les séries NASA GISS mettent en évidence une asymétrie thermique marquée entre l'Arctique et les tropiques.",
          'ERA5 reanalyses and NASA GISS records highlight a marked thermal asymmetry between the Arctic and the tropics.'
        )}
        sourceOrg="Copernicus ECMWF (ERA5) & NASA GISS"
        methodologyNote={tr(
          'Moyennes zonales pondérées par le cosinus de la latitude sur cinq bandes géographiques par rapport à la référence 1951–1980.',
          'Cosine-latitude-weighted zonal means across five geographic bands relative to the 1951–1980 baseline.'
        )}
        keyTakeaway={tr(
          "La fonte estivale de la banquise réduit l'albédo polaire et amplifie le réchauffement arctique de 3 à 4 fois par rapport à la moyenne globale.",
          'Summer sea-ice loss reduces polar albedo and amplifies Arctic warming by 3 to 4 times compared to the global mean.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Les trois mécanismes physiques de l’amplification arctique',
          'The three physical mechanisms of Arctic amplification'
        )}
        subtitle={tr(
          'Rétroaction glace-albédo, gradient vertical (lapse-rate) et transport méridien',
          'Ice–albedo feedback, lapse-rate feedback, and poleward heat transport'
        )}
        icon={<Flame className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#365C4A] dark:text-[#8CAE96]">
              {tr('1. Rétroaction glace-albédo', '1. Ice–albedo feedback')}
            </div>
            <p>
              {tr(
                'Le recul de la banquise d’été et du manteau neigeux remplace des surfaces très réflectives (α ≈ 0,70) par un océan ouvert sombre (α ≈ 0,06) qui stocke la chaleur solaire jusqu’à l’automne.',
                'Retreat of summer sea ice and snow cover replaces highly reflective surfaces (α ≈ 0.70) with dark open ocean (α ≈ 0.06) that stores solar heat through autumn.'
              )}
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#8F6420] dark:text-[#DFB468]">
              {tr('2. Gradient vertical (Lapse-Rate)', '2. Lapse-rate feedback')}
            </div>
            <p>
              {tr(
                'En Arctique, l’inversion thermique confine l’excédent de chaleur dans une fine couche limite inférieure à 1 km, contrairement aux tropiques où la convection le répartit sur toute la troposphère.',
                'In the Arctic, thermal inversion traps excess heat within a shallow boundary layer below 1 km, unlike the tropics where convection mixes it through the whole troposphere.'
              )}
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#A65339] dark:text-[#DC896E]">
              {tr('3. Transport méridien de chaleur', '3. Meridional heat transport')}
            </div>
            <p>
              {tr(
                'Une atmosphère plus chaude transporte davantage d’humidité (+7 % par °C selon Clausius-Clapeyron) des moyennes latitudes vers le bassin arctique via les rivières atmosphériques.',
                'A warmer atmosphere carries more moisture (+7% per °C per Clausius–Clapeyron) from mid-latitudes into the Arctic basin via atmospheric rivers.'
              )}
            </p>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
