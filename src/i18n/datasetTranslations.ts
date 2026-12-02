import { DatasetMetadata } from '../types/dataset';
import { Language } from '../context/LanguageContext';

interface MetadataTranslation {
  name: string;
  shortName: string;
  unit?: string;
  baselinePeriod?: string;
  description?: string;
  calculationMethod?: string;
}

const DATASET_EN_TRANSLATIONS: Record<string, MetadataTranslation> = {
  'temp-nasa-gistemp': {
    name: 'Global Temperature Anomaly — NASA GISTEMP v4 (Annual Mean)',
    shortName: 'GISTEMP v4 (NASA)',
    unit: 'Degrees Celsius (anomaly relative to 1951–1980)',
    baselinePeriod: '1951–1980',
    description:
      'GISS Surface Temperature Analysis combining GHCN v4 land stations and ERSST v5 sea surface temperatures on a 250 km grid.',
    calculationMethod:
      'GISS Surface Temperature Analysis (GISTEMP v4) combining GHCN v4 land weather stations and ERSST v5 ocean temperatures.',
  },
  'temp-nasa-gistemp-monthly': {
    name: 'Monthly Global Temperature Anomaly — NASA GISTEMP v4',
    shortName: 'Monthly GISTEMP (NASA)',
    unit: 'Degrees Celsius (anomaly relative to 1951–1980)',
    baselinePeriod: '1951–1980',
    description:
      'Direct monthly extraction from the official NASA GISS GLB.Ts+dSST.csv table (1880–present relative to 1951–1980).',
    calculationMethod:
      'Direct monthly extraction from the official NASA GISS GLB.Ts+dSST.csv dataset.',
  },
  'temp-noaa-globaltemp': {
    name: 'Global Temperature Anomaly — NOAA GlobalTemp v5',
    shortName: 'NOAA GlobalTemp',
    unit: 'Degrees Celsius (anomaly relative to 1901–2000)',
    baselinePeriod: '1901–2000 (20th-century mean)',
    description:
      'Independent spatial gridded reconstruction by NOAA NCEI combining GHCNm v4 land and ERSST v5 ocean records.',
    calculationMethod:
      'Independent 5°×5° gridded reconstruction NOAAGlobalTemp v5 combining GHCNm v4 and ERSST v5 via NOAA NCEI API.',
  },
  'temp-berkeley-earth': {
    name: 'Global Temperature Anomaly — Berkeley Earth',
    shortName: 'Berkeley Earth',
    unit: 'Degrees Celsius (anomaly relative to 1951–1980)',
    baselinePeriod: '1951–1980',
    description:
      'Independent statistical kriging reconstruction across over 40,000 land stations combined with HadSST4 ocean records.',
    calculationMethod:
      'Independent spatial kriging methodology by Berkeley Earth across 40,000+ land stations and HadSST4.',
  },
  'co2-noaa-mauna-loa': {
    name: 'Atmospheric CO₂ — Mauna Loa Observatory',
    shortName: 'Mauna Loa CO₂',
    unit: 'Parts per million (dry-air mole fraction)',
    baselinePeriod: 'Pre-industrial ~280 ppm',
    description:
      'Keeling Curve: continuous direct infrared spectroscopy measurements at 3,397 m elevation in Hawaii (NOAA GML).',
    calculationMethod:
      'Direct non-dispersive infrared (NDIR) spectroscopy measurements at Mauna Loa Observatory (NOAA GML).',
  },
  'ghg-ch4-noaa': {
    name: 'Global Atmospheric Methane (CH₄) — NOAA GML',
    shortName: 'Methane (CH₄)',
    unit: 'Parts per billion (ppb in dry air)',
    baselinePeriod: 'Pre-industrial ~722 ppb (Law Dome ice)',
    description:
      'Global marine boundary layer methane concentration measured by the NOAA Global Monitoring Laboratory flask network.',
    calculationMethod:
      'Global surface flask sampling network (NOAA/GML) analyzed by gas chromatography and mass spectrometry.',
  },
  'ghg-ch4-annual-noaa': {
    name: 'Global Atmospheric Methane (CH₄ — Annual Mean)',
    shortName: 'Annual Methane (CH₄)',
    unit: 'Parts per billion (ppb in dry air)',
    baselinePeriod: 'Pre-industrial ~722 ppb',
    description: 'Annual arithmetic global mean derived from monthly NOAA GML surface observations.',
    calculationMethod:
      'Annual arithmetic mean computed from monthly global surface concentrations (NOAA GML).',
  },
  'ghg-n2o-noaa': {
    name: 'Global Atmospheric Nitrous Oxide (N₂O) — NOAA GML',
    shortName: 'Nitrous Oxide (N₂O)',
    unit: 'Parts per billion (ppb in dry air)',
    baselinePeriod: 'Pre-industrial ~270 ppb (EPICA ice)',
    description:
      'Global atmospheric nitrous oxide concentrations from the NOAA Halocarbons and other Atmospheric Trace Species (HATS) network.',
    calculationMethod:
      'Global sampling network NOAA Halocarbons and other Atmospheric Trace Species (HATS).',
  },
  'ghg-n2o-annual-noaa': {
    name: 'Global Nitrous Oxide (N₂O — Annual Mean)',
    shortName: 'Annual N₂O',
    unit: 'Parts per billion (ppb in dry air)',
    baselinePeriod: 'Pre-industrial ~270 ppb',
    description: 'Annual arithmetic global mean derived from monthly NOAA HATS observations.',
    calculationMethod:
      'Annual global arithmetic mean computed from monthly NOAA HATS surface observations.',
  },
  'ghg-aggi-noaa': {
    name: 'Annual Greenhouse Gas Index (AGGI) — NOAA GML',
    shortName: 'AGGI Index (NOAA)',
    unit: 'Dimensionless index (1990 = 1.000)',
    baselinePeriod: 'Year 1990 = 1.000 (Forcing = 2.163 W/m²)',
    description:
      'Measures cumulative direct radiative forcing of long-lived greenhouse gases (CO₂, CH₄, N₂O, CFCs) relative to 1990.',
    calculationMethod:
      'NOAA Annual Greenhouse Gas Index: AGGI = [ΔF(t) - ΔF(1750)] / [ΔF(1990) - ΔF(1750)], normalized to 1990 = 1.000.',
  },
  'solar-tsi-lisird': {
    name: 'Total Solar Irradiance (TSI) — NASA/LASP LISIRD',
    shortName: 'TSI (LISIRD)',
    unit: 'Watts per square meter',
    baselinePeriod: 'Solar baseline ~1,361 W/m²',
    description:
      'Total solar radiative energy received per unit area at 1 AU above the atmosphere, calibrated to SORCE/TIM and TSIS-1.',
    calculationMethod:
      'Total Solar Irradiance composite calibrated to SORCE/TIM and TSIS-1 absolute space radiometers (LASP).',
  },
  'solar-sunspots-silso': {
    name: 'International Sunspot Number (SSN) — WDC-SILSO',
    shortName: 'Sunspots (SILSO)',
    unit: 'Dimensionless index (weighted group & spot count)',
    baselinePeriod: '11-year Schwabe solar cycles',
    description:
      'Longest continuous instrumental record of solar magnetic activity compiled by the Royal Observatory of Belgium.',
    calculationMethod:
      'International Sunspot Number (SSN v2.0) compiled by WDC-SILSO at the Royal Observatory of Belgium.',
  },
  'ocean-ohc-argo-2000m': {
    name: 'Ocean Heat Content (0–2,000 m) — NOAA NCEI / Argo',
    shortName: 'Ocean OHC (0–2000m)',
    unit: 'Zettajoules (1 ZJ = 10²¹ Joules)',
    baselinePeriod: '1981–2010 (Mean = 0 ZJ)',
    description:
      'Volumetric heat energy accumulated in the upper 2,000 meters of the global ocean, measured by ~4,000 Argo floats.',
    calculationMethod:
      'Volumetric ocean enthalpy integration (0–2,000 m) from global Argo autonomous profiling float observations.',
  },
  'ocean-ohc-argo-700m': {
    name: 'Upper Ocean Heat Content (0–700 m) — NOAA NCEI',
    shortName: 'Ocean OHC (0–700m)',
    unit: 'Zettajoules (10²¹ Joules)',
    baselinePeriod: '1981–2010',
    description:
      'Historical upper-ocean heat anomaly reconstruction (0–700 m) combining bathythermographs and Argo profiles.',
    calculationMethod:
      'Historical upper-ocean heat content reconstruction (0–700 m) by NOAA NCEI.',
  },
  'energy-ceres-net-toa': {
    name: 'Net Top-of-Atmosphere Energy Imbalance (EEI) — NASA CERES',
    shortName: 'CERES Net Balance (EEI)',
    unit: 'Watts per square meter',
    baselinePeriod: 'Direct radiative balance (0 W/m² = equilibrium)',
    description:
      'Difference between absorbed solar radiation and outgoing thermal infrared radiation measured at the top of the atmosphere.',
    calculationMethod:
      'Net TOA energy imbalance (EEI = ASR - OLR) measured by CERES EBAF Ed4.2 satellite radiometers.',
  },
  'energy-ceres-olr-toa': {
    name: 'Outgoing Longwave Infrared Radiation (OLR) — NASA CERES',
    shortName: 'CERES OLR (Infrared)',
    unit: 'Watts per square meter',
    description: 'Thermal infrared radiation emitted back to space by Earth and its atmosphere.',
    calculationMethod: 'Outgoing Longwave Radiation (OLR) measured at top of atmosphere by NASA CERES.',
  },
  'energy-ceres-albedo-toa': {
    name: 'Reflected Solar Radiation (SW_out) — NASA CERES',
    shortName: 'CERES Reflected Solar',
    unit: 'Watts per square meter',
    description: 'Shortwave solar radiation reflected back to space by clouds, aerosols, snow, and ice.',
    calculationMethod: 'Reflected shortwave flux (SW_out) measured at top of atmosphere by NASA CERES.',
  },
  'volcano-saod-giss': {
    name: 'Stratospheric Aerosol Optical Depth (SAOD) — NASA GISS',
    shortName: 'Volcanic Aerosols (SAOD)',
    unit: 'Dimensionless optical extinction index (550 nm)',
    baselinePeriod: 'Non-eruptive background (~0.003–0.007)',
    description:
      'Measures attenuation of incoming solar radiation by sulfate aerosols injected into the stratosphere during major eruptions.',
    calculationMethod:
      'Stratospheric aerosol optical depth (550 nm) compiled from lidars, photometers, and SAGE/CALIOP satellites.',
  },
  'seaice-arctic-september-nsidc': {
    name: 'Arctic Sea Ice — September Minimum (NSIDC / NASA)',
    shortName: 'Arctic Sea Ice (September)',
    unit: 'Million km²',
    baselinePeriod: '1981–2010 (Mean = 6.41 M km²)',
    description:
      'Annual summer minimum Arctic sea ice extent (at least 15% ice concentration) observed by satellite passive microwave.',
    calculationMethod:
      'September Arctic sea ice minimum extent via passive microwave satellite remote sensing (NSIDC Sea Ice Index v3).',
  },
  'seaice-antarctic-february-nsidc': {
    name: 'Antarctic Sea Ice — February Minimum (NSIDC / NASA)',
    shortName: 'Antarctic Sea Ice (February)',
    unit: 'Million km²',
    baselinePeriod: '1981–2010 (Mean = 2.87 M km²)',
    description:
      'Annual austral summer minimum Antarctic sea ice extent observed by satellite passive microwave sensors.',
    calculationMethod:
      'February Antarctic sea ice minimum extent measured by satellite passive microwave radiometers (NSIDC).',
  },
  'seaice-arctic-march-nsidc': {
    name: 'Arctic Sea Ice — March Maximum (NSIDC / NASA)',
    shortName: 'Arctic Sea Ice (March / Winter)',
    unit: 'Million km²',
    baselinePeriod: '1981–2010 (Mean = 15.43 M km²)',
    description:
      'Annual winter maximum extent of Arctic sea ice across the polar basin and peripheral seas.',
    calculationMethod: 'March Arctic sea ice winter maximum extent (NSIDC Sea Ice Index).',
  },
  'seaice-seasonal-cycle-nsidc': {
    name: 'Monthly Sea Ice Seasonal Cycle (NSIDC / NASA)',
    shortName: 'Sea Ice Seasonal Cycle',
    unit: 'Million km²',
    baselinePeriod: '1981–2010 vs 2011–2025',
    description: 'Climatological monthly Arctic and Antarctic sea ice cycle compared against recent extremes.',
    calculationMethod: 'Climatological seasonal cycle (1981–2010) and recent extremes derived from NSIDC records.',
  },
  'zonal-temp-arctic-era5': {
    name: 'Arctic Temperature Anomaly (90°N–64°N) — ERA5 / GISS',
    shortName: 'Arctic (90°N–64°N)',
    unit: 'Degrees Celsius (°C)',
    baselinePeriod: '1951–1980 (Mean = 0.00 °C)',
    description: 'Surface air temperature anomaly over the high northern polar cap showing Arctic amplification.',
    calculationMethod: 'Surface temperature anomaly from Copernicus ERA5 / NASA GISS averaged over 90°N–64°N.',
  },
  'zonal-temp-northmid-era5': {
    name: 'Northern Mid-Latitudes Anomaly (64°N–24°N) — ERA5 / GISS',
    shortName: 'North Mid-Latitudes (64°N–24°N)',
    unit: 'Degrees Celsius (°C)',
    baselinePeriod: '1951–1980',
    description: 'Includes North America, Europe, China, and Japan across major continental landmasses.',
    calculationMethod: 'Area-weighted ERA5 / GISS surface temperature anomaly across 64°N–24°N.',
  },
  'zonal-temp-tropics-era5': {
    name: 'Tropical Zone Anomaly (24°N–24°S) — ERA5 / GISS',
    shortName: 'Tropics (24°N–24°S)',
    unit: 'Degrees Celsius (°C)',
    baselinePeriod: '1951–1980',
    description: 'Equatorial and tropical belt strongly modulated by tropical oceans and ENSO variability.',
    calculationMethod: 'Area-weighted ERA5 / GISS surface temperature anomaly across 24°N–24°S.',
  },
  'zonal-temp-southmid-era5': {
    name: 'Southern Mid-Latitudes Anomaly (24°S–64°S) — ERA5 / GISS',
    shortName: 'South Mid-Latitudes (24°S–64°S)',
    unit: 'Degrees Celsius (°C)',
    baselinePeriod: '1951–1980',
    description: 'Southern temperate belt covered by more than 80% ocean surface, warming more steadily.',
    calculationMethod: 'Area-weighted ERA5 / GISS surface temperature anomaly across 24°S–64°S.',
  },
  'zonal-temp-antarctic-era5': {
    name: 'Antarctic Anomaly (64°S–90°S) — ERA5 / GISS',
    shortName: 'Antarctic (64°S–90°S)',
    unit: 'Degrees Celsius (°C)',
    baselinePeriod: '1951–1980',
    description: 'High-altitude Antarctic plateau and surrounding Southern Ocean margin.',
    calculationMethod: 'Area-weighted ERA5 / GISS surface temperature anomaly across 64°S–90°S.',
  },
  'aerosols-cams-total-aod': {
    name: 'Tropospheric Aerosol Optical Depth (AOD 550 nm) — CAMS / AERONET',
    shortName: 'Tropospheric Aerosols (AOD)',
    unit: 'Dimensionless (Optical depth)',
    description: 'Measures atmospheric light attenuation by fine suspended particles (sulfates, dust, smoke, nitrates).',
    calculationMethod: 'Total Aerosol Optical Depth (550 nm) from the Copernicus CAMS atmospheric reanalysis.',
  },
  'aerosols-so2-emissions-ceds': {
    name: 'Global Sulfur Dioxide (SO₂) Emissions — CEDS / Copernicus',
    shortName: 'Global SO₂ Emissions',
    unit: 'Megatonnes SO₂ per year (Mt SO₂/yr)',
    description: 'Historical inventory of anthropogenic SO₂ emissions, primary precursor of cooling sulfate aerosols.',
    calculationMethod: 'Historical global anthropogenic SO₂ emissions inventory (CEDS / PNNL).',
  },
  'nasa-power-daily-solar': {
    name: 'Surface Solar Radiation — NASA POWER',
    shortName: 'NASA POWER Solar',
    unit: 'Kilowatt-hours per square meter per day',
    description: 'Daily all-sky downward surface solar insolation retrieved from the NASA Langley POWER API.',
    calculationMethod: 'All-sky downward surface shortwave irradiance (ALLSKY_SFC_SW_DWN in kWh/m²/day) from NASA POWER.',
  },
};

export function localizeDatasetMetadata(
  metadata: DatasetMetadata,
  language: Language
): DatasetMetadata {
  if (language === 'fr') return metadata;

  if (metadata.id.startsWith('nasa-power-radiation')) {
    return {
      ...metadata,
      name: metadata.name.replace('Rayonnement Solaire au Sol —', 'Surface Solar Radiation —'),
      unit: 'Kilowatt-hours per square meter per day',
      calculationMethod:
        'All-sky downward surface solar irradiance (ALLSKY_SFC_SW_DWN in kWh/m²/day) via NASA Langley POWER API.',
      description: 'Climatological monthly downward solar radiation received at ground level.',
    };
  }

  const en = DATASET_EN_TRANSLATIONS[metadata.id];
  if (!en) return metadata;

  return {
    ...metadata,
    name: en.name,
    shortName: en.shortName,
    unit: en.unit || metadata.unit,
    baselinePeriod: en.baselinePeriod || metadata.baselinePeriod,
    description: en.description || metadata.description,
    calculationMethod: en.calculationMethod || metadata.calculationMethod,
  };
}
