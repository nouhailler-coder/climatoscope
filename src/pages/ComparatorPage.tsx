import React, { useState } from 'react';
import { Download, Layers, ScatterChart as ScatterIcon } from 'lucide-react';
import { ComparisonChart, SeriesConfig } from '../components/charts/ComparisonChart';
import { ScatterPlotChart } from '../components/charts/ScatterPlotChart';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { PageHeader, CollapsiblePanel } from '../components/ui';
import { useDataset } from '../hooks/useDataset';
import { exportMultiSeriesToCSV } from '../utils/export';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeDatasetMetadata } from '../i18n/datasetTranslations';
import { getDomainColor } from '../styles/themeTokens';

export const ComparatorPage: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();

  const tsi = useDataset('solar-tsi-lisird');
  const co2 = useDataset('co2-noaa-mauna-loa');
  const ch4 = useDataset('ghg-ch4-noaa');
  const n2o = useDataset('ghg-n2o-noaa');
  const aggi = useDataset('ghg-aggi-noaa');
  const temp = useDataset('temp-nasa-gistemp');
  const ocean = useDataset('ocean-ohc-argo-2000m');
  const ceres = useDataset('energy-ceres-net-toa');
  const volcano = useDataset('volcano-saod-giss');
  const ice = useDataset('seaice-arctic-september-nsidc');
  const antarcticIce = useDataset('seaice-antarctic-february-nsidc');
  const zonal = useDataset('zonal-temp-arctic-era5');
  const aerosols = useDataset('aerosols-cams-total-aod');
  const power = useDataset('nasa-power-radiation');

  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({
    'solar-tsi-lisird': true,
    'co2-noaa-mauna-loa': true,
    'ghg-ch4-noaa': false,
    'ghg-n2o-noaa': false,
    'ghg-aggi-noaa': false,
    'temp-nasa-gistemp': true,
    'zonal-temp-arctic-era5': false,
    'seaice-arctic-september-nsidc': false,
    'seaice-antarctic-february-nsidc': false,
    'ocean-ohc-argo-2000m': false,
    'energy-ceres-net-toa': false,
    'volcano-saod-giss': false,
    'aerosols-cams-total-aod': false,
    'nasa-power-radiation': false,
  });

  const [showScatter, setShowScatter] = useState<boolean>(true);

  const toggleSeries = (id: string) => {
    setEnabledMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const seriesConfigs: SeriesConfig[] = [
    {
      id: 'solar-tsi-lisird',
      metadata: tsi.dataset?.metadata || {
        id: 'solar-tsi-lisird',
        name: 'Irradiance Solaire Totale (TSI)',
        shortName: 'Soleil (TSI)',
        organization: 'NASA / LASP',
        source: 'LISIRD',
        sourceUrl: '',
        variable: 'TSI',
        variableSymbol: 'TSI',
        unit: 'Watts/m²',
        unitSymbol: 'W/m²',
        frequency: 'annual',
        startDate: '1880',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: tsi.dataset?.data || [],
      color: getDomainColor('solar', theme),
      enabled: !!enabledMap['solar-tsi-lisird'],
    },
    {
      id: 'co2-noaa-mauna-loa',
      metadata: co2.dataset?.metadata || {
        id: 'co2-noaa-mauna-loa',
        name: 'CO₂ Mauna Loa',
        shortName: 'CO₂ (Mauna Loa)',
        organization: 'NOAA GML',
        source: 'NOAA',
        sourceUrl: '',
        variable: 'CO2',
        variableSymbol: 'CO₂',
        unit: 'ppm',
        unitSymbol: 'ppm',
        frequency: 'monthly',
        startDate: '1958',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: co2.dataset?.data || [],
      color: getDomainColor('gases', theme),
      enabled: !!enabledMap['co2-noaa-mauna-loa'],
    },
    {
      id: 'ghg-ch4-noaa',
      metadata: ch4.dataset?.metadata || {
        id: 'ghg-ch4-noaa',
        name: 'Méthane Atmosphérique Global (CH₄)',
        shortName: 'Méthane (CH₄)',
        organization: 'NOAA GML',
        source: 'NOAA MBL',
        sourceUrl: '',
        variable: 'CH4',
        variableSymbol: 'CH₄',
        unit: 'ppb',
        unitSymbol: 'ppb',
        frequency: 'monthly',
        startDate: '1983',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: ch4.dataset?.data || [],
      color: theme === 'dark' ? '#C79B4B' : '#A67A2E',
      enabled: !!enabledMap['ghg-ch4-noaa'],
    },
    {
      id: 'ghg-n2o-noaa',
      metadata: n2o.dataset?.metadata || {
        id: 'ghg-n2o-noaa',
        name: 'Protoxyde d’Azote (N₂O)',
        shortName: 'Protoxyde d’azote (N₂O)',
        organization: 'NOAA GML',
        source: 'NOAA HATS',
        sourceUrl: '',
        variable: 'N2O',
        variableSymbol: 'N₂O',
        unit: 'ppb',
        unitSymbol: 'ppb',
        frequency: 'monthly',
        startDate: '2001',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: n2o.dataset?.data || [],
      color: getDomainColor('biosphere', theme),
      enabled: !!enabledMap['ghg-n2o-noaa'],
    },
    {
      id: 'ghg-aggi-noaa',
      metadata: aggi.dataset?.metadata || {
        id: 'ghg-aggi-noaa',
        name: 'Indice Forçage Cumulé (AGGI)',
        shortName: 'Indice AGGI NOAA',
        organization: 'NOAA GML',
        source: 'NOAA AGGI',
        sourceUrl: '',
        variable: 'AGGI',
        variableSymbol: 'AGGI',
        unit: 'Indice',
        unitSymbol: 'AGGI',
        frequency: 'annual',
        startDate: '1979',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: aggi.dataset?.data || [],
      color: theme === 'dark' ? '#D67B61' : '#AE563D',
      enabled: !!enabledMap['ghg-aggi-noaa'],
    },
    {
      id: 'temp-nasa-gistemp',
      metadata: temp.dataset?.metadata || {
        id: 'temp-nasa-gistemp',
        name: 'Anomalie Température GISTEMP',
        shortName: 'Température (NASA)',
        organization: 'NASA GISS',
        source: 'GISTEMP v4',
        sourceUrl: '',
        variable: 'ΔT',
        variableSymbol: 'ΔT',
        unit: '°C',
        unitSymbol: '°C',
        frequency: 'annual',
        startDate: '1880',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: temp.dataset?.data || [],
      color: getDomainColor('temperature', theme),
      enabled: !!enabledMap['temp-nasa-gistemp'],
    },
    {
      id: 'ocean-ohc-argo-2000m',
      metadata: ocean.dataset?.metadata || {
        id: 'ocean-ohc-argo-2000m',
        name: 'Contenu Thermique Océans (0-2000m)',
        shortName: 'Océans (OHC)',
        organization: 'Argo / NOAA',
        source: 'NOAA NCEI',
        sourceUrl: '',
        variable: 'OHC',
        variableSymbol: 'OHC',
        unit: 'Zettajoules',
        unitSymbol: 'ZJ',
        frequency: 'annual',
        startDate: '1955',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: ocean.dataset?.data || [],
      color: getDomainColor('ocean', theme),
      enabled: !!enabledMap['ocean-ohc-argo-2000m'],
    },
    {
      id: 'energy-ceres-net-toa',
      metadata: ceres.dataset?.metadata || {
        id: 'energy-ceres-net-toa',
        name: 'Bilan Énergétique Net (EEI)',
        shortName: 'CERES Bilan Net',
        organization: 'NASA Langley',
        source: 'CERES EBAF',
        sourceUrl: '',
        variable: 'Net_TOA',
        variableSymbol: 'Net',
        unit: 'W/m²',
        unitSymbol: 'W/m²',
        frequency: 'annual',
        startDate: '2000',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: ceres.dataset?.data || [],
      color: theme === 'dark' ? '#8CAE96' : '#4E7A5F',
      enabled: !!enabledMap['energy-ceres-net-toa'],
    },
    {
      id: 'volcano-saod-giss',
      metadata: volcano.dataset?.metadata || {
        id: 'volcano-saod-giss',
        name: 'Aérosols Stratosphériques (SAOD)',
        shortName: 'Volcans (SAOD)',
        organization: 'NASA GISS',
        source: 'NASA GISS',
        sourceUrl: '',
        variable: 'SAOD',
        variableSymbol: 'SAOD',
        unit: 'Indice',
        unitSymbol: 'SAOD',
        frequency: 'annual',
        startDate: '1880',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: volcano.dataset?.data || [],
      color: getDomainColor('volcano', theme),
      enabled: !!enabledMap['volcano-saod-giss'],
    },
    {
      id: 'zonal-temp-arctic-era5',
      metadata: zonal.dataset?.metadata || {
        id: 'zonal-temp-arctic-era5',
        name: 'Arctique (90°N–64°N) ERA5 / GISS',
        shortName: 'Arctique ERA5',
        organization: 'Copernicus / GISS',
        source: 'ERA5 / GISS',
        sourceUrl: '',
        variable: 'ΔT_Arctique',
        variableSymbol: 'ΔT',
        unit: '°C',
        unitSymbol: '°C',
        frequency: 'annual',
        startDate: '1950',
        endDate: '2024',
        retrievedAt: '',
        description: '',
      },
      data: zonal.dataset?.data || [],
      color: theme === 'dark' ? '#C08A74' : '#9E5D46',
      enabled: !!enabledMap['zonal-temp-arctic-era5'],
    },
    {
      id: 'seaice-arctic-september-nsidc',
      metadata: ice.dataset?.metadata || {
        id: 'seaice-arctic-september-nsidc',
        name: 'Banquise Arctique (Septembre)',
        shortName: 'Banquise Arctique',
        organization: 'NSIDC / NASA',
        source: 'NSIDC v3',
        sourceUrl: '',
        variable: 'Extent',
        variableSymbol: 'SIE',
        unit: 'M km²',
        unitSymbol: 'M km²',
        frequency: 'annual',
        startDate: '1979',
        endDate: '2024',
        retrievedAt: '',
        description: '',
      },
      data: ice.dataset?.data || [],
      color: getDomainColor('ice', theme),
      enabled: !!enabledMap['seaice-arctic-september-nsidc'],
    },
    {
      id: 'seaice-antarctic-february-nsidc',
      metadata: antarcticIce.dataset?.metadata || {
        id: 'seaice-antarctic-february-nsidc',
        name: 'Banquise Antarctique (Février)',
        shortName: 'Banquise Antarctique',
        organization: 'NSIDC / NASA',
        source: 'NSIDC v3',
        sourceUrl: '',
        variable: 'Extent',
        variableSymbol: 'SIE_Ant',
        unit: 'M km²',
        unitSymbol: 'M km²',
        frequency: 'annual',
        startDate: '1979',
        endDate: '2025',
        retrievedAt: '',
        description: '',
      },
      data: antarcticIce.dataset?.data || [],
      color: theme === 'dark' ? '#709CB2' : '#4E7C94',
      enabled: !!enabledMap['seaice-antarctic-february-nsidc'],
    },
    {
      id: 'aerosols-cams-total-aod',
      metadata: aerosols.dataset?.metadata || {
        id: 'aerosols-cams-total-aod',
        name: 'Aérosols Troposphériques (AOD)',
        shortName: 'Aérosols (AOD)',
        organization: 'Copernicus CAMS',
        source: 'CAMS EAC4',
        sourceUrl: '',
        variable: 'AOD_550',
        variableSymbol: 'AOD',
        unit: 'AOD',
        unitSymbol: 'AOD',
        frequency: 'annual',
        startDate: '2000',
        endDate: '2024',
        retrievedAt: '',
        description: '',
      },
      data: aerosols.dataset?.data || [],
      color: getDomainColor('aerosols', theme),
      enabled: !!enabledMap['aerosols-cams-total-aod'],
    },
    {
      id: 'nasa-power-radiation',
      metadata: power.dataset?.metadata || {
        id: 'nasa-power-radiation',
        name: 'Rayonnement Sol (NASA POWER)',
        shortName: 'Rayonnement Sol',
        organization: 'NASA Langley',
        source: 'NASA POWER',
        sourceUrl: '',
        variable: 'ALLSKY_SW',
        variableSymbol: 'SW',
        unit: 'kWh/m²/j',
        unitSymbol: 'kWh/m²/j',
        frequency: 'monthly',
        startDate: '2015',
        endDate: '2024',
        retrievedAt: '',
        description: '',
      },
      data: power.dataset?.data || [],
      color: getDomainColor('neutral', theme),
      enabled: !!enabledMap['nasa-power-radiation'],
    },
  ];

  const activeSeries = seriesConfigs
    .filter((s) => s.enabled)
    .map((s) => ({
      ...s,
      metadata: localizeDatasetMetadata(s.metadata, language),
    }));

  const handleExportCSV = () => {
    if (activeSeries.length === 0) return;
    exportMultiSeriesToCSV(
      activeSeries.map((s) => ({ metadata: s.metadata, data: s.data })),
      'climatoscope_multi_series_aligned.csv'
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="comparator"
        category={tr('Outils & Données', 'Tools & Data')}
        title={tr('Comparateur multi-séries', 'Multi-Series Comparator')}
        description={tr(
          'Superposez jusqu’à 14 variables climatiques synchronisées, normalisez leurs unités (Z-score ou Indice 100) et examinez la corrélation de Pearson.',
          'Overlay up to 14 synchronized climate variables, normalize units (Z-score or Index 100), and inspect Pearson correlation.'
        )}
        helpTitle={tr('Normalisation statistique', 'Statistical normalization')}
        helpContent={tr(
          "Le Z-score recentre chaque série autour de sa moyenne (écart en nombre d'écarts-types) pour comparer sans biais d'échelle des grandeurs hétérogènes (°C, ppm, W/m², ZJ).",
          'Z-score centers each series around its mean in standard deviation units, allowing unbiased visual comparison across heterogeneous physical units (°C, ppm, W/m², ZJ).'
        )}
        actions={
          <>
            {activeSeries.length >= 2 && (
              <button
                type="button"
                onClick={() => setShowScatter(!showScatter)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  showScatter
                    ? 'bg-[#EAF2EE] dark:bg-[#1C2D24] border-[#CEDCD3] dark:border-[#2E4639] text-[#365C4A] dark:text-[#8CAE96]'
                    : 'bg-[#FFFFFF] dark:bg-[#1D2522] border-[#E7EBE6] dark:border-[#2B3530] text-[#526059] dark:text-[#98A59E]'
                }`}
              >
                <ScatterIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Nuage de dispersion', 'Scatter plot')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={activeSeries.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] hover:bg-[#E7EBE6] dark:hover:bg-[#25302B] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-medium text-[#26352F] dark:text-[#EDF1EE] transition-colors cursor-pointer disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Exporter CSV', 'Export CSV')}</span>
            </button>
          </>
        }
      />

      <ComparisonChart seriesConfigs={seriesConfigs} onToggleSeries={toggleSeries} />

      {showScatter && activeSeries.length >= 2 && (
        <ScatterPlotChart
          seriesA={{
            metadata: activeSeries[0].metadata,
            data: activeSeries[0].data,
            color: activeSeries[0].color,
          }}
          seriesB={{
            metadata: activeSeries[1].metadata,
            data: activeSeries[1].data,
            color: activeSeries[1].color,
          }}
          periodCutoff="1950"
        />
      )}

      <ContextualBanner
        screenId="comparator"
        title={tr(
          'Comparateur multi-séries & analyse bivariée',
          'Multi-Series Comparator & Bivariate Analysis'
        )}
        summary={tr(
          "Superposez jusqu'à 14 variables physiques sur une même échelle temporelle pour tester visuellement et statistiquement leurs évolutions conjointes.",
          'Overlay up to 14 physical climate variables on a shared time axis to visually and statistically compare their joint evolution.'
        )}
        sourceOrg="NASA, NOAA, SILSO, NSIDC, ECMWF, Berkeley Earth"
        methodologyNote={tr(
          'Normalisation mathématique en Z-score (centré-réduit) ou Indice 100 sur la période commune.',
          'Mathematical normalization via Z-score (standardized) or Index 100 over the overlapping period.'
        )}
        keyTakeaway={tr(
          'Rappel fondamental : une forte corrélation statistique (Pearson r proche de 1) est une condition nécessaire mais jamais suffisante pour établir une causalité physique.',
          'Core principle: strong statistical correlation (Pearson r close to 1) is necessary but never sufficient by itself to prove physical causation.'
        )}
        howItWorks={tr(
          'Cochez les séries à superposer, choisissez un mode de normalisation (Z-score ou Indice 100) et une fenêtre temporelle, puis observez le nuage de dispersion et le coefficient r.',
          'Select series to overlay, pick a normalization mode (Z-score or Index 100) and time window, then examine the scatter plot and Pearson r coefficient.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Comment comparer des grandeurs hétérogènes et interpréter les divergences',
          'How to Compare Heterogeneous Quantities & Interpret Divergences'
        )}
        subtitle={tr(
          'Z-score, Indice 100 et lecture historique (1880–1960 vs post-1960)',
          'Z-score, Index 100, and historical reading (1880–1960 vs. post-1960)'
        )}
        icon={<Layers className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            {tr(
              'L’irradiance solaire s’exprime en ',
              'Solar irradiance is expressed in '
            )}
            <code className="font-mono">W/m²</code>
            {tr(', le CO₂ en ', ', CO₂ in ')}
            <code className="font-mono">ppm</code>
            {tr(', la température en ', ', temperature in ')}
            <code className="font-mono">°C</code>
            {tr(' et la chaleur océanique en ', ', and ocean heat content in ')}
            <code className="font-mono">ZJ</code>.{' '}
            {tr(
              'Le mode Z-score ou Indice 100 permet de les projeter sur un axe commun sans biais d’échelle.',
              'Z-score or Index 100 mode projects them onto a shared vertical axis without scale bias.'
            )}
          </p>
          <ul className="list-disc list-inside space-y-1.5">
            <li>
              <strong className="text-[#26352F] dark:text-[#EDF1EE]">
                {tr('1880 à 1960 :', '1880 to 1960:')}
              </strong>{' '}
              {tr(
                'l’irradiance solaire (TSI) et la température globale présentent une hausse conjointe modérée.',
                'solar irradiance (TSI) and global temperature exhibit a moderate joint rise.'
              )}
            </li>
            <li>
              <strong className="text-[#26352F] dark:text-[#EDF1EE]">
                {tr('Depuis 1960–1980 :', 'Since 1960–1980:')}
              </strong>{' '}
              {tr(
                'l’activité solaire reste stable ou légèrement décroissante tandis que le CO₂, la température et l’OHC progressent continûment.',
                'solar activity stays flat or slightly declines while CO₂, temperature, and ocean heat content rise continuously.'
              )}
            </li>
            <li>
              <strong className="text-[#26352F] dark:text-[#EDF1EE]">
                {tr('Corrélation vs causalité :', 'Correlation vs. causation:')}
              </strong>{' '}
              {tr(
                'le passage à la causalité exige un mécanisme physique vérifié (transfert radiatif et bilan énergétique).',
                'establishing causation requires a verified physical mechanism (radiative transfer and energy budget conservation).'
              )}
            </li>
          </ul>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
