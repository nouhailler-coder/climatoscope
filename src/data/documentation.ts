import { NavTab } from '../components/common/Header';
import { Language } from '../context/LanguageContext';

export interface DocSection {
  id: string;
  heading: string;
  headingEn: string;
  paragraphs: string[];
  paragraphsEn: string[];
  steps?: string[];
  stepsEn?: string[];
  actionLabel?: string;
  actionLabelEn?: string;
  actionTab?: NavTab;
  actionModal?: 'settings' | 'install' | 'legal';
}

export interface DocChapter {
  id: string;
  number: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  sections: DocSection[];
}

export interface DocModuleGuide {
  tabId: NavTab;
  category: string;
  categoryEn: string;
  title: string;
  titleEn: string;
  whatItShows: string;
  whatItShowsEn: string;
  howToInteract: string;
  howToInteractEn: string;
  unitsAndSources: string;
}

export interface DocFaqItem {
  id: string;
  question: string;
  questionEn: string;
  answer: string;
  answerEn: string;
  actionLabel?: string;
  actionLabelEn?: string;
  actionTab?: NavTab;
  actionModal?: 'settings' | 'install' | 'legal';
}

export const DOC_CHAPTERS: DocChapter[] = [
  {
    id: 'getting-started',
    number: '01',
    title: 'Démarrage rapide & Navigation',
    titleEn: 'Quick Start & Navigation',
    summary:
      'Comprendre l’organisation générale de ClimatOSCOPE, ses barres d’accès rapide et ses aides contextuelles intégrées.',
    summaryEn:
      'Understand the overall layout of ClimatOSCOPE, quick-access navigation bars, and built-in contextual help.',
    sections: [
      {
        id: 'interface-anatomy',
        heading: 'Architecture de l’interface',
        headingEn: 'Interface Architecture',
        paragraphs: [
          'ClimatOSCOPE est structuré autour d’un espace d’observation unique sans rechargement de page. L’en-tête supérieur rassemble les vues cardinales (Observatoire, Températures, CO₂ & GES, Comparateur, Encyclopédie), le menu Explorer filtrable par mot-clé et les réglages globaux (Installation, Langue FR/EN, Thème clair/sombre, Paramètres système).',
          'Juste sous l’en-tête, la barre d’icônes d’accès rapide permet d’atteindre en un clic chacun des 16 modules scientifiques et outils documentaires, sur ordinateur comme sur écran tactile.',
        ],
        paragraphsEn: [
          'ClimatOSCOPE is structured around a single-page observatory workspace without full reloads. The top header brings together primary views (Observatory, Temperatures, CO₂ & GHG, Comparator, Encyclopedia), a searchable Explore popover, and global controls (Install, EN/FR language, Light/Dark theme, System Settings).',
          'Directly beneath the header, the Quick-Access Tool Icon Bar reaches every one of the 16 scientific modules and documentation tools in a single tap on desktop or touchscreens.',
        ],
        steps: [
          'Tableau de bord Observatoire : synthétise les 4 marqueurs cardinaux (température, CO₂, chaleur océanique, banquise) et offre un accès thématique aux 6 catégories.',
          'Menu Hamburger (≡) : ouvre le tiroir latéral complet classé par domaine physique avec filtre texte instantané et statut réseau.',
          'Bouton Explorer : affiche un panneau structuré en deux colonnes avec vignettes visuelles et recherche par nom d’indicateur ou d’organisme (NASA, NOAA, NSIDC, Copernicus).',
        ],
        stepsEn: [
          'Observatory Dashboard: summarizes the 4 cardinal climate markers (temperature, CO₂, ocean heat, sea ice) and provides thematic access across 6 categories.',
          'Hamburger Menu (≡): opens the full categorized drawer with instant text filtering and network status.',
          'Explore Button: opens a two-column directory with visual thumbnails and live search by indicator or institution (NASA, NOAA, NSIDC, Copernicus).',
        ],
        actionLabel: 'Revenir à l’Observatoire',
        actionLabelEn: 'Return to Observatory',
        actionTab: 'dashboard',
      },
      {
        id: 'contextual-help',
        heading: 'Guides contextuels et infobulles (?)',
        headingEn: 'Contextual Guides & Tooltips (?)',
        paragraphs: [
          'Chaque module dispose en haut de page d’un panneau « Guide contextuel de l’écran » dépliable qui résume comment utiliser les contrôles, ce qui est mesuré, la source officielle et le repère d’interprétation. L’état ouvert ou replié de ce panneau est mémorisé localement pour chaque écran.',
          'Les icônes point d’interrogation (?) placées à côté des titres, des cartes d’indicateurs et des boutons de réglages affichent au survol ou au clic une définition physique concise sans quitter votre graphique.',
        ],
        paragraphsEn: [
          'Every screen includes a collapsible "Screen Contextual Guide" banner explaining how to interact with controls, what is measured, the official source, and an interpretation key. Your open/collapsed preference is remembered per screen.',
          'Question-mark (?) icons beside page titles, metric cards, and tool controls reveal concise physical definitions on hover or click without leaving your chart.',
        ],
      },
    ],
  },
  {
    id: 'modules',
    number: '02',
    title: 'Annuaire complet des modules',
    titleEn: 'Complete Module Directory',
    summary:
      'Présentation détaillée et accès direct aux 16 modules d’observation, d’analyse statistique et de référence scientifique.',
    summaryEn:
      'Detailed overview and direct launch links for all 16 observation, statistical analysis, and reference modules.',
    sections: [
      {
        id: 'module-catalog-overview',
        heading: 'Comment choisir un module',
        headingEn: 'Choosing the Right Module',
        paragraphs: [
          'Les modules sont répartis en 6 familles : Températures et climat, Atmosphère et gaz à effet de serre, Soleil et énergie, Océans et cryosphère, Phénomènes naturels, et Outils d’analyse & documentation. Consultez le répertoire interactif ci-dessous pour ouvrir directement n’importe quel écran.',
        ],
        paragraphsEn: [
          'Modules are organized into 6 families: Temperature & Climate, Atmosphere & Greenhouse Gases, Sun & Energy Budget, Oceans & Cryosphere, Natural Phenomena, and Analysis Tools & Documentation. Use the interactive directory below to launch any view directly.',
        ],
      },
    ],
  },
  {
    id: 'analytics-exports',
    number: '03',
    title: 'Graphiques, Comparateur & Exports',
    titleEn: 'Charts, Comparator & Exports',
    summary:
      'Maîtriser les courbes temporelles, la normalisation Z-score, le calcul de corrélation de Pearson et l’export CSV/JSON.',
    summaryEn:
      'Master time-series charts, Z-score normalization, Pearson correlation calculations, and CSV/JSON exports.',
    sections: [
      {
        id: 'reading-charts',
        heading: 'Interagir avec les visualisations',
        headingEn: 'Interacting with Visualizations',
        paragraphs: [
          'Tous les graphiques affichent l’unité physique explicite, la période de référence (par exemple anomalie par rapport à 1951–1980 ou 1850–1900) et des infobulles précises au passage du pointeur ou au toucher.',
          'La plupart des écrans proposent des boutons pour afficher ou masquer les moyennes mobiles pluriannuelles (5 ans ou 11 ans) afin de distinguer la variabilité interannuelle (ENSO, cycles solaires) de la tendance de fond.',
        ],
        paragraphsEn: [
          'Every chart explicitly labels its physical unit, baseline reference period (such as anomalies relative to 1951–1980 or 1850–1900), and precision hover/touch tooltips.',
          'Most screens offer toggles to overlay multi-year moving averages (5-year or 11-year) so you can separate short-term interannual variability (ENSO, solar cycles) from long-term secular trends.',
        ],
        actionLabel: 'Lire le guide méthodologique',
        actionLabelEn: 'Open Methodology Guide',
        actionTab: 'guide',
      },
      {
        id: 'comparator-usage',
        heading: 'Comparateur multi-séries & statistiques',
        headingEn: 'Multi-Series Comparator & Statistics',
        paragraphs: [
          'Le Comparateur permet de superposer jusqu’à 14 variables climatiques sur une période temporelle commune. Comme les unités diffèrent (°C, ppm, W/m², ZJ, millions de km²), utilisez le mode Z-score pour centrer-réduire chaque série en nombre d’écarts-types, ou le mode Indice 100 pour comparer des évolutions relatives.',
          'Lorsque deux séries ou plus sont sélectionnées, le moteur calcule le coefficient de corrélation linéaire de Pearson r et le coefficient de détermination R², et permet d’afficher un nuage de dispersion (scatter plot). Rappel important : une forte corrélation statistique sur des séries temporelles tendancielles ne suffit jamais à elle seule à prouver une causalité physique.',
        ],
        paragraphsEn: [
          'The Comparator overlays up to 14 climate variables across a shared time window. Because physical units differ (°C, ppm, W/m², ZJ, million km²), switch to Z-score mode to standardize each series in standard deviations, or Index 100 mode to compare relative trajectories.',
          'When two or more series are active, the engine computes Pearson’s linear correlation coefficient r and determination coefficient R², alongside an optional scatter plot. Always verify physical causality via thermodynamics rather than correlation alone.',
        ],
        actionLabel: 'Ouvrir le Comparateur',
        actionLabelEn: 'Open Comparator',
        actionTab: 'comparator',
      },
      {
        id: 'data-exports',
        heading: 'Exportation CSV / JSON & Requête locale NASA POWER',
        headingEn: 'CSV / JSON Exports & NASA POWER Queries',
        paragraphs: [
          'Chaque module doté des boutons CSV et JSON génère instantanément un fichier local incluant les en-têtes de métadonnées (identifiant, source institutionnelle, unité, date d’observation). Le Comparateur exporte également les séries alignées et normalisées.',
          'Dans le module Rayonnement au sol (NASA POWER), saisissez n’importe quelle latitude/longitude (ou sélectionnez une ville repère) pour interroger l’insolation solaire quotidienne et annuelle au sol en kWh/m²/jour.',
        ],
        paragraphsEn: [
          'Modules featuring CSV and JSON buttons generate an instant local download complete with metadata headers (dataset ID, issuing institution, physical unit, observation span). The Comparator also exports aligned and normalized series.',
          'In the Surface Solar (NASA POWER) module, enter any latitude/longitude (or pick a reference city) to inspect local daily and annual downward surface solar irradiance in kWh/m²/day.',
        ],
        actionLabel: 'Tester NASA POWER',
        actionLabelEn: 'Open NASA POWER',
        actionTab: 'power',
      },
    ],
  },
  {
    id: 'offline-pwa',
    number: '04',
    title: 'Installation PWA, Hors-ligne & Mises à jour',
    titleEn: 'PWA Install, Offline Cache & Updates',
    summary:
      'Installer ClimatOSCOPE comme application autonome, consulter les données sans Internet et gérer les mises à jour automatiques.',
    summaryEn:
      'Install ClimatOSCOPE as a standalone app, browse datasets offline, and manage automatic background updates.',
    sections: [
      {
        id: 'pwa-install',
        heading: 'Installer l’application sur mobile et ordinateur',
        headingEn: 'Installing on Mobile & Desktop',
        paragraphs: [
          'ClimatOSCOPE est une Progressive Web App (PWA) complète dotée d’un manifeste et d’un Service Worker Workbox. Une fois installée, elle se lance depuis votre écran d’accueil ou votre dock dans une fenêtre dédiée sans barre d’adresse.',
        ],
        paragraphsEn: [
          'ClimatOSCOPE is a full Progressive Web App (PWA) backed by a Web App Manifest and Workbox Service Worker. Once installed, it launches from your home screen or desktop dock in a standalone window.',
        ],
        steps: [
          'Sur ordinateur (Chrome, Edge, Arc) : cliquez sur le bouton « Installer » dans la barre supérieure ou sur l’icône d’installation dans la barre d’adresse.',
          'Sur iPhone / iPad (Safari iOS) : touchez l’icône Partager puis sélectionnez « Sur l’écran d’accueil ».',
          'Sur Android (Chrome, Firefox, Brave) : ouvrez le menu du navigateur (⋮) puis sélectionnez « Installer l’application ».',
        ],
        stepsEn: [
          'On Desktop (Chrome, Edge, Arc): click the "Install" button in the top header or the browser address-bar install icon.',
          'On iPhone / iPad (iOS Safari): tap the Share icon and choose "Add to Home Screen".',
          'On Android (Chrome, Firefox, Brave): open the browser menu (⋮) and tap "Install app".',
        ],
        actionLabel: 'Ouvrir l’assistant d’installation',
        actionLabelEn: 'Open Installation Guide',
        actionModal: 'install',
      },
      {
        id: 'offline-and-updates',
        heading: 'Cache local IndexedDB & Mises à jour automatiques',
        headingEn: 'Local IndexedDB Cache & Automatic Updates',
        paragraphs: [
          'Chaque série consultée est automatiquement sauvegardée dans la base locale IndexedDB de votre navigateur. Si votre connexion Internet est interrompue, l’indicateur réseau bascule sur « Hors ligne » et vous pouvez continuer à explorer tous les graphiques et l’Encyclopédie sans coupure.',
          'Le service de mise à jour vérifie automatiquement en arrière-plan la disponibilité de nouvelles versions toutes les 30 minutes, lors du retour sur l’onglet et à la reconnexion réseau. Depuis les Paramètres système, vous pouvez consulter la date de sortie, la dernière vérification, lancer une vérification manuelle ou forcer la purge des caches.',
        ],
        paragraphsEn: [
          'Every fetched dataset is automatically cached in your browser’s IndexedDB storage. If your internet connection drops, the network badge switches to "Offline" and you can continue exploring charts and the Encyclopedia seamlessly.',
          'The update service automatically checks for new versions in the background every 30 minutes, when returning to the tab, and upon reconnecting. In System Settings, you can inspect the release date, last check timestamp, run a manual check, or force a full cache refresh.',
        ],
        actionLabel: 'Ouvrir les Paramètres système',
        actionLabelEn: 'Open System Settings',
        actionModal: 'settings',
      },
    ],
  },
  {
    id: 'provenance-quality',
    number: '05',
    title: 'Sources, Qualité & Traçabilité',
    titleEn: 'Sources, Quality & Provenance',
    summary:
      'Comprendre les étiquettes de provenance (live_feed, embedded_historical), les audits qualité et les organismes sources.',
    summaryEn:
      'Understand provenance labels (live_feed, embedded_historical), automated quality audits, and issuing institutions.',
    sections: [
      {
        id: 'provenance-badges',
        heading: 'Provenance des données et audits automatisés',
        headingEn: 'Data Provenance & Automated Audits',
        paragraphs: [
          'ClimatOSCOPE n’invente ni n’altère aucune mesure. Chaque jeu de données indique clairement son statut de récupération via le badge d’état : flux réseau en direct (live_feed), archive embarquée vérifiée hors ligne (embedded_historical) ou donnée issue du cache local.',
          'Un contrôle d’intégrité vérifie automatiquement à chaque chargement la monotonicité des dates, la couverture temporelle et l’absence de valeurs aberrantes ou manquantes. Cliquez sur le badge Qualité ou visitez le Catalogue des sources pour inspecter et vider le cache IndexedDB.',
        ],
        paragraphsEn: [
          'ClimatOSCOPE never fabricates or alters raw measurements. Every dataset explicitly displays its retrieval mode via the status badge: live network feed (live_feed), verified offline embedded archive (embedded_historical), or local cache.',
          'An automated integrity check audits timestamp monotonicity, coverage span, and missing-value ratios on every load. Click the Quality badge or open the Source Catalog to inspect every feed and clear IndexedDB caches.',
        ],
        actionLabel: 'Ouvrir le Catalogue des sources',
        actionLabelEn: 'Open Source Catalog',
        actionTab: 'sources',
      },
    ],
  },
  {
    id: 'accessibility-customization',
    number: '06',
    title: 'Langue, Thèmes & Accessibilité',
    titleEn: 'Language, Themes & Accessibility',
    summary:
      'Changer de langue (FR/EN), basculer entre thème clair et thème sombre et naviguer efficacement au clavier.',
    summaryEn:
      'Switch between English and French, toggle Light/Dark themes, and navigate efficiently with keyboard shortcuts.',
    sections: [
      {
        id: 'language-theme',
        heading: 'Interface bilingue et double thème',
        headingEn: 'Bilingual Interface & Dual Themes',
        paragraphs: [
          'Utilisez le sélecteur FR / EN dans l’en-tête (ou dans le tiroir latéral et les Paramètres) pour traduire instantanément l’intégralité de l’interface, des graphiques, des infobulles, de l’Encyclopédie et de cette documentation.',
          'Le thème « Clair Scientifique » privilégie la lecture diurne sans fatigue visuelle, tandis que le thème « Sombre Observatoire » adapte toutes les palettes de courbes et contrastes pour le travail en faible luminosité.',
        ],
        paragraphsEn: [
          'Use the FR / EN switcher in the top header (or inside the drawer and Settings) to translate the entire interface, charts, tooltips, Encyclopedia, and documentation immediately.',
          'The "Light Scientific" theme optimizes daytime editorial readability, while the "Dark Observatory" theme adapts all curve palettes and surface contrasts for low-light viewing.',
        ],
        steps: [
          'Touche Échap (Esc) : ferme immédiatement le menu Explorer, le tiroir latéral, les Paramètres ou la fenêtre d’installation.',
          'Navigation Tabulation (Tab / Maj+Tab) : parcourt tous les contrôles interactifs avec anneau de focus haute visibilité.',
          'Mouvement réduit (prefers-reduced-motion) : les transitions de page respectent automatiquement les préférences d’accessibilité de votre système.',
        ],
        stepsEn: [
          'Escape key (Esc): immediately closes the Explore popover, side drawer, System Settings, or Install modal.',
          'Tab navigation (Tab / Shift+Tab): traverses all interactive buttons and tabs with clear focus-visible outlines.',
          'Reduced motion (prefers-reduced-motion): page transitions automatically honor your OS motion accessibility preferences.',
        ],
      },
    ],
  },
  {
    id: 'privacy-troubleshooting',
    number: '07',
    title: 'Confidentialité, Mentions & Dépannage',
    titleEn: 'Privacy, Legal & Troubleshooting',
    summary:
      'Respect de la vie privée (zéro tracker), responsabilité des données et solutions rapides en cas d’anomalie.',
    summaryEn:
      'Zero-tracking privacy guarantees, data liability disclaimer, and quick troubleshooting steps.',
    sections: [
      {
        id: 'privacy-legal',
        heading: 'Confidentialité et responsabilité',
        headingEn: 'Privacy & Liability Disclaimer',
        paragraphs: [
          'ClimatOSCOPE s’exécute intégralement dans votre navigateur : aucun compte utilisateur requis, aucun cookie publicitaire et aucune télémétrie envoyée vers des serveurs tiers.',
          'Conformément aux mentions légales présentées à l’accueil, l’auteur et éditeur de ClimatOSCOPE fournit ce visualisateur à des fins éducatives et scientifiques et n’est en aucun cas responsable de l’exactitude ou de l’usage des données tierces affichées.',
        ],
        paragraphsEn: [
          'ClimatOSCOPE runs 100% client-side in your browser: no user account required, no advertising cookies, and no tracking telemetry.',
          'As stated in the legal onboarding notices, the author and publisher of ClimatOSCOPE provides this viewer for educational and scientific exploration and assumes no liability for third-party datasets or decisions derived from them.',
        ],
        actionLabel: 'Consulter les mentions légales',
        actionLabelEn: 'View Legal Notices',
        actionModal: 'legal',
      },
    ],
  },
];

