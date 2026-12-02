import { NavTab } from '../components/common/Header';
import { MetricAccent } from '../components/ui/MetricCard';
import { Language } from '../context/LanguageContext';

export interface NavModuleItem {
  id: NavTab;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  subtitle: string;
  subtitleEn: string;
  institutions: string;
  accent: MetricAccent;
}

export interface NavCategory {
  id: string;
  title: string;
  titleEn: string;
  shortTitle: string;
  shortTitleEn: string;
  description: string;
  descriptionEn: string;
  accent: MetricAccent;
  items: NavModuleItem[];
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: 'temperatures',
    title: 'Températures et climat',
    titleEn: 'Temperature & Climate',
    shortTitle: 'Températures',
    shortTitleEn: 'Temperatures',
    description: 'Anomalies thermiques globales et répartition par bandes latitudinales.',
    descriptionEn: 'Global thermal anomalies and distribution across latitudinal bands.',
    accent: 'terracotta',
    items: [
      {
        id: 'temperature',
        label: 'Température globale',
        labelEn: 'Global Temperature',
        shortLabel: 'Température',
        shortLabelEn: 'Temperature',
        subtitle: 'Anomalies surface terre et océans, comparaison inter-instituts',
        subtitleEn: 'Land and ocean surface anomalies, inter-institute comparison',
        institutions: 'NASA GISS · NOAA NCEI · Berkeley Earth',
        accent: 'terracotta',
      },
      {
        id: 'zonal',
        label: 'Températures zonales',
        labelEn: 'Zonal Temperatures',
        shortLabel: 'Zonales',
        shortLabelEn: 'Zonal',
        subtitle: 'Réanalyses ERA5 par latitude et amplification arctique',
        subtitleEn: 'ERA5 reanalyses by latitude and Arctic amplification',
        institutions: 'Copernicus ERA5 · NASA GISS',
        accent: 'terracotta',
      },
    ],
  },
  {
    id: 'atmosphere',
    title: 'Atmosphère et gaz à effet de serre',
    titleEn: 'Atmosphere & Greenhouse Gases',
    shortTitle: 'Atmosphère & GES',
    shortTitleEn: 'Atmosphere & GHG',
    description: 'Concentrations atmosphériques, indice AGGI et aérosols troposphériques.',
    descriptionEn: 'Atmospheric concentrations, AGGI radiative index, and tropospheric aerosols.',
    accent: 'forest',
    items: [
      {
        id: 'co2',
        label: 'CO₂ et gaz à effet de serre',
        labelEn: 'CO₂ & Greenhouse Gases',
        shortLabel: 'CO₂ & GES',
        shortLabelEn: 'CO₂ & GHG',
        subtitle: 'Courbe de Keeling (CO₂), méthane CH₄, N₂O et indice AGGI',
        subtitleEn: 'Keeling Curve (CO₂), methane CH₄, N₂O, and AGGI index',
        institutions: 'NOAA GML (Mauna Loa)',
        accent: 'forest',
      },
      {
        id: 'aerosols',
        label: 'Aérosols et qualité de l’air',
        labelEn: 'Aerosols & Air Quality',
        shortLabel: 'Aérosols',
        shortLabelEn: 'Aerosols',
        subtitle: 'Épaisseur optique troposphérique, SO₂ et effet parasol',
        subtitleEn: 'Tropospheric optical depth, SO₂ emissions, and dimming effect',
        institutions: 'Copernicus CAMS · CEDS',
        accent: 'ocean',
      },
    ],
  },
  {
    id: 'energy',
    title: 'Soleil et énergie',
    titleEn: 'Sun & Energy Budget',
    shortTitle: 'Soleil & Énergie',
    shortTitleEn: 'Sun & Energy',
    description: 'Irradiance solaire totale, bilan radiatif spatial et rayonnement au sol.',
    descriptionEn: 'Total solar irradiance, top-of-atmosphere radiation budget, and surface solar flux.',
    accent: 'ochre',
    items: [
      {
        id: 'solar',
        label: 'Activité et cycles solaires',
        labelEn: 'Solar Activity & Cycles',
        shortLabel: 'Soleil',
        shortLabelEn: 'Solar',
        subtitle: 'Irradiance solaire totale (TSI) et nombre de taches solaires',
        subtitleEn: 'Total Solar Irradiance (TSI) and sunspot counts',
        institutions: 'LASP LISIRD · WDC-SILSO',
        accent: 'ochre',
      },
      {
        id: 'ceres',
        label: 'Bilan énergétique CERES',
        labelEn: 'CERES Energy Budget',
        shortLabel: 'CERES',
        shortLabelEn: 'CERES',
        subtitle: 'Déséquilibre radiatif au sommet de l’atmosphère, OLR et albédo',
        subtitleEn: 'Top-of-atmosphere radiative imbalance, OLR, and albedo',
        institutions: 'NASA Langley CERES EBAF',
        accent: 'ochre',
      },
      {
        id: 'power',
        label: 'Rayonnement au sol (NASA POWER)',
        labelEn: 'Surface Solar (NASA POWER)',
        shortLabel: 'NASA POWER',
        shortLabelEn: 'NASA POWER',
        subtitle: 'Climatologie locale et insolation par coordonnées géographiques',
        subtitleEn: 'Local climatology and surface insolation by coordinates',
        institutions: 'NASA Langley POWER',
        accent: 'sage',
      },
    ],
  },
  {
    id: 'oceans',
    title: 'Océans et cryosphère',
    titleEn: 'Oceans & Cryosphere',
    shortTitle: 'Océans & Glaces',
    shortTitleEn: 'Oceans & Ice',
    description: 'Chaleur stockée dans les océans et extension des banquises polaires.',
    descriptionEn: 'Heat stored across global oceans and polar sea ice extent.',
    accent: 'ocean',
    items: [
      {
        id: 'ocean',
        label: 'Contenu thermique océanique',
        labelEn: 'Ocean Heat Content',
        shortLabel: 'Océans',
        shortLabelEn: 'Oceans',
        subtitle: 'Chaleur accumulée entre 0–2 000 m et 0–700 m en Zettajoules',
        subtitleEn: 'Accumulated ocean heat (0–2,000 m & 0–700 m) in Zettajoules',
        institutions: 'Réseau Argo · NOAA NCEI',
        accent: 'ocean',
      },
      {
        id: 'ice',
        label: 'Banquise polaire',
        labelEn: 'Polar Sea Ice',
        shortLabel: 'Banquise',
        shortLabelEn: 'Sea Ice',
        subtitle: 'Étendue minimale et maximale en Arctique et Antarctique',
        subtitleEn: 'Arctic and Antarctic minimum & maximum ice extent',
        institutions: 'NSIDC Sea Ice Index',
        accent: 'glacier',
      },
    ],
  },
  {
    id: 'phenomena',
    title: 'Phénomènes naturels',
    titleEn: 'Natural Phenomena',
    shortTitle: 'Volcanisme',
    shortTitleEn: 'Volcanism',
    description: 'Forçages radiatifs impulsionnels liés aux éruptions volcaniques majeures.',
    descriptionEn: 'Impulsive radiative forcings from major explosive volcanic eruptions.',
    accent: 'terracotta',
    items: [
      {
        id: 'volcano',
        label: 'Éruptions volcaniques (SAOD)',
        labelEn: 'Volcanic Eruptions (SAOD)',
        shortLabel: 'Volcans',
        shortLabelEn: 'Volcanoes',
        subtitle: 'Aérosols stratosphériques, échelle VEI et refroidissements transitoires',
        subtitleEn: 'Stratospheric aerosols, VEI scale, and transient cooling',
        institutions: 'NASA GISS · Smithsonian GVP',
        accent: 'terracotta',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Outils d’analyse et documentation',
    titleEn: 'Analysis Tools & Documentation',
    shortTitle: 'Outils & Sources',
    shortTitleEn: 'Tools & Sources',
    description: 'Comparaisons statistiques multi-séries, provenance et guide de lecture.',
    descriptionEn: 'Multi-series statistical comparisons, data provenance, and methodology guide.',
    accent: 'sage',
    items: [
      {
        id: 'comparator',
        label: 'Comparateur multi-séries',
        labelEn: 'Multi-Series Comparator',
        shortLabel: 'Comparateur',
        shortLabelEn: 'Comparator',
        subtitle: 'Normalisation, corrélation de Pearson r, R² et nuage de points',
        subtitleEn: 'Normalization, Pearson r correlation, R², and scatter plot',
        institutions: 'ClimatOSCOPE Engine',
        accent: 'sage',
      },
      {
        id: 'sources',
        label: 'Catalogue des sources',
        labelEn: 'Source Catalog',
        shortLabel: 'Sources',
        shortLabelEn: 'Sources',
        subtitle: 'Traçabilité des jeux de données, fréquences et cache local',
        subtitleEn: 'Dataset traceability, update cadence, and local cache',
        institutions: 'Open Data Registry',
        accent: 'neutral',
      },
      {
        id: 'encyclopedia',
        label: 'Encyclopédie du climat',
        labelEn: 'Climate Encyclopedia',
        shortLabel: 'Encyclopédie',
        shortLabelEn: 'Encyclopedia',
        subtitle: '21 dossiers physiques, bilan radiatif interactif, glossaire et quiz',
        subtitleEn: '21 physics chapters, interactive energy budget, glossary & quiz',
        institutions: 'IPCC AR6 · WMO · NASA · NOAA',
        accent: 'forest',
      },
      {
        id: 'guide',
        label: 'Comprendre les graphiques',
        labelEn: 'How to Read Charts',
        shortLabel: 'Guide',
        shortLabelEn: 'Guide',
        subtitle: 'Anomalies, moyennes mobiles, forçage radiatif et épistémologie',
        subtitleEn: 'Anomalies, moving averages, radiative forcing, and epistemology',
        institutions: 'Methodological Guide',
        accent: 'neutral',
      },
      {
        id: 'docs',
        label: 'Documentation de l’application',
        labelEn: 'Application Documentation',
        shortLabel: 'Docs',
        shortLabelEn: 'Docs',
        subtitle: 'Manuel complet, guide des modules, PWA hors-ligne, exports et FAQ',
        subtitleEn: 'Complete user manual, module guide, offline PWA, exports & FAQ',
        institutions: 'ClimatOSCOPE Manual',
        accent: 'forest',
      },
    ],
  },
];

export function getLocalizedNavCategories(language: Language) {
  return NAV_CATEGORIES.map((cat) => ({
    ...cat,
    title: language === 'en' ? cat.titleEn : cat.title,
    shortTitle: language === 'en' ? cat.shortTitleEn : cat.shortTitle,
    description: language === 'en' ? cat.descriptionEn : cat.description,
    items: cat.items.map((item) => ({
      ...item,
      label: language === 'en' ? item.labelEn : item.label,
      shortLabel: language === 'en' ? item.shortLabelEn : item.shortLabel,
      subtitle: language === 'en' ? item.subtitleEn : item.subtitle,
    })),
  }));
}
