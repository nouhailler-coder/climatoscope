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
import { getChartPalette, getDomainColor } from '../styles/themeTokens';

export const ZonalPage: React.FC = () => {
  const { theme } = useTheme();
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
      label: 'Arctique (90°N–64°N)',
      color: getDomainColor('temperature', theme),
      width: 2.6,
    },
    {
      id: 'northMid',
      label: 'Tempéré Nord (64°N–24°N)',
      color: getDomainColor('volcano', theme),
      width: 1.8,
    },
    {
      id: 'tropics',
      label: 'Tropiques (24°N–24°S)',
      color: getDomainColor('biosphere', theme),
      width: 1.8,
    },
    {
      id: 'southMid',
      label: 'Tempéré Sud (24°S–64°S)',
      color: getDomainColor('ocean', theme),
      width: 1.8,
    },
    {
      id: 'antarctic',
      label: 'Antarctique (64°S–90°S)',
      color: getDomainColor('aerosols', theme),
      width: 1.8,
    },
    {
      id: 'global',
      label: 'Moyenne mondiale',
      color: getDomainColor('solar', theme),
      width: 2.2,
      dashed: true,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        category="Atmosphère & Surface"
        title="Réanalyses ERA5 & Amplification polaire"
        description="Décomposition des anomalies thermiques par bandes latitudinales pour observer l’asymétrie entre hautes latitudes et tropiques."
        helpTitle="Amplification arctique"
        helpContent="Les réanalyses Copernicus ERA5 et NASA GISS montrent que le bassin arctique se réchauffe 3 à 4 fois plus vite que la moyenne planétaire."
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
          label="Arctique (90°N–64°N)"
          accent="terracotta"
          value={`+${latestRecord.arctic.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel="Réf. 1951–1980"
          helpTitle="Bande Arctique"
          helpContent="Comprend le bassin océanique arctique, le Groenland et le nord de la Sibérie et du Canada."
        />
        <MetricCard
          label="Moyenne mondiale"
          accent="ochre"
          value={`+${latestRecord.global.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel="Pondération cos(latitude)"
        />
        <MetricCard
          label="Amplification arctique"
          accent="ocean"
          value={`${latestRecord.amplificationFactor.toFixed(1)}×`}
          unit="plus rapide"
          sublabel="Ratio ΔT Arctique / ΔT Global"
        />
        <MetricCard
          label="Ceinture tropicale (24°N–24°S)"
          accent="sage"
          value={`+${latestRecord.tropics.toFixed(2)}`}
          unit="°C"
          referenceDate={String(latestRecord.year)}
          sublabel="Forte inertie thermique océanique"
        />
      </section>

      <ChartCard
        title="Anomalies de température par bande latitudinale (1950–2024)"
        subtitle="Référence climatologique 1951–1980 (0,00 °C) · Copernicus ERA5 & NASA GISS"
        controls={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#78847D] dark:text-[#98A59E] font-medium mr-1">
              Bandes affichées :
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
              Dernière obs. : <strong className="text-[#26352F] dark:text-[#EDF1EE]">{latestRecord.year}</strong> · Grille 0,25° × 0,25° pondérée cos(latitude)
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
        title="Amplification polaire et distribution latitudinale"
        summary="Les réanalyses ERA5 et les séries NASA GISS mettent en évidence une asymétrie thermique marquée entre l'Arctique et les tropiques."
        sourceOrg="Copernicus ECMWF (ERA5) & NASA GISS"
        methodologyNote="Moyennes zonales pondérées par le cosinus de la latitude sur cinq bandes géographiques par rapport à la référence 1951–1980."
        keyTakeaway="La fonte estivale de la banquise réduit l'albédo polaire et amplifie le réchauffement arctique de 3 à 4 fois par rapport à la moyenne globale."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Les trois mécanismes physiques de l’amplification arctique"
        subtitle="Rétroaction glace-albédo, gradient vertical (lapse-rate) et transport méridien"
        icon={<Flame className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#365C4A] dark:text-[#8CAE96]">
              1. Rétroaction glace-albédo
            </div>
            <p>
              Le recul de la banquise d’été et du manteau neigeux remplace des surfaces très réflectives (α ≈ 0,70) par un océan ouvert sombre (α ≈ 0,06) qui stocke la chaleur solaire jusqu’à l’automne.
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#8F6420] dark:text-[#DFB468]">
              2. Gradient vertical (Lapse-Rate)
            </div>
            <p>
              En Arctique, l’inversion thermique confine l’excédent de chaleur dans une fine couche limite inférieure à 1 km, contrairement aux tropiques où la convection le répartit sur toute la troposphère.
            </p>
          </div>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1.5">
            <div className="font-medium text-[#A65339] dark:text-[#DC896E]">
              3. Transport méridien de chaleur
            </div>
            <p>
              Une atmosphère plus chaude transporte davantage d’humidité (+7 % par °C selon Clausius-Clapeyron) des moyennes latitudes vers le bassin arctique via les rivières atmosphériques.
            </p>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