export const DOC_MODULE_GUIDES: DocModuleGuide[] = [
  {
    tabId: 'dashboard',
    category: 'Accueil',
    categoryEn: 'Home',
    title: 'Observatoire (Tableau de bord)',
    titleEn: 'Observatory (Dashboard)',
    whatItShows:
      'Vue d’ensemble des 4 indicateurs majeurs (température globale, CO₂, chaleur océanique, banquise arctique) avec courbe interactive principale.',
    whatItShowsEn:
      'Overview of the 4 essential markers (global temperature, CO₂, ocean heat, Arctic sea ice) with an interactive flagship chart.',
    howToInteract:
      'Cliquez sur une carte KPI pour ouvrir son module complet, basculez d’onglet au-dessus du graphique ou explorez les 6 catégories en bas de page.',
    howToInteractEn:
      'Click any KPI card to open its dedicated module, toggle tabs above the flagship chart, or browse the 6 categories below.',
    unitsAndSources: '°C · ppm · ZJ · M km² — NASA GISS, NOAA, Argo, NSIDC',
  },
  {
    tabId: 'temperature',
    category: 'Températures et climat',
    categoryEn: 'Temperature & Climate',
    title: 'Température globale',
    titleEn: 'Global Temperature',
    whatItShows:
      'Anomalies de température moyenne terre + océans depuis 1880 selon trois organismes indépendants.',
    whatItShowsEn:
      'Global land and ocean mean temperature anomalies since 1880 across three independent datasets.',
    howToInteract:
      'Activez/désactivez NASA GISTEMP, NOAA GlobalTemp ou Berkeley Earth, affichez la moyenne mobile 5 ans et repérez l’équivalent préindustriel (1850–1900).',
    howToInteractEn:
      'Toggle NASA GISTEMP, NOAA GlobalTemp, or Berkeley Earth, overlay a 5-year moving mean, and inspect the pre-industrial equivalent.',
    unitsAndSources: '°C (anomalie) — NASA GISS · NOAA NCEI · Berkeley Earth',
  },
  {
    tabId: 'zonal',
    category: 'Températures et climat',
    categoryEn: 'Temperature & Climate',
    title: 'Températures zonales',
    titleEn: 'Zonal Temperatures',
    whatItShows:
      'Évolution thermique différenciée par bandes latitudinales : Arctique, hémisphère Nord, tropiques, hémisphère Sud.',
    whatItShowsEn:
      'Thermal evolution split by latitude bands: Arctic, Northern Hemisphere, tropics, and Southern Hemisphere.',
    howToInteract:
      'Comparez la pente arctique aux basses latitudes pour quantifier le facteur d’amplification polaire, puis exportez les données en CSV ou JSON.',
    howToInteractEn:
      'Compare the Arctic slope against lower latitudes to quantify polar amplification, then export data to CSV or JSON.',
    unitsAndSources: '°C — Copernicus ERA5 · NASA GISS',
  },
  {
    tabId: 'co2',
    category: 'Atmosphère et GES',
    categoryEn: 'Atmosphere & GHG',
    title: 'CO₂ et gaz à effet de serre',
    titleEn: 'CO₂ & Greenhouse Gases',
    whatItShows:
      'Courbe de Keeling (CO₂ à Mauna Loa), méthane (CH₄), protoxyde d’azote (N₂O) et indice AGGI du forçage radiatif cumulé.',
    whatItShowsEn:
      'Keeling Curve (Mauna Loa CO₂), methane (CH₄), nitrous oxide (N₂O), and the AGGI cumulative radiative forcing index.',
    howToInteract:
      'Changez de gaz via les onglets dédiés, inspectez le cycle saisonnier de respiration de la biosphère et exportez la série active.',
    howToInteractEn:
      'Switch between greenhouse gases using the tabs, inspect seasonal biospheric cycles, and export the active time series.',
    unitsAndSources: 'ppm · ppb · W/m² — NOAA GML',
  },
  {
    tabId: 'aerosols',
    category: 'Atmosphère et GES',
    categoryEn: 'Atmosphere & GHG',
    title: 'Aérosols et qualité de l’air',
    titleEn: 'Aerosols & Air Quality',
    whatItShows:
      'Épaisseur optique des aérosols troposphériques (550 nm), émissions anthropiques de SO₂ et rôle de masquage radiatif (effet parasol).',
    whatItShowsEn:
      'Tropospheric aerosol optical depth (550 nm), anthropogenic SO₂ emissions, and radiative masking (parasol/Twomey effect).',
    howToInteract:
      'Explorez la spéciation chimique (sulfates, poussières, carbone suie) et l’impact de la réduction du soufre maritime sur le bilan énergétique.',
    howToInteractEn:
      'Inspect chemical speciation (sulfates, dust, black carbon) and how maritime sulfur regulations affect the energy balance.',
    unitsAndSources: 'AOD (550 nm) · Mt SO₂ — Copernicus CAMS · CEDS',
  },
  {
    tabId: 'solar',
    category: 'Soleil et énergie',
    categoryEn: 'Sun & Energy Budget',
    title: 'Activité et cycles solaires',
    titleEn: 'Solar Activity & Cycles',
    whatItShows:
      'Irradiance solaire totale (TSI) en W/m² au sommet de l’atmosphère et nombre de taches solaires (cycles de ~11 ans).',
    whatItShowsEn:
      'Total Solar Irradiance (TSI) in W/m² at top of atmosphere alongside historical sunspot counts (~11-year Schwabe cycles).',
    howToInteract:
      'Observez l’amplitude réelle du cycle solaire (~1 W/m² crête à crête, soit ~0,17 W/m² de forçage effectif) par rapport au forçage des GES.',
    howToInteractEn:
      'Observe the actual amplitude of the solar cycle (~1 W/m² peak-to-peak, or ~0.17 W/m² effective forcing) versus greenhouse forcing.',
    unitsAndSources: 'W/m² · SSN — LASP LISIRD · WDC-SILSO',
  },
  {
    tabId: 'ceres',
    category: 'Soleil et énergie',
    categoryEn: 'Sun & Energy Budget',
    title: 'Bilan énergétique CERES',
    titleEn: 'CERES Energy Budget',
    whatItShows:
      'Flux radiatif entrant solaire, réflexion planétaire (albédo), infrarouge sortant (OLR) et déséquilibre énergétique terrestre net (EEI).',
    whatItShowsEn:
      'Incoming solar flux, planetary reflection (albedo), outgoing longwave radiation (OLR), and Earth’s net Energy Imbalance (EEI).',
    howToInteract:
      'Basculez entre le déséquilibre net et ses composantes courtes/longues longueurs d’onde pour voir l’accumulation nette d’énergie.',
    howToInteractEn:
      'Switch between net energy imbalance and shortwave/longwave flux components to inspect planetary heat uptake.',
    unitsAndSources: 'W/m² — NASA Langley CERES EBAF',
  },
  {
    tabId: 'power',
    category: 'Soleil et énergie',
    categoryEn: 'Sun & Energy Budget',
    title: 'Rayonnement au sol (NASA POWER)',
    titleEn: 'Surface Solar (NASA POWER)',
    whatItShows:
      'Climatologie solaire locale au sol (ALLSKY_SFC_SW_DWN) pour n’importe quelle coordonnée terrestre.',
    whatItShowsEn:
      'Local ground-level solar climatology (ALLSKY_SFC_SW_DWN) for any geographic coordinate on Earth.',
    howToInteract:
      'Choisissez une ville prédéfinie ou entrez une latitude/longitude personnalisée pour interroger l’API NASA POWER en temps réel.',
    howToInteractEn:
      'Pick a preset city or enter custom latitude/longitude coordinates to query the live NASA POWER API.',
    unitsAndSources: 'kWh/m²/jour — NASA Langley POWER',
  },
  {
    tabId: 'ocean',
    category: 'Océans et cryosphère',
    categoryEn: 'Oceans & Cryosphere',
    title: 'Contenu thermique océanique',
    titleEn: 'Ocean Heat Content',
    whatItShows:
      'Quantité de chaleur accumulée entre 0 et 2 000 m de profondeur (et couche 0–700 m) mesurée par plus de 3 800 flotteurs Argo.',
    whatItShowsEn:
      'Heat accumulated across 0–2,000 m depth (and 0–700 m layer) measured by over 3,800 autonomous Argo floats.',
    howToInteract:
      'Comparez les deux tranches de profondeur et notez la régularité quasi-monotone du réchauffement océanique (>90 % de l’excédent thermique).',
    howToInteractEn:
      'Compare both depth layers and note the near-monotonic rise in ocean heat (>90% of Earth’s excess thermal energy).',
    unitsAndSources: 'Zettajoules (10²¹ J) — Réseau Argo · NOAA NCEI',
  },
  {
    tabId: 'ice',
    category: 'Océans et cryosphère',
    categoryEn: 'Oceans & Cryosphere',
    title: 'Banquise polaire',
    titleEn: 'Polar Sea Ice',
    whatItShows:
      'Étendue minimale et maximale annuelle en Arctique et en Antarctique, ainsi que le profil saisonnier complet mois par mois.',
    whatItShowsEn:
      'Annual minimum and maximum sea ice extent in the Arctic and Antarctic, plus full month-by-month seasonal cycles.',
    howToInteract:
      'Basculez entre hémisphères, comparez les minimums récents à la normale 1981–2010 et observez le taux de déclin décennal.',
    howToInteractEn:
      'Switch hemispheres, compare recent minima against the 1981–2010 baseline, and inspect decadal loss rates.',
    unitsAndSources: 'Millions de km² — NSIDC Sea Ice Index',
  },
  {
    tabId: 'volcano',
    category: 'Phénomènes naturels',
    categoryEn: 'Natural Phenomena',
    title: 'Éruptions volcaniques (SAOD)',
    titleEn: 'Volcanic Eruptions (SAOD)',
    whatItShows:
      'Épaisseur optique des aérosols stratosphériques à 550 nm et fiches détaillées des grandes éruptions (Pinatubo, El Chichón, Krakatoa…).',
    whatItShowsEn:
      'Stratospheric aerosol optical depth at 550 nm plus event cards for major eruptions (Pinatubo, El Chichón, Krakatoa…).',
    howToInteract:
      'Cliquez sur une éruption historique dans la chronologie pour inspecter son indice VEI, son injection de SO₂ et le refroidissement transitoire associé.',
    howToInteractEn:
      'Select any historical eruption on the timeline to inspect its VEI index, SO₂ injection mass, and transient cooling.',
    unitsAndSources: 'SAOD (550 nm) · VEI — NASA GISS · Smithsonian GVP',
  },
  {
    tabId: 'comparator',
    category: 'Outils d’analyse',
    categoryEn: 'Analysis Tools',
    title: 'Comparateur multi-séries',
    titleEn: 'Multi-Series Comparator',
    whatItShows:
      'Espace d’analyse croisée superposant jusqu’à 14 indicateurs synchronisés avec normalisation statistique et régression linéaire.',
    whatItShowsEn:
      'Cross-analysis workspace overlaying up to 14 synchronized indicators with statistical normalization and linear regression.',
    howToInteract:
      'Cochez les séries à comparer, choisissez Z-score ou Indice 100, réglez la fenêtre d’années et ouvrez le nuage de dispersion.',
    howToInteractEn:
      'Check series to compare, choose Z-score or Index 100, adjust the year range, and open the scatter plot.',
    unitsAndSources: 'Z-score · Indice 100 · Pearson r / R²',
  },
  {
    tabId: 'sources',
    category: 'Outils & Documentation',
    categoryEn: 'Tools & Documentation',
    title: 'Catalogue des sources',
    titleEn: 'Source Catalog',
    whatItShows:
      'Registre exhaustif des jeux de données, URLs institutionnelles, fréquences de mise à jour et état du cache IndexedDB.',
    whatItShowsEn:
      'Exhaustive registry of datasets, institutional URLs, update cadences, and local IndexedDB cache inspection.',
    howToInteract:
      'Filtrez par statut ou organisme, forcez le rafraîchissement d’une série ou purgez le cache local.',
    howToInteractEn:
      'Filter by status or institution, refresh individual series, or clear local cached datasets.',
    unitsAndSources: 'Open Data Registry · IndexedDB Cache',
  },
  {
    tabId: 'encyclopedia',
    category: 'Outils & Documentation',
    categoryEn: 'Tools & Documentation',
    title: 'Encyclopédie du climat',
    titleEn: 'Climate Science Encyclopedia',
    whatItShows:
      '21 dossiers scientifiques complets sur la physique climatique, explorateur interactif du bilan radiatif, glossaire A–Z et quiz.',
    whatItShowsEn:
      '21 comprehensive climate physics dossiers, interactive radiative flux explorer, A–Z glossary, and self-check quiz.',
    howToInteract:
      'Parcourez les 7 domaines, marquez vos chapitres lus et cliquez sur les passerelles vers les graphiques réels correspondants.',
    howToInteractEn:
      'Browse all 7 scientific domains, track reading progress, and jump directly to matching live datasets.',
    unitsAndSources: 'IPCC AR6 · WMO · NASA · NOAA',
  },
  {
    tabId: 'guide',
    category: 'Outils & Documentation',
    categoryEn: 'Tools & Documentation',
    title: 'Comprendre les graphiques',
    titleEn: 'How to Read Charts',
    whatItShows:
      'Repères méthodologiques : différence météo/climat, anomalies, moyennes mobiles, forçage radiatif et pièges statistiques.',
    whatItShowsEn:
      'Methodological benchmarks: weather vs. climate, anomalies, moving averages, radiative forcing, and statistical pitfalls.',
    howToInteract:
      'Consultez chaque chapitre synthétique avant d’interpréter des corrélations multi-séries ou des oscillations courtes.',
    howToInteractEn:
      'Review each concise chapter before interpreting multi-series correlations or short-term oscillations.',
    unitsAndSources: 'Repères épistémologiques ClimatOSCOPE',
  },
];

