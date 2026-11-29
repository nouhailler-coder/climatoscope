import { NavTab } from '../components/common/Header';
import { MetricAccent } from '../components/ui/MetricCard';

export interface NavModuleItem {
  id: NavTab;
  label: string;
  subtitle: string;
  institutions: string;
  accent: MetricAccent;
}

export interface NavCategory {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: MetricAccent;
  items: NavModuleItem[];
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: 'temperatures',
    title: 'Températures et climat',
    shortTitle: 'Températures',
    description: 'Anomalies thermiques globales et répartition par bandes latitudinales.',
    accent: 'terracotta',
    items: [
      {
        id: 'temperature',
        label: 'Température globale',
        subtitle: 'Anomalies surface terre et océans, comparaison inter-instituts',
        institutions: 'NASA GISS · NOAA NCEI · Berkeley Earth',
        accent: 'terracotta',
      },
      {
        id: 'zonal',
        label: 'Températures zonales',
        subtitle: 'Réanalyses ERA5 par latitude et amplification arctique',
        institutions: 'Copernicus ERA5 · NASA GISS',
        accent: 'terracotta',
      },
    ],
  },
  {
    id: 'atmosphere',
    title: 'Atmosphère et gaz à effet de serre',
    shortTitle: 'Atmosphère & GES',
    description: 'Concentrations atmosphériques, indice AGGI et aérosols troposphériques.',
    accent: 'forest',
    items: [
      {
        id: 'co2',
        label: 'CO₂ et gaz à effet de serre',
        subtitle: 'Courbe de Keeling (CO₂), méthane CH₄, N₂O et indice AGGI',
        institutions: 'NOAA GML (Mauna Loa)',
        accent: 'forest',
      },
      {
        id: 'aerosols',
        label: 'Aérosols et qualité de l’air',
        subtitle: 'Épaisseur optique troposphérique, SO₂ et effet parasol',
        institutions: 'Copernicus CAMS · CEDS',
        accent: 'ocean',
      },
    ],
  },
  {
    id: 'energy',
    title: 'Soleil et énergie',
    shortTitle: 'Soleil & Énergie',
    description: 'Irradiance solaire totale, bilan radiatif spatial et rayonnement au sol.',
    accent: 'ochre',
    items: [
      {
        id: 'solar',
        label: 'Activité et cycles solaires',
        subtitle: 'Irradiance solaire totale (TSI) et nombre de taches solaires',
        institutions: 'LASP LISIRD · WDC-SILSO',
        accent: 'ochre',
      },
      {
        id: 'ceres',
        label: 'Bilan énergétique CERES',
        subtitle: 'Déséquilibre radiatif au sommet de l’atmosphère, OLR et albédo',
        institutions: 'NASA Langley CERES EBAF',
        accent: 'ochre',
      },
      {
        id: 'power',
        label: 'Rayonnement au sol (NASA POWER)',
        subtitle: 'Climatologie locale et insolation par coordonnées géographiques',
        institutions: 'NASA Langley POWER',
        accent: 'sage',
      },
    ],
  },
  {
    id: 'oceans',
    title: 'Océans et cryosphère',
    shortTitle: 'Océans & Glaces',
    description: 'Chaleur stockée dans les océans et extension des banquises polaires.',
    accent: 'ocean',
    items: [
      {
        id: 'ocean',
        label: 'Contenu thermique océanique',
        subtitle: 'Chaleur accumulée entre 0–2 000 m et 0–700 m en Zettajoules',
        institutions: 'Réseau Argo · NOAA NCEI',
        accent: 'ocean',
      },
      {
        id: 'ice',
        label: 'Banquise polaire',
        subtitle: 'Étendue minimale et maximale en Arctique et Antarctique',
        institutions: 'NSIDC Sea Ice Index',
        accent: 'glacier',
      },
    ],
  },
  {
    id: 'phenomena',
    title: 'Phénomènes naturels',
    shortTitle: 'Volcanisme',
    description: 'Forçages radiatifs impulsionnels liés aux éruptions volcaniques majeures.',
    accent: 'terracotta',
    items: [
      {
        id: 'volcano',
        label: 'Éruptions volcaniques (SAOD)',
        subtitle: 'Aérosols stratosphériques, échelle VEI et refroidissements transitoires',
        institutions: 'NASA GISS · Smithsonian GVP',
        accent: 'terracotta',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Outils d’analyse et documentation',
    shortTitle: 'Outils & Sources',
    description: 'Comparaisons statistiques multi-séries, provenance et guide de lecture.',
    accent: 'sage',
    items: [
      {
        id: 'comparator',
        label: 'Comparateur multi-séries',
        subtitle: 'Normalisation, corrélation de Pearson r, R² et nuage de points',
        institutions: 'Moteur d’analyse ClimatOSCOPE',
        accent: 'sage',
      },
      {
        id: 'sources',
        label: 'Catalogue des sources',
        subtitle: 'Traçabilité des jeux de données, fréquences et cache local',
        institutions: 'Registre Open Data',
        accent: 'neutral',
      },
      {
        id: 'guide',
        label: 'Comprendre les graphiques',
        subtitle: 'Anomalies, moyennes mobiles, forçage radiatif et épistémologie',
        institutions: 'Repères méthodologiques',
        accent: 'neutral',
      },
    ],
  },
];