export const DOC_FAQ: DocFaqItem[] = [
  {
    id: 'faq-offline',
    question: 'Puis-je utiliser ClimatOSCOPE sans connexion Internet ?',
    questionEn: 'Can I use ClimatOSCOPE without an Internet connection?',
    answer:
      'Oui. L’interface complète (PWA), l’Encyclopédie, la Documentation et toutes les archives historiques embarquées fonctionnent hors ligne. Les séries que vous avez déjà chargées restent en cache local dans IndexedDB.',
    answerEn:
      'Yes. The entire app shell (PWA), Encyclopedia, Documentation, and embedded historical archives work offline. Previously loaded live feeds remain cached locally in IndexedDB.',
    actionLabel: 'Voir le mode d’installation',
    actionLabelEn: 'View installation guide',
    actionModal: 'install',
  },
  {
    id: 'faq-updates',
    question: 'Comment fonctionnent les mises à jour automatiques ?',
    questionEn: 'How do automatic updates work?',
    answer:
      'ClimatOSCOPE vérifie discrètement en arrière-plan s’il existe une nouvelle version toutes les 30 minutes, au retour d’onglet et à la reconnexion réseau, et l’installe automatiquement. Vous pouvez aussi vérifier ou forcer la mise à jour dans Paramètres système.',
    answerEn:
      'ClimatOSCOPE silently checks for new releases every 30 minutes, when returning to the tab, and on reconnect, installing them automatically in the background. You can also check or force an update in System Settings.',
    actionLabel: 'Ouvrir les Paramètres système',
    actionLabelEn: 'Open System Settings',
    actionModal: 'settings',
  },
  {
    id: 'faq-anomalies',
    question: 'Pourquoi les températures sont-elles affichées en anomalies (°C) plutôt qu’en température absolue ?',
    questionEn: 'Why are temperatures shown as anomalies (°C) instead of absolute degrees?',
    answer:
      'Les stations météorologiques à différentes altitudes ou latitudes ont des températures absolues très variables, mais leurs écarts par rapport à une période de référence (ex. 1951–1980) restent comparables à l’échelle d’un continent ou de la planète entière.',
    answerEn:
      'Weather stations at different elevations or latitudes vary widely in absolute temperature, whereas departures (anomalies) relative to a fixed baseline period (e.g., 1951–1980) remain coherent across continents and oceans.',
    actionLabel: 'Lire « Comprendre les graphiques »',
    actionLabelEn: 'Read "How to Read Charts"',
    actionTab: 'guide',
  },
  {
    id: 'faq-export',
    question: 'Comment récupérer les données chiffrées pour mes propres travaux ?',
    questionEn: 'How can I download raw numerical data for my own analysis?',
    answer:
      'Utilisez les boutons CSV ou JSON en haut à droite des modules compatibles (Températures zonales, CO₂, Océans, Banquise, Volcanisme, Aérosols, CERES, NASA POWER et Comparateur).',
    answerEn:
      'Click the CSV or JSON export buttons in the header of supported modules (Zonal Temps, CO₂, Oceans, Sea Ice, Volcanism, Aerosols, CERES, NASA POWER, and Comparator).',
    actionLabel: 'Ouvrir le Comparateur',
    actionLabelEn: 'Open Comparator',
    actionTab: 'comparator',
  },
  {
    id: 'faq-refresh',
    question: 'Que faire si un flux réseau semble figé ou ancien ?',
    questionEn: 'What should I do if a network feed appears stale or stuck?',
    answer:
      'Cliquez sur le badge d’état à droite du titre de la page pour actualiser la série, ou rendez-vous dans le Catalogue des sources pour purger le cache local IndexedDB et relancer un téléchargement propre.',
    answerEn:
      'Click the status badge beside the page title to refresh the series, or visit the Source Catalog to clear the IndexedDB cache and fetch fresh data.',
    actionLabel: 'Ouvrir le Catalogue des sources',
    actionLabelEn: 'Open Source Catalog',
    actionTab: 'sources',
  },
  {
    id: 'faq-correlation',
    question: 'Un R² élevé dans le Comparateur prouve-t-il un lien de cause à effet ?',
    questionEn: 'Does a high R² in the Comparator prove causation?',
    answer:
      'Non. Deux grandeurs qui évoluent dans le temps (par exemple une hausse continue) peuvent afficher une corrélation élevée sans lien causal direct. Le Comparateur est un outil exploratoire : la causalité repose sur la physique radiative et énergétique décrite dans l’Encyclopédie.',
    answerEn:
      'No. Two variables sharing a temporal trend can show high correlation without direct causation. The Comparator is an exploratory tool; physical causation rests on radiative and thermodynamic principles explained in the Encyclopedia.',
    actionLabel: 'Ouvrir l’Encyclopédie',
    actionLabelEn: 'Open Encyclopedia',
    actionTab: 'encyclopedia',
  },
];

export function getLocalizedDocChapters(language: Language) {
  return DOC_CHAPTERS.map((ch) => ({
    ...ch,
    title: language === 'en' ? ch.titleEn : ch.title,
    summary: language === 'en' ? ch.summaryEn : ch.summary,
    sections: ch.sections.map((sec) => ({
      ...sec,
      heading: language === 'en' ? sec.headingEn : sec.heading,
      paragraphs: language === 'en' ? sec.paragraphsEn : sec.paragraphs,
      steps: language === 'en' ? sec.stepsEn : sec.steps,
      actionLabel: language === 'en' ? sec.actionLabelEn : sec.actionLabel,
    })),
  }));
}

export function getLocalizedModuleGuides(language: Language) {
  return DOC_MODULE_GUIDES.map((m) => ({
    ...m,
    category: language === 'en' ? m.categoryEn : m.category,
    title: language === 'en' ? m.titleEn : m.title,
    whatItShows: language === 'en' ? m.whatItShowsEn : m.whatItShows,
    howToInteract: language === 'en' ? m.howToInteractEn : m.howToInteract,
  }));
}

export function getLocalizedDocFaq(language: Language) {
  return DOC_FAQ.map((f) => ({
    ...f,
    question: language === 'en' ? f.questionEn : f.question,
    answer: language === 'en' ? f.answerEn : f.answer,
    actionLabel: language === 'en' ? f.actionLabelEn : f.actionLabel,
  }));
}
