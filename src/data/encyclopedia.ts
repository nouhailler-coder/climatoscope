import { NavTab } from '../components/common/Header';
import { MetricAccent } from '../components/ui/MetricCard';

export type EncyclopediaDomainId =
  | 'fundamentals'
  | 'radiation'
  | 'atmosphere'
  | 'oceans_cryosphere'
  | 'feedbacks'
  | 'paleoclimate'
  | 'methods';

export interface EncyclopediaDomain {
  id: EncyclopediaDomainId;
  order: number;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  accent: MetricAccent;
}

export interface EncyclopediaSection {
  heading: string;
  headingEn: string;
  body: string;
  bodyEn: string;
}

export interface EncyclopediaArticle {
  id: string;
  domainId: EncyclopediaDomainId;
  order: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  summary: string;
  summaryEn: string;
  readingMinutes: number;
  sections: EncyclopediaSection[];
  formula?: {
    expression: string;
    label: string;
    labelEn: string;
    explanation: string;
    explanationEn: string;
  };
  keyFigures: Array<{
    value: string;
    label: string;
    labelEn: string;
  }>;
  misconception: {
    myth: string;
    mythEn: string;
    reality: string;
    realityEn: string;
  };
  relatedTabs: NavTab[];
  relatedArticles: string[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  termEn: string;
  symbol?: string;
  unit?: string;
  definition: string;
  definitionEn: string;
  articleId: string;
}

export interface QuizQuestion {
  id: string;
  domainId: EncyclopediaDomainId;
  question: string;
  questionEn: string;
  options: string[];
  optionsEn: string[];
  correctIndex: number;
  explanation: string;
  explanationEn: string;
}

export interface RadiativeFluxNode {
  id: string;
  label: string;
  labelEn: string;
  valueWm2: string;
  direction: string;
  directionEn: string;
  accent: 'ochre' | 'ocean' | 'terracotta' | 'forest';
  description: string;
  descriptionEn: string;
}

export interface TimescaleItem {
  id: string;
  span: string;
  spanEn: string;
  title: string;
  titleEn: string;
  phenomenon: string;
  phenomenonEn: string;
  drivers: string;
  driversEn: string;
  tools: string;
  toolsEn: string;
}

export const ENCYCLOPEDIA_DOMAINS: EncyclopediaDomain[] = [
  {
    id: 'fundamentals',
    order: 1,
    title: 'Fondamentaux du climat',
    titleEn: 'Climate Fundamentals',
    description: 'Échelles temporelles, système couplé à 5 sphères, anomalies et variabilité interne.',
    descriptionEn: 'Timescales, five-sphere coupled system, anomalies, and internal variability.',
    accent: 'forest',
  },
  {
    id: 'radiation',
    order: 2,
    title: 'Rayonnement & Bilan énergétique',
    titleEn: 'Radiation & Energy Budget',
    description: 'Lois de Planck et Stefan-Boltzmann, effet de serre radiatif, EEI et cycles solaires.',
    descriptionEn: 'Planck & Stefan-Boltzmann laws, radiative greenhouse effect, EEI, and solar cycles.',
    accent: 'ochre',
  },
  {
    id: 'atmosphere',
    order: 3,
    title: 'Chimie atmosphérique & Gaz',
    titleEn: 'Atmospheric Chemistry & Gases',
    description: 'Cycle du carbone, CO₂, méthane CH₄, protoxyde d’azote, vapeur d’eau et aérosols.',
    descriptionEn: 'Carbon cycle, CO₂, methane CH₄, nitrous oxide, water vapor, and aerosols.',
    accent: 'sage',
  },
  {
    id: 'oceans_cryosphere',
    order: 4,
    title: 'Océans & Cryosphère',
    titleEn: 'Oceans & Cryosphere',
    description: 'Chaleur océanique, circulation thermohaline AMOC, niveau marin et albédo polaire.',
    descriptionEn: 'Ocean heat uptake, thermohaline circulation (AMOC), sea level, and polar albedo.',
    accent: 'ocean',
  },
  {
    id: 'feedbacks',
    order: 5,
    title: 'Rétroactions & Sensibilité',
    titleEn: 'Feedbacks & Sensitivity',
    description: 'Sensibilité climatique à l’équilibre (ECS), amplification arctique, pergélisol et nuages.',
    descriptionEn: 'Equilibrium climate sensitivity (ECS), Arctic amplification, permafrost, and clouds.',
    accent: 'terracotta',
  },
  {
    id: 'paleoclimate',
    order: 6,
    title: 'Paléoclimat & Éruptions',
    titleEn: 'Paleoclimate & Eruptions',
    description: 'Carottes glaciaires, cycles orbitaux de Milankovitch, isotopes et volcanisme.',
    descriptionEn: 'Ice cores, Milankovitch orbital cycles, oxygen isotopes, and volcanism.',
    accent: 'terracotta',
  },
  {
    id: 'methods',
    order: 7,
    title: 'Mesures, Satellites & Épistémologie',
    titleEn: 'Measurements, Satellites & Epistemology',
    description: 'Homogénéisation in situ, radiométrie spatiale, réanalyses ERA5 et causalité physique.',
    descriptionEn: 'In situ homogenization, spaceborne radiometry, ERA5 reanalyses, and causation.',
    accent: 'neutral',
  },
];

export const ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  // 1. FUNDAMENTALS
  {
    id: 'weather-vs-climate',
    domainId: 'fundamentals',
    order: '01.1',
    title: 'Météorologie, climat et variabilité sur 30 ans',
    titleEn: 'Weather, Climate & the 30-Year Statistical Baseline',
    subtitle: 'Pourquoi la météo quotidienne et la tendance climatique obéissent à des échelles distinctes.',
    subtitleEn: 'Why daily weather and long-term climate trends operate on distinct physical scales.',
    summary:
      'La météorologie étudie l’état instantané et chaotique de l’atmosphère (prévisible sur 10 à 14 jours), tandis que le climat correspond à la distribution statistique des états atmosphériques sur au moins 30 ans.',
    summaryEn:
      'Weather tracks the instantaneous chaotic state of the atmosphere (predictable up to 10–14 days), whereas climate is the statistical distribution of atmospheric states over at least 30 years.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Atmosphère chaotique contre contraintes aux limites',
        headingEn: 'Chaotic atmosphere vs. boundary conditions',
        body: 'Les équations de Navier-Stokes appliquées à un fluide compressible sur une sphère en rotation présentent une forte sensibilité aux conditions initiales (effet Lorenz). Au-delà de deux semaines, de minuscules incertitudes de mesure empêchent de prévoir si un orage passera sur une ville précise.',
        bodyEn: 'The Navier-Stokes equations for a compressible rotating fluid exhibit extreme sensitivity to initial conditions (Lorenz chaos). Beyond roughly two weeks, tiny observational uncertainties prevent predicting whether a specific storm will hit a given city.',
      },
      {
        heading: 'La norme trentenaire de l’OMM',
        headingEn: 'The WMO 30-year climatological normal',
        body: 'Le climat est gouverné par les conditions aux limites du système : énergie solaire incidente, composition atmosphérique, albédo de surface et chaleur des océans. L’Organisation Météorologique Mondiale (OMM) fixe à 30 ans la fenêtre minimale pour séparer ces contraintes de fond du bruit météorologique.',
        bodyEn: 'Climate is governed by the system’s boundary conditions: incoming solar energy, atmospheric composition, surface albedo, and ocean heat. The World Meteorological Organization (WMO) defines 30 years as the minimum window to separate these slow forcings from weather noise.',
      },
    ],
    formula: {
      expression: 'Climat(T) = E[météo] sur Δt ≥ 30 ans',
      label: 'Définition statistique OMM',
      labelEn: 'WMO statistical definition',
      explanation: 'Le climat inclut la moyenne, la variance et la fréquence des extrêmes sur trois décennies.',
      explanationEn: 'Climate encompasses the mean, variance, and extreme-event distribution across three decades.',
    },
    keyFigures: [
      { value: '10–14 j', label: 'Horizon de prévision météo déterministe', labelEn: 'Deterministic weather horizon' },
      { value: '≥ 30 ans', label: 'Fenêtre climatique de référence (OMM)', labelEn: 'Reference climate window (WMO)' },
    ],
    misconception: {
      myth: '« Un hiver rigoureux ou une semaine fraîche prouve que le climat ne se réchauffe pas. »',
      mythEn: '"A harsh winter or cold week proves the climate is not warming."',
      reality: 'Un événement local de quelques jours relève de la dynamique météorologique régionale ; seule la moyenne globale et pluridécennale renseigne sur le bilan énergétique planétaire.',
      realityEn: 'A regional cold spell lasting days reflects weather dynamics; only global multi-decadal averages track the planetary energy budget.',
    },
    relatedTabs: ['temperature', 'zonal', 'guide'],
    relatedArticles: ['anomalies-baselines', 'internal-variability'],
  },
  {
    id: 'coupled-climate-system',
    domainId: 'fundamentals',
    order: '01.2',
    title: 'Les cinq sphères du système climatique couplé',
    titleEn: 'The Five Spheres of the Coupled Climate System',
    subtitle: 'Atmosphère, hydrosphère, cryosphère, biosphère et lithosphère échangent énergie et matière.',
    subtitleEn: 'Atmosphere, hydrosphere, cryosphere, biosphere, and lithosphere continuously exchange energy and matter.',
    summary:
      'Le climat terrestre ne se limite pas à l’air : il résulte des couplages permanents de chaleur, de quantité de mouvement et de cycles biogéochimiques entre cinq grands compartiments aux inerties très différentes.',
    summaryEn:
      'Earth’s climate extends far beyond air: it emerges from continuous fluxes of heat, momentum, and biogeochemical matter across five reservoirs with vastly different thermal inertias.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Des temps de réponse de l’heure au millénaire',
        headingEn: 'Response times from hours to millennia',
        body: 'L’atmosphère ne pèse que 5,15 × 10¹⁸ kg et possède une faible capacité calorifique : elle réagit en quelques jours ou semaines. À l’inverse, l’océan mondial (1,34 × 10²¹ kg) possède une capacité thermique plus de mille fois supérieure et met des siècles à s’équilibrer.',
        bodyEn: 'The atmosphere weighs only 5.15 × 10¹⁸ kg and has low heat capacity, adjusting within days or weeks. Conversely, the global ocean (1.34 × 10²¹ kg) holds over a thousand times more heat capacity and takes centuries to reach thermal equilibrium.',
      },
      {
        heading: 'Interfaces critiques et flux couplés',
        headingEn: 'Critical interfaces and coupled fluxes',
        body: 'Les échanges air–mer transfèrent chaleur latente (évaporation) et CO₂ ; la cryosphère régule la réflectivité polaire ; la biosphère terrestre et marine absorbe environ la moitié des émissions annuelles de carbone ; la lithosphère contrôle la topographie et le cycle lent des carbonates.',
        bodyEn: 'Air–sea interfaces transfer latent heat (evaporation) and CO₂; the cryosphere regulates polar reflectivity; terrestrial and marine biospheres absorb roughly half of annual carbon emissions; the lithosphere shapes topography and the slow carbonate cycle.',
      },
    ],
    keyFigures: [
      { value: '91 %', label: 'Excès de chaleur stocké dans les océans', labelEn: 'Excess energy stored in oceans' },
      { value: '1–2 %', label: 'Part de chaleur retenue par l’atmosphère seule', labelEn: 'Share retained by the atmosphere alone' },
    ],
    misconception: {
      myth: '« La température de l’air résume à elle seule tout le réchauffement climatique. »',
      mythEn: '"Surface air temperature alone captures the entire warming of the planet."',
      reality: 'L’atmosphère ne stocke qu’une infime fraction de l’énergie excédentaire ; les océans et la fonte des glaces absorbent plus de 94 % du déséquilibre énergétique.',
      realityEn: 'The atmosphere stores only a tiny fraction of excess heat; oceans and melting ice absorb over 94% of Earth’s energy imbalance.',
    },
    relatedTabs: ['ocean', 'ice', 'ceres'],
    relatedArticles: ['ocean-heat-inertia', 'carbon-cycle-co2'],
  },
  {
    id: 'anomalies-baselines',
    domainId: 'fundamentals',
    order: '01.3',
    title: 'Anomalies thermiques et périodes de référence',
    titleEn: 'Temperature Anomalies & Reference Baselines',
    subtitle: 'Pourquoi les climatologues travaillent en écarts (°C) plutôt qu’en températures absolues.',
    subtitleEn: 'Why climate scientists measure departures (°C) rather than absolute temperatures.',
    summary:
      'Calculer l’écart par rapport à une climatologie locale fixe (ex. 1951–1980 ou 1901–2000) élimine les biais d’altitude, de densité des stations et de micro-relief sur des mailles de plus de 1 200 km.',
    summaryEn:
      'Computing departures relative to a fixed local baseline (such as 1951–1980 or 1901–2000) eliminates elevation, station-density, and micro-terrain biases over scales exceeding 1,200 km.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Homogénéité spatiale des écarts',
        headingEn: 'Spatial coherence of temperature departures',
        body: 'Deux stations distantes de 50 km mais situées l’une en plaine et l’autre en montagne ont des températures moyennes absolues très différentes (−6 °C par kilomètre d’altitude). Pourtant, lorsqu’une masse d’air plus chaude ou plus froide traverse la région, les deux stations enregistrent presque exactement la même anomalie.',
        bodyEn: 'Two stations 50 km apart—one in a valley, one on a peak—have very different absolute mean temperatures (−6 °C per km of altitude). Yet when a warmer or colder air mass crosses the region, both stations record nearly identical anomalies.',
      },
      {
        heading: 'Convertir entre références (1951–1980 vs 1850–1900)',
        headingEn: 'Converting between baselines (1951–1980 vs. 1850–1900)',
        body: 'NASA GISTEMP utilise 1951–1980 (période où le réseau mondial de stations est dense), tandis que l’Accord de Paris emploie l’ère préindustrielle 1850–1900. Passer d’une référence à l’autre consiste simplement à ajouter un décalage constant d’environ +0,28 °C.',
        bodyEn: 'NASA GISTEMP uses 1951–1980 (when global station coverage was dense), while the Paris Agreement references the 1850–1900 pre-industrial baseline. Converting between them simply adds a constant offset of roughly +0.28 °C.',
      },
    ],
    formula: {
      expression: 'ΔT(x, t) = T(x, t) − T̄_réf(x)',
      label: 'Anomalie locale',
      labelEn: 'Local anomaly',
      explanation: 'T̄_réf(x) désigne la moyenne de la station x sur 30 ans (ex. 1951–1980).',
      explanationEn: 'T̄_ref(x) denotes station x’s 30-year baseline mean (e.g., 1951–1980).',
    },
    keyFigures: [
      { value: '~1 200 km', label: 'Rayon de corrélation spatiale des anomalies', labelEn: 'Spatial correlation radius of anomalies' },
      { value: '+0,28 °C', label: 'Décalage moyen 1951–1980 vs 1850–1900', labelEn: 'Mean offset 1951–1980 vs. 1850–1900' },
    ],
    misconception: {
      myth: '« Changer de période de référence modifie le réchauffement réel. »',
      mythEn: '"Changing the baseline period alters the actual amount of warming."',
      reality: 'Changer de référence décale uniquement le zéro vertical de la courbe, exactement comme mesurer une altitude depuis le niveau de la mer ou depuis le sol.',
      realityEn: 'Changing the baseline only shifts the vertical zero point, much like measuring elevation relative to sea level versus ground level.',
    },
    relatedTabs: ['temperature', 'zonal', 'guide'],
    relatedArticles: ['weather-vs-climate', 'in-situ-homogenization'],
  },
  {
    id: 'internal-variability',
    domainId: 'fundamentals',
    order: '01.4',
    title: 'Variabilité interne : ENSO (El Niño / La Niña) et oscillations',
    titleEn: 'Internal Variability: ENSO (El Niño / La Niña) & Oscillations',
    subtitle: 'Des bascules naturelles de chaleur océan–atmosphère qui modulent le climat d’une année à l’autre.',
    subtitleEn: 'Natural ocean–atmosphere heat exchanges modulating year-to-year global temperatures.',
    summary:
      'Même sans changement du forçage radiatif externe, les océans et l’atmosphère échangent périodiquement de la chaleur (El Niño / La Niña dans le Pacifique, NAO dans l’Atlantique), créant des dents de scie autour de la tendance de fond.',
    summaryEn:
      'Even with unchanged external radiative forcing, oceans and atmosphere periodically redistribute heat (Pacific El Niño/La Niña, Atlantic NAO), creating year-to-year oscillations around the long-term trend.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Mécanisme d’El Niño et de La Niña',
        headingEn: 'How El Niño and La Niña work',
        body: 'En phase neutre ou La Niña, les alizés poussent les eaux chaudes vers le Pacifique ouest et font remonter des eaux froides abyssales le long du Pérou, refroidissant temporairement la surface du globe. Lors d’un El Niño, ces alizés faiblissent : la chaleur stockée dans le Pacifique tropical se libère dans l’atmosphère et ajoute ~+0,1 à +0,2 °C à la température mondiale pendant 6 à 18 mois.',
        bodyEn: 'During neutral or La Niña conditions, trade winds push warm water westward and draw cold deep water up along Peru, temporarily cooling Earth’s surface. During El Niño, trade winds weaken, releasing tropical Pacific heat into the air and adding ~+0.1 to +0.2 °C globally for 6–18 months.',
      },
    ],
    keyFigures: [
      { value: '2–7 ans', label: 'Périodicité typique du cycle ENSO', labelEn: 'Typical ENSO cycle periodicity' },
      { value: '±0,15 °C', label: 'Modulation globale moyenne par ENSO', labelEn: 'Typical global temperature modulation' },
    ],
    misconception: {
      myth: '« Un plateau apparent de 8 à 10 ans entre un fort El Niño et des La Niña prouve un arrêt du réchauffement. »',
      mythEn: '"An 8–10 year apparent pause after a strong El Niño proves global warming has stopped."',
      reality: 'ENSO redistribue la chaleur entre la surface et les couches sous-marines sans modifier durablement le bilan radiatif net. En moyenne sur plusieurs cycles ENSO, la tendance sous-jacente reste inchangée.',
      realityEn: 'ENSO redistributes heat between the surface and subsurface ocean without removing excess planetary energy. Across multiple ENSO cycles, the underlying trend persists.',
    },
    relatedTabs: ['temperature', 'ocean'],
    relatedArticles: ['weather-vs-climate', 'ocean-heat-inertia'],
  },

  // 2. RADIATION & ENERGY BUDGET
  {
    id: 'radiative-balance-stefan',
    domainId: 'radiation',
    order: '02.1',
    title: 'Bilan radiatif de la Terre & loi de Stefan-Boltzmann',
    titleEn: 'Earth’s Radiative Balance & Stefan-Boltzmann Law',
    subtitle: 'Comment l’équilibre entre lumière solaire absorbée et rayonnement infrarouge fixe la température planétaire.',
    subtitleEn: 'How the balance between absorbed sunlight and outgoing infrared radiation sets planetary temperature.',
    summary:
      'Dans le vide spatial, la Terre ne peut perdre de l’énergie que par rayonnement thermique infrarouge. Sans atmosphère, sa température d’équilibre radiatif serait de −18 °C (255 K) au lieu de +15 °C (288 K).',
    summaryEn:
      'Surrounded by the vacuum of space, Earth can only shed energy via thermal infrared radiation. Without an atmosphere, its radiative equilibrium temperature would be −18 °C (255 K) instead of +15 °C (288 K).',
    readingMinutes: 5,
    sections: [
      {
        heading: 'De 1 361 W/m² au flux moyen terrestre de 240 W/m²',
        headingEn: 'From 1,361 W/m² solar constant to 240 W/m² absorbed',
        body: 'Au sommet de l’atmosphère face au Soleil, un mètre carré reçoit en moyenne S₀ ≈ 1 361 W/m². Comme la Terre est une sphère en rotation dont la surface vaut 4πR² pour un disque intercepteur πR², le flux moyen global incident est S₀/4 ≈ 340 W/m². Environ 29 à 30 % (albédo α ≈ 0,30) sont réfléchis vers l’espace par les nuages, aérosols et glaces ; restent ~240 W/m² absorbés.',
        bodyEn: 'At the top of the atmosphere facing the Sun, one square meter intercepts S₀ ≈ 1,361 W/m². Because a sphere has surface area 4πR² for a cross-section πR², the global average incoming flux is S₀/4 ≈ 340 W/m². Roughly 29–30% (albedo α ≈ 0.30) is reflected back to space by clouds, aerosols, and ice, leaving ~240 W/m² absorbed.',
      },
      {
        heading: 'Émission thermique et température radiative effective',
        headingEn: 'Thermal emission and effective radiative temperature',
        body: 'D’après la loi de Stefan-Boltzmann (F = σ T⁴), pour émettre 240 W/m² vers l’espace, un corps noir doit être à T_eff ≈ 255 K (−18 °C). C’est précisément la température mesurée vers 5 km d’altitude dans la troposphère, d’où s’échappe le rayonnement infrarouge vers le cosmos.',
        bodyEn: 'By the Stefan-Boltzmann law (F = σ T⁴), emitting 240 W/m² to space corresponds to an effective blackbody temperature T_eff ≈ 255 K (−18 °C)—the exact temperature found around 5 km altitude where infrared radiation escapes directly to space.',
      },
    ],
    formula: {
      expression: 'σ T_eff⁴ = (1 − α) · S₀ / 4  ≈  240 W/m²',
      label: 'Équilibre radiatif planétaire',
      labelEn: 'Planetary radiative balance',
      explanation: 'Avec α ≈ 0,30 et σ = 5,67 × 10⁻⁸ W·m⁻²·K⁻⁴, on obtient T_eff ≈ 255 K (−18 °C).',
      explanationEn: 'With α ≈ 0.30 and σ = 5.67 × 10⁻⁸ W·m⁻²·K⁻⁴, T_eff ≈ 255 K (−18 °C).',
    },
    keyFigures: [
      { value: '340 W/m²', label: 'Flux solaire moyen au sommet (S₀/4)', labelEn: 'Mean TOA incoming solar flux (S₀/4)' },
      { value: '~240 W/m²', label: 'Énergie solaire nette absorbée', labelEn: 'Net absorbed solar radiation' },
      { value: '−18 °C → +15 °C', label: 'Effet de serre naturel (+33 °C)', labelEn: 'Natural greenhouse effect (+33 °C)' },
    ],
    misconception: {
      myth: '« L’atmosphère chauffe la Terre comme la vitre d’une serre qui bloque la convection. »',
      mythEn: '"The atmosphere warms Earth like a glass greenhouse blocking air convection."',
      reality: 'Une serre horticole limite surtout la perte d’air chaud par convection ; l’atmosphère terrestre agit par absorption sélective et réémission de photons infrarouges à haute altitude froide.',
      realityEn: 'A garden greenhouse mainly traps warm air against convection; Earth’s atmosphere works via selective infrared photon absorption and re-emission from cold upper layers.',
    },
    relatedTabs: ['ceres', 'solar', 'power'],
    relatedArticles: ['greenhouse-spectroscopy', 'radiative-forcing-eei'],
  },
  {
    id: 'greenhouse-spectroscopy',
    domainId: 'radiation',
    order: '02.2',
    title: 'Effet de serre radiatif & spectroscopie infrarouge',
    titleEn: 'Radiative Greenhouse Effect & Infrared Spectroscopy',
    subtitle: 'Pourquoi N₂ et O₂ sont transparents à l’infrarouge alors que H₂O, CO₂ et CH₄ interagissent avec lui.',
    subtitleEn: 'Why N₂ and O₂ are infrared-transparent while H₂O, CO₂, and CH₄ absorb thermal photons.',
    summary:
      'Les molécules triatomiques et polyatomiques (H₂O, CO₂, CH₄, N₂O) possèdent des modes de vibration modifiant leur moment dipolaire, absorbant le rayonnement infrarouge terrestre (4–50 µm) tout en restant transparentes au visible solaire (0,4–0,7 µm).',
    summaryEn:
      'Triatomic and polyatomic molecules (H₂O, CO₂, CH₄, N₂O) exhibit vibrational modes that alter their dipole moment, absorbing outgoing terrestrial infrared (4–50 µm) while remaining transparent to incoming visible sunlight (0.4–0.7 µm).',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Physique quantique des gaz traces',
        headingEn: 'Quantum mechanics of trace gases',
        body: 'L’azote (N₂, 78 %) et l’oxygène (O₂, 21 %) sont des molécules diatomiques symétriques : leur vibration ne crée pas de dipôle électrique, donc elles n’absorbent ni le visible ni l’infrarouge thermique. À l’inverse, la flexion de la molécule de CO₂ autour de 15 µm (667 cm⁻¹) et les bandes de H₂O et CH₄ entrent en résonance directe avec le spectre thermique émis par la surface terrestre.',
        bodyEn: 'Nitrogen (N₂, 78%) and oxygen (O₂, 21%) are symmetric diatomic molecules whose vibrations induce no electric dipole, leaving them transparent to both sunlight and thermal infrared. By contrast, CO₂ bending modes around 15 µm (667 cm⁻¹) and H₂O/CH₄ bands resonate directly with Earth’s outgoing thermal spectrum.',
      },
      {
        heading: 'Pourquoi l’effet du CO₂ ne sature pas',
        headingEn: 'Why CO₂ absorption does not saturate',
        body: 'Même si le cœur de la bande à 15 µm absorbe totalement près du sol, ajouter du CO₂ élève l’altitude d’émission vers l’espace dans une troposphère où la température diminue avec l’altitude (−6,5 °C/km). Émettre depuis une couche plus haute et donc plus froide réduit le flux sortant σT⁴ et élargit les ailes spectrales, imposant un réchauffement jusqu’au rétablissement de l’équilibre.',
        bodyEn: 'Although the core 15 µm band is opaque near the surface, adding CO₂ raises the effective emission altitude in a troposphere that cools with height (−6.5 °C/km). Radiating to space from a higher, colder layer reduces outgoing σT⁴ flux and widens absorption wings, forcing warming until balance returns.',
      },
    ],
    formula: {
      expression: 'ΔF(CO₂) ≈ 5,35 · ln(C / C₀)  [W/m²]',
      label: 'Réponse logarithmique du forçage CO₂ (Myhre et al.)',
      labelEn: 'Logarithmic CO₂ forcing relation (Myhre et al.)',
      explanation: 'Chaque doublement de concentration C/C₀ = 2 produit un forçage radiatif supplémentaire d’environ +3,7 W/m².',
      explanationEn: 'Every doubling (C/C₀ = 2) adds roughly +3.7 W/m² of radiative forcing.',
    },
    keyFigures: [
      { value: '15 µm', label: 'Bande d’absorption principale du CO₂', labelEn: 'Primary CO₂ absorption band' },
      { value: '+3,7 W/m²', label: 'Forçage direct par doublement du CO₂', labelEn: 'Direct forcing per CO₂ doubling' },
    ],
    misconception: {
      myth: '« Le CO₂ ne représente que 0,04 % de l’air et sa bande d’absorption est déjà saturée. »',
      mythEn: '"CO₂ is only 0.04% of air and its absorption band is already saturated."',
      reality: 'L’atmosphère comporte des milliards de molécules par mètre cube : l’altitude d’opacité optique monte dans la stratosphère froide, et les flancs du pic à 15 µm continuent d’absorber proportionnellement au logarithme de la concentration.',
      realityEn: 'Because atmospheric density is vast, adding CO₂ raises the altitude of radiative escape into colder air and deepens the spectral absorption wings logarithmically.',
    },
    relatedTabs: ['co2', 'ceres'],
    relatedArticles: ['radiative-balance-stefan', 'radiative-forcing-eei', 'water-vapor-feedback'],
  },
  {
    id: 'radiative-forcing-eei',
    domainId: 'radiation',
    order: '02.3',
    title: 'Forçage radiatif, déséquilibre EEI & cycles solaires',
    titleEn: 'Radiative Forcing, Energy Imbalance (EEI) & Solar Cycles',
    subtitle: 'Comparer Soleil, gaz à effet de serre, volcans et aérosols sur une même échelle physique en W/m².',
    subtitleEn: 'Comparing the Sun, greenhouse gases, volcanoes, and aerosols on a unified W/m² scale.',
    summary:
      'Le forçage radiatif (W/m²) et le déséquilibre énergétique terrestre (EEI) mesuré par les satellites CERES constituent le juge de paix énergétique permettant d’identifier le moteur dominant des variations climatiques.',
    summaryEn:
      'Radiative forcing (W/m²) and Earth’s Energy Imbalance (EEI) observed by CERES satellites provide the physical yardstick identifying which drivers dominate climate change.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Cycles solaires de 11 ans vs tendance séculaire',
        headingEn: '11-year solar cycles vs. secular forcing',
        body: 'Mesurée hors atmosphère par radiométrie spatiale (TIM / LASP), l’Irradiance Solaire Totale (TSI) oscille d’environ ±0,5 W/m² entre minimum et maximum du cycle de Schwabe (11 ans). Après division géométrique par 4 et prise en compte de l’albédo (×0,70), le forçage net à la Terre n’oscille que de ±0,09 W/m², sans tendance haussière depuis 1960.',
        bodyEn: 'Measured from orbit (TIM / LASP), Total Solar Irradiance (TSI) varies by roughly ±0.5 W/m² across the 11-year Schwabe cycle. Divided geometrically by 4 and multiplied by (1 − α ≈ 0.70), net solar forcing fluctuates by only ±0.09 W/m², showing no upward trend since 1960.',
      },
      {
        heading: 'Déséquilibre énergétique observé par CERES',
        headingEn: 'Earth’s Energy Imbalance measured by CERES',
        body: 'Les radiomètres spatiaux CERES mesurent directement la différence entre le rayonnement solaire absorbé et le rayonnement infrarouge émis vers l’espace : la planète accumule aujourd’hui environ +0,9 à +1,2 W/m² en moyenne globale — en plein accord avec l’augmentation du contenu thermique océanique mesurée par le réseau Argo.',
        bodyEn: 'CERES spaceborne radiometers directly measure absorbed sunlight minus outgoing infrared radiation: Earth currently retains about +0.9 to +1.2 W/m² globally, independently confirmed by Argo ocean heat measurements.',
      },
    ],
    formula: {
      expression: 'EEI = F_solaire_absorbé − F_infrarouge_sortant  ≈ +1,0 W/m²',
      label: 'Déséquilibre énergétique terrestre (TOA)',
      labelEn: 'Top-of-atmosphere Earth Energy Imbalance',
      explanation: 'À l’équilibre stationnaire, EEI = 0. Un EEI positif signifie que le système accumule de l’énergie.',
      explanationEn: 'At equilibrium, EEI = 0. Positive EEI means net planetary heat accumulation.',
    },
    keyFigures: [
      { value: '±0,09 W/m²', label: 'Amplitude nette du cycle solaire 11 ans', labelEn: 'Net 11-year solar cycle amplitude' },
      { value: '+3,4 W/m²', label: 'Forçage GES cumulé depuis 1750 (AGGI)', labelEn: 'Cumulative GHG forcing since 1750' },
      { value: '~+1,0 W/m²', label: 'Déséquilibre énergétique mesuré (CERES)', labelEn: 'Observed planetary energy imbalance' },
    ],
    misconception: {
      myth: '« Le Soleil explique le réchauffement mesuré depuis 1970. »',
      mythEn: '"Solar activity explains the warming observed since 1970."',
      reality: 'Depuis les années 1960–1980, l’activité solaire est restée stationnaire ou en léger recul alors que le forçage radiatif des gaz à effet de serre et le contenu thermique océanique n’ont cessé d’augmenter.',
      realityEn: 'Since 1960–1980, solar irradiance has remained flat or slightly declined while greenhouse gas forcing and ocean heat content rose steadily.',
    },
    relatedTabs: ['solar', 'ceres', 'comparator'],
    relatedArticles: ['radiative-balance-stefan', 'greenhouse-spectroscopy'],
  },

  // 3. ATMOSPHERIC CHEMISTRY & GASES
  {
    id: 'carbon-cycle-co2',
    domainId: 'atmosphere',
    order: '03.1',
    title: 'Cycle du carbone, puits naturels & persistance du CO₂',
    titleEn: 'Carbon Cycle, Natural Sinks & CO₂ Persistence',
    subtitle: 'Distinguer les grands flux saisonniers naturels de la perturbation géologique lente.',
    subtitleEn: 'Distinguishing massive seasonal natural fluxes from the slow geological perturbation.',
    summary:
      'La végétation et les océans échangent chaque année ~200 GtC avec l’atmosphère à l’équilibre, mais les combustibles fossiles ajoutent ~10 GtC/an dont ~45 % s’accumulent dans l’air pendant des siècles à des millénaires.',
    summaryEn:
      'Vegetation and oceans naturally exchange ~200 GtC/yr in balance, but fossil carbon adds ~10 GtC/yr, roughly 45% of which accumulates in air for centuries to millennia.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Flux bruts vs bilan net : la courbe de Keeling',
        headingEn: 'Gross fluxes vs. net budget: the Keeling Curve',
        body: 'Sur la courbe de Mauna Loa, l’oscillation annuelle en dents de scie (~6 ppm) reflète la respiration saisonnière de la biosphère boréale (absorption au printemps/été nord, relargage en automne/hiver). La pente moyenne ascendante (+2,4 ppm/an) mesure quant à elle l’apport net du carbone fossile que les puits océaniques et terrestres ne peuvent absorber entièrement.',
        bodyEn: 'On the Mauna Loa record, the ~6 ppm seasonal sawtooth reflects northern hemisphere plant uptake in spring/summer and decay in autumn/winter. The steady upward slope (+2.4 ppm/yr) tracks net fossil carbon input that land and ocean sinks only partially absorb.',
      },
      {
        heading: 'Pourquoi le CO₂ reste-t-il si longtemps ?',
        headingEn: 'Why does CO₂ persist for centuries?',
        body: 'Bien qu’une molécule individuelle de CO₂ s’échange avec l’océan de surface en ~5 ans, la capacité tampon de l’océan superficiel (facteur de Revelle) est limitée. Éliminer totalement un surplus de CO₂ exige le mélange avec l’océan profond et l’altération lente des roches silicatées sur plusieurs milliers d’années.',
        bodyEn: 'While an individual CO₂ molecule exchanges with surface seawater in ~5 years, surface-ocean buffering capacity (Revelle factor) is limited. Permanently removing excess CO₂ requires deep-ocean mixing and silicate rock weathering over millennia.',
      },
    ],
    keyFigures: [
      { value: '~425 ppm', label: 'Concentration moyenne récente à Mauna Loa', labelEn: 'Recent mean concentration at Mauna Loa' },
      { value: '~45 %', label: 'Fraction aéroportée restant dans l’atmosphère', labelEn: 'Airborne fraction remaining in air' },
    ],
    misconception: {
      myth: '« Les émissions naturelles de la biosphère et des océans étant énormes, l’apport humain est négligeable. »',
      mythEn: '"Because natural ocean and plant carbon fluxes are huge, human emissions are negligible."',
      reality: 'Avant l’ère industrielle, les flux naturels entrants et sortants s’annulaient (280 ppm stables pendant 10 000 ans). Comme sur un compte bancaire équilibré, un dépôt supplémentaire continu de 5 % par an fait grimper le solde inexorablement.',
      realityEn: 'Pre-industrial natural fluxes balanced out (280 ppm steady for 10,000 years). Just like an unbalanced budget, adding a continuous 5% annual surplus drives the total reservoir steadily upward.',
    },
    relatedTabs: ['co2', 'comparator'],
    relatedArticles: ['methane-n2o-aggi', 'ice-cores-paleo'],
  },
  {
    id: 'methane-n2o-aggi',
    domainId: 'atmosphere',
    order: '03.2',
    title: 'Méthane (CH₄), protoxyde d’azote (N₂O) & indice AGGI',
    titleEn: 'Methane (CH₄), Nitrous Oxide (N₂O) & the AGGI Index',
    subtitle: 'Comparer des gaz aux durées de vie et pouvoirs radiatifs très contrastés.',
    subtitleEn: 'Comparing greenhouse gases with sharply contrasting lifetimes and radiative efficiencies.',
    summary:
      'Si le CO₂ domine le forçage sur le long terme, le méthane (durée de vie ~12 ans, fort potentiel à 20 ans) et le N₂O (~114 ans) représentent ensemble près d’un tiers du forçage anthropique direct suivi par l’indice NOAA AGGI.',
    summaryEn:
      'While CO₂ dominates long-term forcing, methane (~12-year lifetime, high 20-year potency) and nitrous oxide (~114-year lifetime) together account for nearly a third of direct radiative forcing tracked by NOAA’s AGGI.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Durée de vie atmosphérique et PRG20 vs PRG100',
        headingEn: 'Atmospheric lifetime and GWP20 vs. GWP100',
        body: 'Le méthane est détruit par les radicaux hydroxyles (OH) en ~11,8 ans, ce qui fait baisser rapidement sa concentration si ses émissions diminuent. Mais par molécule, il absorbe bien plus fortement l’infrarouge que le CO₂ (PRG20 ≈ 84, PRG100 ≈ 28). Le protoxyde d’azote N₂O, issu notamment de la volatilisation des engrais azotés, persiste plus d’un siècle (PRG100 ≈ 273).',
        bodyEn: 'Methane is oxidized by hydroxyl radicals (OH) in ~11.8 years, meaning rapid emission cuts yield quick concentration drops. Per molecule, however, it traps far more infrared heat than CO₂ (GWP20 ≈ 84, GWP100 ≈ 28). Nitrous oxide (N₂O) persists over a century with GWP100 ≈ 273.',
      },
    ],
    keyFigures: [
      { value: '~11,8 ans', label: 'Durée de vie atmosphérique du méthane (CH₄)', labelEn: 'Atmospheric lifetime of methane (CH₄)' },
      { value: '1,51+', label: 'Indice NOAA AGGI (base 1,000 en 1990)', labelEn: 'NOAA AGGI index (1990 = 1.000)' },
    ],
    misconception: {
      myth: '« Seul le CO₂ compte dans l’effet de serre anthropique. »',
      mythEn: '"CO₂ is the only greenhouse gas that matters."',
      reality: 'Selon l’indice NOAA AGGI, les gaz hors-CO₂ (CH₄, N₂O et halocarbures) génèrent environ un tiers du forçage radiatif cumulé ; réduire le méthane offre le levier le plus rapide pour freiner le réchauffement à court terme.',
      realityEn: 'According to NOAA’s AGGI, non-CO₂ gases (CH₄, N₂O, halocarbons) contribute roughly one third of total forcing; cutting methane delivers the fastest near-term cooling relief.',
    },
    relatedTabs: ['co2', 'comparator'],
    relatedArticles: ['carbon-cycle-co2', 'greenhouse-spectroscopy'],
  },
  {
    id: 'water-vapor-aerosols',
    domainId: 'atmosphere',
    order: '03.3',
    title: 'Vapeur d’eau (H₂O) & paradoxe des aérosols troposphériques',
    titleEn: 'Water Vapor (H₂O) & the Tropospheric Aerosol Paradox',
    subtitle: 'Pourquoi la vapeur d’eau est un amplificateur passif et pourquoi les aérosols polluants masquent une part du réchauffement.',
    subtitleEn: 'Why water vapor acts as a passive amplifier while pollutant aerosols mask part of current warming.',
    summary:
      'La vapeur d’eau est le premier gaz à effet de serre en volume mais condense en ~9 jours (loi de Clausius-Clapeyron : +7 % par °C). À l’opposé, les aérosols sulfatés troposphériques refroidissent temporairement le climat (~−1,1 W/m²).',
    summaryEn:
      'Water vapor is the largest natural greenhouse gas yet precipitates out in ~9 days (Clausius-Clapeyron: +7% per °C). Conversely, tropospheric sulfate aerosols temporarily cool the climate (~−1.1 W/m²).',
    readingMinutes: 5,
    sections: [
      {
        heading: 'La vapeur d’eau suit la température, elle ne la pilote pas',
        headingEn: 'Water vapor follows temperature; it does not drive it',
        body: 'Si l’on injecte brutalement de l’humidité dans l’air, celle-ci retombe en pluie ou en neige en moins de deux semaines. La quantité maximale de vapeur d’eau que l’air peut contenir dépend exponentiellement de la température (Clausius-Clapeyron). Ce sont donc les gaz persistants (CO₂) qui élèvent la température de base, déclenchant davantage de vapeur d’eau qui double ensuite le réchauffement initial.',
        bodyEn: 'Injecting excess water vapor into the atmosphere simply produces rain or snow within two weeks. Saturation vapor pressure rises exponentially with air temperature (Clausius-Clapeyron). Long-lived gases (CO₂) set the baseline warming, allowing air to hold more humidity and roughly doubling the initial warming.',
      },
      {
        heading: 'L’effet Twomey et le démasquage lors de la dépollution',
        headingEn: 'The Twomey effect and unmasking during clean-air policies',
        body: 'Les particules sulfatées issues des combustibles soufrés (charbon, fioul lourd maritime) diffusent la lumière solaire et multiplient les gouttelettes nuageuses, augmentant l’albédo des nuages (effet Twomey). Moins de soufre améliore la santé publique mais dissipe cet effet parasol en une semaine (norme maritime OMI 2020), révélant le réchauffement sous-jacent des gaz à effet de serre.',
        bodyEn: 'Sulfate particles from sulfur-rich fuels scatter sunlight and nucleate smaller, brighter cloud droplets (Twomey effect). Cutting sulfur pollution saves lives but removes this 1-week sunshade (e.g., IMO 2020 shipping rule), unmasking latent greenhouse warming.',
      },
    ],
    formula: {
      expression: 'de_s / e_s ≈ +7 % par °C  (Clausius-Clapeyron)',
      label: 'Capacité hygrométrique de l’air',
      labelEn: 'Clausius-Clapeyron humidity scaling',
      explanation: 'Une atmosphère plus chaude d’1 °C peut contenir ~7 % de vapeur d’eau supplémentaire.',
      explanationEn: 'Each +1 °C of atmospheric warming raises saturation water vapor capacity by ~7%.',
    },
    keyFigures: [
      { value: '~9 jours', label: 'Temps de résidence de la vapeur d’eau', labelEn: 'Atmospheric residence time of H₂O' },
      { value: '~−1,1 W/m²', label: 'Forçage refroidissant total des aérosols', labelEn: 'Total cooling forcing from aerosols' },
    ],
    misconception: {
      myth: '« Puisque la vapeur d’eau cause 60 % de l’effet de serre naturel, le CO₂ n’a qu’un rôle marginal. »',
      mythEn: '"Because water vapor drives 60% of the natural greenhouse effect, CO₂ has little impact."',
      reality: 'Sans CO₂ ni gaz non condensables pour maintenir la température au-dessus du point de congélation, la vapeur d’eau précipiterait et la Terre gèlerait. Le CO₂ joue le rôle de bouton de réglage ; la vapeur d’eau est l’amplificateur qui suit.',
      realityEn: 'Without non-condensable CO₂ keeping the planet above freezing, water vapor would condense out and Earth would freeze. CO₂ sets the thermostat; water vapor amplifies it.',
    },
    relatedTabs: ['aerosols', 'co2'],
    relatedArticles: ['greenhouse-spectroscopy', 'equilibrium-climate-sensitivity'],
  },

  // 4. OCEANS & CRYOSPHERE
  {
    id: 'ocean-heat-inertia',
    domainId: 'oceans_cryosphere',
    order: '04.1',
    title: 'Contenu thermique océanique & inertie du climat',
    titleEn: 'Ocean Heat Content (OHC) & Thermal Inertia',
    subtitle: 'Pourquoi les océans jouent le rôle de volant thermique planétaire sur plusieurs siècles.',
    subtitleEn: 'Why the global oceans act as Earth’s multi-century thermal flywheel.',
    summary:
      'Avec une chaleur massique quatre fois supérieure à celle de l’air et une masse 260 fois plus grande, les océans absorbent environ 91 % de l’excédent d’énergie terrestre, mesuré en Zettajoules (10²¹ J) par le réseau Argo.',
    summaryEn:
      'With four times air’s specific heat and 260 times its mass, oceans absorb roughly 91% of Earth’s excess energy—tracked in Zettajoules (10²¹ J) by Argo floats.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Lire l’énergie accumulée en Zettajoules',
        headingEn: 'Measuring heat storage in Zettajoules',
        body: 'Avant les années 2000, seules les lignes de navigation mesuraient l’océan superficiel (XBT). Depuis le déploiement de près de 4 000 flotteurs autonomes Argo plongeant jusqu’à 2 000 mètres tous les 10 jours, l’accumulation continue de chaleur (~+10 à +15 ZJ/an récemment) constitue la preuve directe la plus stable du réchauffement, quasiment insensible à la météo.',
        bodyEn: 'Before 2000, ocean temperature relied on shipping-lane probes. Since the deployment of ~4,000 autonomous Argo floats profiling down to 2,000 m every 10 days, continuous OHC accumulation (~+10 to +15 ZJ/yr recently) provides the steadiest direct measure of global warming, largely immune to surface weather noise.',
      },
    ],
    keyFigures: [
      { value: '1 ZJ = 10²¹ J', label: 'Unité du contenu thermique océanique', labelEn: 'Ocean heat content unit' },
      { value: '~4 000', label: 'Flotteurs autonomes du réseau mondial Argo', labelEn: 'Autonomous Argo profiling floats' },
    ],
    misconception: {
      myth: '« Si la température de l’air stagne un ou deux ans, la planète cesse d’accumuler de la chaleur. »',
      mythEn: '"If surface air temperature pauses for a year or two, Earth stops gaining heat."',
      reality: 'Lors des années La Niña, l’air de surface se rafraîchit momentanément mais l’énergie continue d’entrer dans les couches profondes de l’océan.',
      realityEn: 'During La Niña years, surface air cools briefly while excess heat continues sinking into subsurface ocean layers.',
    },
    relatedTabs: ['ocean', 'ceres'],
    relatedArticles: ['coupled-climate-system', 'amoc-sea-level'],
  },
  {
    id: 'amoc-sea-level',
    domainId: 'oceans_cryosphere',
    order: '04.2',
    title: 'Circulation thermohaline (AMOC) & élévation du niveau marin',
    titleEn: 'Thermohaline Circulation (AMOC) & Sea-Level Rise',
    subtitle: 'Courants profonds gouvernés par température et salinité, dilatation thermique et fonte glaciaire.',
    subtitleEn: 'Deep currents driven by temperature and salinity, thermal expansion, and ice-sheet melt.',
    summary:
      'Les eaux chaudes de surface se refroidissent et deviennent plus denses en Atlantique Nord, plongeant vers les abysses (AMOC). Parallèlement, le réchauffement océanique dilate l’eau et la fonte des glaces continentales élève le niveau moyen des mers.',
    summaryEn:
      'Warm surface waters cool and grow denser in the North Atlantic, sinking into the abyss (AMOC). Meanwhile, ocean warming expands seawater volume and land-ice melt raises global mean sea level.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Moteur de la circulation de retournement atlantique',
        headingEn: 'How the Atlantic Meridional Overturning Circulation works',
        body: 'L’évaporation rend l’Atlantique subtropical plus salé. Transportée vers les hautes latitudes par le Gulf Stream et la dérive nord-atlantique, cette eau cède sa chaleur à l’atmosphère européenne puis plonge dans les mers nordiques pour revenir vers le sud en profondeur. Un apport massif d’eau douce issue du Groenland peut réduire cette densité et ralentir la pompe.',
        bodyEn: 'Evaporation makes the subtropical Atlantic saltier. Carried northward by the Gulf Stream and North Atlantic Drift, this water releases heat to Europe, turns dense in polar seas, and sinks southward along the seafloor. Excess freshwater melt from Greenland can lower surface density and weaken this overturning.',
      },
      {
        heading: 'Deux sources distinctes pour la montée des océans',
        headingEn: 'Two distinct contributions to sea-level rise',
        body: 'La fonte de la banquise flottante ne fait pas monter le niveau de la mer (principe d’Archimède). Ce sont exclusivement deux mécanismes qui élèvent les océans (~+3,7 à +4,5 mm/an actuellement) : la dilatation thermique de l’eau qui chauffe (effets stériques) et l’apport d’eau douce provenant des glaciers de montagne, du Groenland et de l’Antarctique.',
        bodyEn: 'Melting floating sea ice does not raise sea level (Archimedes’ principle). Global sea-level rise (~+3.7 to +4.5 mm/yr recently) comes from two sources: thermal expansion of warming seawater and added freshwater from mountain glaciers, Greenland, and Antarctica.',
      },
    ],
    keyFigures: [
      { value: '~+4,2 mm/an', label: 'Vitesse actuelle mesurée par altimétrie spatiale', labelEn: 'Current rate measured by satellite altimetry' },
      { value: '+20 cm+', label: 'Hausse moyenne globale depuis 1900', labelEn: 'Global mean rise since 1900' },
    ],
    misconception: {
      myth: '« La fonte de la banquise arctique fait directement monter le niveau des mers. »',
      mythEn: '"Melting Arctic sea ice directly raises global sea level."',
      reality: 'La banquise arctique flotte déjà sur l’océan : sa fonte ne déplace pas plus d’eau. En revanche, elle accélère le réchauffement régional par baisse d’albédo, accélérant la fonte des glaciers terrestres du Groenland.',
      realityEn: 'Arctic sea ice is already floating and displaces its own water weight. However, its loss lowers regional albedo, amplifying Arctic warming and accelerating land-ice melt on Greenland.',
    },
    relatedTabs: ['ocean', 'ice', 'zonal'],
    relatedArticles: ['ocean-heat-inertia', 'sea-ice-albedo'],
  },
  {
    id: 'sea-ice-albedo',
    domainId: 'oceans_cryosphere',
    order: '04.3',
    title: 'Cryosphère, banquises polaires & rétroaction glace–albédo',
    titleEn: 'Cryosphere, Polar Sea Ice & Ice–Albedo Feedback',
    subtitle: 'Quand un miroir blanc réfléchissant laisse place à un océan sombre absorbant l’énergie.',
    subtitleEn: 'When a bright reflective mirror gives way to a dark heat-absorbing ocean surface.',
    summary:
      'La banquise couverte de neige réfléchit 70 % à 85 % du soleil (α ≈ 0,80), alors que l’eau libre absorbe plus de 90 % de l’énergie reçue (α ≈ 0,06). Chaque kilomètre carré de glace perdue amplifie l’absorption solaire régionale.',
    summaryEn:
      'Snow-covered sea ice reflects 70–85% of sunlight (α ≈ 0.80), whereas open seawater absorbs over 90% (α ≈ 0.06). Each square kilometer of lost ice amplifies regional solar heating.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Contraste géographique Arctique vs Antarctique',
        headingEn: 'Geographical contrast: Arctic vs. Antarctic',
        body: 'L’Arctique est un océan quasi fermé entouré de continents : sa banquise pluriannuelle régresse d’environ −12 % par décennie au minimum de septembre. L’Antarctique est un continent montagneux entouré d’un océan ouvert soumis à des vents circumpolaires puissants : sa banquise saisonnière varie fortement d’une année à l’autre mais a connu des minima records depuis 2016–2023.',
        bodyEn: 'The Arctic is a semi-enclosed ocean surrounded by continents, losing ~−12% of September sea-ice extent per decade. Antarctica is an elevated continent surrounded by open ocean and strong circumpolar winds, showing higher interannual variability with record lows occurring since 2016–2023.',
      },
    ],
    keyFigures: [
      { value: '0,70–0,85', label: 'Albédo typique de la banquise enneigée', labelEn: 'Typical albedo of snow-covered sea ice' },
      { value: '~0,06', label: 'Albédo de l’océan libre sombre', labelEn: 'Albedo of dark open ocean water' },
    ],
    misconception: {
      myth: '« La perte de banquise arctique est compensée par la banquise antarctique. »',
      mythEn: '"Arctic sea-ice loss is offset by Antarctic sea-ice growth."',
      reality: 'Au niveau planétaire combiné, l’étendue totale de glace de mer a nettement diminué depuis le début des observations satellites (1979), surtout depuis les reculs récents en Antarctique.',
      realityEn: 'Combined global sea-ice extent has declined significantly since satellite monitoring began in 1979, especially following recent Antarctic lows.',
    },
    relatedTabs: ['ice', 'zonal', 'ceres'],
    relatedArticles: ['amoc-sea-level', 'arctic-amplification'],
  },

  // 5. FEEDBACKS & SENSITIVITY
  {
    id: 'equilibrium-climate-sensitivity',
    domainId: 'feedbacks',
    order: '05.1',
    title: 'Sensibilité climatique à l’équilibre (ECS) et réponse transitoire (TCR)',
    titleEn: 'Equilibrium Climate Sensitivity (ECS) & Transient Response (TCR)',
    subtitle: 'Combien de degrés pour un doublement du CO₂ avec et sans inertie océanique.',
    subtitleEn: 'How much warming follows a doubling of CO₂ with and without full ocean equilibration.',
    summary:
      'Un doublement du CO₂ produit +3,7 W/m², soit ~+1,1 °C par effet radiatif pur seul ; mais les rétroactions rapides (vapeur d’eau, albédo, nuages) portent la sensibilité finale à l’équilibre (ECS) autour de 2,5 à 4,0 °C (meilleure estimation ~3,0 °C).',
    summaryEn:
      'Doubling CO₂ imposes +3.7 W/m², causing ~+1.1 °C from radiative physics alone; fast feedbacks (water vapor, albedo, clouds) amplify final Equilibrium Climate Sensitivity (ECS) to roughly 2.5–4.0 °C (best estimate ~3.0 °C).',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Réponse de Planck contre rétroactions nettes',
        headingEn: 'Planck response vs. net feedback parameter',
        body: 'Si la Terre se réchauffait sans changer son humidité, sa couverture nuageuse ni ses glaces, elle évacuerait l’excédent d’énergie très efficacement (paramètre de Planck λ₀ ≈ −3,2 W/m²/K), limitant le réchauffement à +1,15 °C par doublement du CO₂. L’addition de la vapeur d’eau (+1,8 W/m²/K), de l’albédo (+0,35) et des nuages (+0,4) réduit la capacité de refroidissement nette à λ ≈ −1,2 W/m²/K.',
        bodyEn: 'If Earth warmed with fixed humidity, clouds, and ice, it would shed excess heat efficiently (Planck feedback λ₀ ≈ −3.2 W/m²/K), limiting 2×CO₂ warming to +1.15 °C. Positive feedbacks from water vapor (+1.8 W/m²/K), albedo (+0.35), and clouds (+0.4) reduce net damping to λ ≈ −1.2 W/m²/K.',
      },
      {
        heading: 'Pourquoi TCR < ECS à l’échelle humaine',
        headingEn: 'Why Transient Climate Response (TCR) is lower than ECS',
        body: 'Pendant que le CO₂ augmente, l’océan profond froid absorbe une partie de la chaleur, freinant temporairement la hausse de l’air en surface. On appelle Réponse Climatique Transitoire (TCR ≈ 1,8 °C) le réchauffement constaté au moment précis où le CO₂ atteint 2×C₀ ; l’ECS (~3,0 °C) n’est atteinte qu’après plusieurs siècles d’équilibrage océanique.',
        bodyEn: 'While CO₂ rises, the cold deep ocean absorbs heat and delays surface warming. Transient Climate Response (TCR ≈ 1.8 °C) is the warming at the moment CO₂ hits 2×C₀; full ECS (~3.0 °C) unfolds over centuries as oceans equilibrate.',
      },
    ],
    formula: {
      expression: 'ECS = − ΔF₂ₓ / λ_net  ≈  3,7 / 1,23  ≈  3,0 °C',
      label: 'Relation forçage–rétroaction (Gregory)',
      labelEn: 'Forcing–feedback budget (Gregory)',
      explanation: 'Le réchauffement final est proportionnel au forçage et inversement proportionnel au paramètre d’amortissement λ.',
      explanationEn: 'Final warming equals radiative forcing divided by the net climate damping parameter λ.',
    },
    keyFigures: [
      { value: '~+1,15 °C', label: 'Réchauffement sans aucune rétroaction (Planck)', labelEn: 'No-feedback Planck warming (2×CO₂)' },
      { value: '~1,8 °C', label: 'Réponse transitoire (TCR)', labelEn: 'Transient Climate Response (TCR)' },
      { value: '~3,0 °C', label: 'Sensibilité à l’équilibre (ECS, 2,5–4 °C)', labelEn: 'Equilibrium Sensitivity (ECS, 2.5–4 °C)' },
    ],
    misconception: {
      myth: '« La sensibilité climatique provient uniquement de modèles informatiques spéculatifs. »',
      mythEn: '"Climate sensitivity is only an unproven guess from computer models."',
      reality: 'Les bornes actuelles de l’ECS (2,5–4,0 °C, GIEC AR6) convergent indépendamment à partir de trois sources empiriques : le bilan énergétique instrumental depuis 1850, les paléoclimats glaciaires/chauds et les contraintes de processus physiques.',
      realityEn: 'Current ECS constraints (2.5–4.0 °C, IPCC AR6) converge independently from three evidence lines: historical energy-budget observations since 1850, paleoclimate archives, and process physics.',
    },
    relatedTabs: ['ceres', 'temperature', 'co2'],
    relatedArticles: ['water-vapor-aerosols', 'arctic-amplification'],
  },
  {
    id: 'arctic-amplification',
    domainId: 'feedbacks',
    order: '05.2',
    title: 'Amplification polaire, pergélisol & rétroaction des nuages',
    titleEn: 'Polar Amplification, Permafrost & Cloud Feedbacks',
    subtitle: 'Pourquoi les hautes latitudes nord se réchauffent 3 à 4 fois plus vite que la moyenne du globe.',
    subtitleEn: 'Why northern high latitudes warm 3 to 4 times faster than the global average.',
    summary:
      'L’amplification arctique associe baisse de l’albédo de la banquise, inversion thermique de basse altitude (lapse-rate) et transport d’humidité ; elle menace le pergélisol riche en carbone organique gelé.',
    summaryEn:
      'Arctic amplification combines sea-ice albedo loss, shallow temperature inversions (lapse-rate feedback), and moisture transport—thawing carbon-rich permafrost.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Au-delà du seul albédo : le gradient vertical (lapse-rate)',
        headingEn: 'Beyond albedo: the polar lapse-rate feedback',
        body: 'Aux tropiques, la convection profonde redistribue rapidement le surplus de chaleur vers la haute troposphère, qui rayonne facilement vers l’espace (rétroaction négative). En Arctique, l’air froid et stable forme une inversion près du sol : la chaleur reste piégée dans les tout premiers centaines de mètres, élevant fortement la température de surface.',
        bodyEn: 'In the tropics, deep convection vents excess heat to the upper troposphere where it radiates easily to space (negative feedback). In the Arctic, cold stratified air traps heat close to the ground, magnifying surface temperature rise.',
      },
      {
        heading: 'Le réservoir de carbone du pergélisol (permafrost)',
        headingEn: 'The permafrost carbon reservoir',
        body: 'Les sols gelés en permanence de l’hémisphère Nord renferment environ 1 500 à 1 700 Gt de carbone organique — près du double du carbone contenu aujourd’hui dans l’atmosphère. Leur dégel progressif libère du CO₂ et du CH₄ microbiens, ajoutant une rétroaction biogéochimique amplificatrice graduelle.',
        bodyEn: 'Permanently frozen northern soils hold roughly 1,500–1,700 Gt of organic carbon—nearly twice the carbon currently in the atmosphere. Thawing soils release microbial CO₂ and CH₄, adding a gradual amplifying biogeochemical feedback.',
      },
    ],
    keyFigures: [
      { value: '3× à 4×', label: 'Rythme de réchauffement arctique vs globe', labelEn: 'Arctic warming rate vs. global mean' },
      { value: '~1 600 GtC', label: 'Carbone organique stocké dans le pergélisol', labelEn: 'Organic carbon stored in permafrost' },
    ],
    misconception: {
      myth: '« Si l’Arctique fond, les pôles s’équilibrent simplement avec l’équateur sans conséquence globale. »',
      mythEn: '"Arctic warming only matters locally near the North Pole."',
      reality: 'La réduction du gradient thermique entre pôle et équateur modifie la dynamique du courant-jet (jet stream), l’albédo planétaire et la stabilité des calottes du Groenland.',
      realityEn: 'Reducing the pole-to-equator temperature gradient alters jet-stream behavior, lowers planetary albedo, and accelerates Greenland ice-sheet mass loss.',
    },
    relatedTabs: ['zonal', 'ice'],
    relatedArticles: ['sea-ice-albedo', 'equilibrium-climate-sensitivity'],
  },
  {
    id: 'tipping-points',
    domainId: 'feedbacks',
    order: '05.3',
    title: 'Inerties longues & seuils de bascule (Tipping Points)',
    titleEn: 'Long-Term Inertias & Climate Tipping Elements',
    subtitle: 'Comprendre les transitions non linéaires dans les calottes glaciaires, courants et écosystèmes.',
    subtitleEn: 'Understanding nonlinear thresholds in ice sheets, ocean circulation, and ecosystems.',
    summary:
      'Certains sous-systèmes (calotte du Groenland, Antarctique de l’Ouest, AMOC, forêt amazonienne) possèdent des seuils au-delà desquels une boucle d’auto-entretien rend la dérive difficilement réversible à l’échelle humaine.',
    summaryEn:
      'Specific climate subsystems (Greenland & West Antarctic ice sheets, AMOC, Amazon rainforest) exhibit thresholds beyond which self-reinforcing loops drive transitions hard to reverse on human timescales.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Instabilité altitude–bilan de masse des inlandsis',
        headingEn: 'Ice-sheet elevation–mass balance instability',
        body: 'Une calotte de 3 km d’épaisseur maintient son sommet dans un air très froid. À mesure qu’elle s’amincit par la fonte, sa surface descend vers des couches atmosphériques plus basses et plus chaudes, ce qui accélère encore sa fonte de manière irréversible sur plusieurs siècles même si la température mondiale se stabilisait.',
        bodyEn: 'A 3-km thick ice sheet keeps its summit in cold high-altitude air. As melting lowers its surface into warmer air layers, melting accelerates irreversibly over centuries even if global temperature stabilizes.',
      },
    ],
    keyFigures: [
      { value: '~+7 m', label: 'Équivalent niveau marin de la calotte du Groenland', labelEn: 'Sea-level equivalent of Greenland ice sheet' },
      { value: 'Siècles', label: 'Échelle de temps d’ajustement des calottes', labelEn: 'Adjustment timescale of major ice sheets' },
    ],
    misconception: {
      myth: '« Un point de bascule signifie un basculement brutal complet du jour au lendemain comme au cinéma. »',
      mythEn: '"A climate tipping point means an overnight Hollywood-style catastrophe."',
      reality: 'En physique des systèmes dynamiques, franchir un seuil déclenche un engagement irréversible dont le déploiement complet (fonte d’une calotte, réorganisation océanique) s’étale sur des décennies à des millénaires.',
      realityEn: 'In dynamical systems physics, crossing a threshold initiates a self-sustaining shift whose full unfolding spans decades to millennia.',
    },
    relatedTabs: ['ice', 'ocean', 'zonal'],
    relatedArticles: ['amoc-sea-level', 'arctic-amplification'],
  },

  // 6. PALEOCLIMATE & FORCINGS
  {
    id: 'ice-cores-paleo',
    domainId: 'paleoclimate',
    order: '06.1',
    title: 'Carottes glaciaires, isotopes (δ¹⁸O) & archives du passé',
    titleEn: 'Ice Cores, Oxygen Isotopes (δ¹⁸O) & Past Archives',
    subtitle: 'Comment la glace antarctique conserve à la fois la température passée et des bulles d’air fossile.',
    subtitleEn: 'How Antarctic ice preserves both ancient temperatures and trapped fossil air bubbles.',
    summary:
      'Les forages EPICA Dome C et Vostok en Antarctique reconstituent 800 000 ans de climat grâce au fractionnement isotopique de l’eau (δD, δ¹⁸O) et à l’analyse directe de l’air emprisonné dans les bulles de glace.',
    summaryEn:
      'EPICA Dome C and Vostok Antarctic ice cores reconstruct 800,000 years of climate from water isotope ratios (δD, δ¹⁸O) and direct measurements of fossil air bubbles.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'Thermomètre isotopique et capsules temporelles d’air',
        headingEn: 'Isotopic thermometer and fossil air capsules',
        body: 'Les molécules d’eau contenant un isotope lourd (¹⁸O ou deutérium ²H) condensent plus vite lors du refroidissement entre les tropiques et les pôles. Plus la neige antarctique est appauvrie en isotopes lourds, plus la température était froide lors de la chute de neige. Parallèlement, la neige tassée en névé piège des bulles d’air pur donnant directement la teneur ancienne en CO₂ et CH₄.',
        bodyEn: 'Water molecules containing heavy isotopes (¹⁸O or deuterium ²H) condense earlier as air cools toward the poles. More depleted heavy isotopes in Antarctic snow indicate colder temperatures during snowfall. Meanwhile, compacted snow traps fossil air bubbles providing direct ancient CO₂ and CH₄ concentrations.',
      },
    ],
    keyFigures: [
      { value: '800 000 ans', label: 'Archive continue de la carotte EPICA Dome C', labelEn: 'Continuous record of EPICA Dome C' },
      { value: '180–280 ppm', label: 'Plage naturelle du CO₂ glaciaire–interglaciaire', labelEn: 'Natural glacial–interglacial CO₂ range' },
    ],
    misconception: {
      myth: '« Dans les carottes glaciaires, la température augmente parfois avant le CO₂, donc le CO₂ ne peut pas réchauffer la Terre. »',
      mythEn: '"Because ice cores show temperature sometimes rises before CO₂, CO₂ cannot warm Earth."',
      reality: 'Lors des déglaciations passées, le déclencheur initial était orbital (cycles de Milankovitch) ; le léger réchauffement océanique initial libérait alors du CO₂ qui amplifiait et généralisait ensuite 90 % du basculement planétaire entre âge glaciaire et interglaciaire.',
      realityEn: 'Past deglaciations were initiated by Milankovitch orbital shifts; initial ocean warming released CO₂, which then amplified and drove most of the global transition from ice age to interglacial.',
    },
    relatedTabs: ['co2', 'temperature', 'guide'],
    relatedArticles: ['milankovitch-cycles', 'carbon-cycle-co2'],
  },
  {
    id: 'milankovitch-cycles',
    domainId: 'paleoclimate',
    order: '06.2',
    title: 'Cycles astronomiques de Milankovitch & âges glaciaires',
    titleEn: 'Milankovitch Orbital Cycles & Ice Ages',
    subtitle: 'Excentricité, obliquité et précession modulent la répartition saisonnière et latitudinale du Soleil.',
    subtitleEn: 'Eccentricity, obliquity, and precession modulate seasonal high-latitude sunlight.',
    summary:
      'Les perturbations gravitationnelles des planètes modifient lentement l’orbite et l’inclinaison de la Terre selon trois fréquences (100 ka, 41 ka, 23 ka), gouvernant l’entrée et la sortie des périodes glaciaires du Quaternaire.',
    summaryEn:
      'Planetary gravitational pulls slowly vary Earth’s orbit and axial tilt across three frequencies (100 kyr, 41 kyr, 23 kyr), pacing Quaternary glacial–interglacial cycles.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Trois paramètres orbitaux clés',
        headingEn: 'Three key orbital parameters',
        body: '1) L’excentricité (~100 000 et 405 000 ans) étire légèrement l’ellipse orbitale ; 2) L’obliquité (~41 000 ans) fait varier l’inclinaison de l’axe terrestre entre 22,1° et 24,5°, modulant le contraste des saisons ; 3) La précession des équinoxes (~21 000–23 000 ans) détermine quelle saison coïncide avec le périhélie. Lorsque l’insolation d’été à 65°N baisse, la neige ne fond plus totalement et une calotte croît.',
        bodyEn: '1) Eccentricity (~100 kyr & 405 kyr) stretches the orbital ellipse; 2) Obliquity (~41 kyr) tilts Earth’s axis between 22.1° and 24.5°, altering seasonal contrast; 3) Precession (~21–23 kyr) shifts which season occurs at perihelion. Reduced 65°N summer sunlight allows snow to survive year-round and grow ice sheets.',
      },
    ],
    keyFigures: [
      { value: '100 000 ans', label: 'Cycle principal d’excentricité orbitale', labelEn: 'Primary orbital eccentricity cycle' },
      { value: '41 000 ans', label: 'Cycle d’inclinaison axiale (obliquité)', labelEn: 'Axial tilt (obliquity) cycle' },
      { value: '23 000 ans', label: 'Cycle de précession des équinoxes', labelEn: 'Precession of the equinoxes cycle' },
    ],
    misconception: {
      myth: '« Le réchauffement actuel est simplement la poursuite d’un cycle astronomique de Milankovitch. »',
      mythEn: '"Current warming is just the continuation of a Milankovitch orbital cycle."',
      reality: 'Les paramètres orbitaux varient à l’échelle de millénaires et placent en réalité la Terre dans une phase de très lent refroidissement naturel à long terme entamée il y a ~6 000 ans, inversée brutalement par les émissions récentes.',
      realityEn: 'Orbital geometry changes over millennia and currently favors a very gradual cooling trend that began ~6,000 years ago—sharply reversed by recent industrial emissions.',
    },
    relatedTabs: ['solar', 'temperature'],
    relatedArticles: ['ice-cores-paleo', 'radiative-forcing-eei'],
  },
  {
    id: 'volcanism-saod',
    domainId: 'paleoclimate',
    order: '06.3',
    title: 'Volcanisme explosif, dioxyde de soufre & aérosols stratosphériques',
    titleEn: 'Explosive Volcanism, Sulfur Dioxide & Stratospheric Aerosols',
    subtitle: 'Pourquoi les éruptions majeures refroidissent la surface pendant 1 à 3 ans avant de disparaître.',
    subtitleEn: 'Why major eruptions cool Earth’s surface for 1 to 3 years before settling out.',
    summary:
      'Seules les éruptions injectant du SO₂ au-dessus de la tropopause (> 15 km) créent un voile de gouttelettes d’acide sulfurique (H₂SO₄) durable qui réfléchit le soleil pendant 12 à 36 mois (ex. Pinatubo 1991 : ~−0,4 °C).',
    summaryEn:
      'Only eruptions injecting SO₂ above the tropopause (> 15 km) form a persistent stratospheric veil of sulfuric acid (H₂SO₄) droplets reflecting sunlight for 12–36 months (e.g., Pinatubo 1991: ~−0.4 °C).',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Cendres éphémères contre soufre stratosphérique',
        headingEn: 'Short-lived ash vs. stratospheric sulfur',
        body: 'Les cendres silicatées retombent en quelques jours sous l’effet de la gravité et des pluies troposphériques. En revanche, dans la stratosphère sèche et sans pluie, le SO₂ s’oxyde en fines gouttelettes d’H₂SO₄ sub-microniques (SAOD) qui diffusent le rayonnement solaire vers l’espace pendant 1 à 3 ans avant de sédimenter.',
        bodyEn: 'Silicate ash settles within days under gravity and rainout. In the dry, rain-free stratosphere, however, SO₂ oxidizes into sub-micron H₂SO₄ droplets (SAOD) that scatter sunlight back to space for 1 to 3 years.',
      },
    ],
    keyFigures: [
      { value: '~−0,4 °C', label: 'Refroidissement global après Pinatubo (1991)', labelEn: 'Global cooling after Mt. Pinatubo (1991)' },
      { value: '1–3 ans', label: 'Durée de persistance d’un pic SAOD', labelEn: 'Persistence window of an SAOD spike' },
    ],
    misconception: {
      myth: '« Les volcans émettent plus de CO₂ que l’humanité chaque année. »',
      mythEn: '"Volcanoes emit more CO₂ each year than human activities."',
      reality: 'L’ensemble du volcanisme mondial (aérien et sous-marin) émet environ 0,2 à 0,3 Gt de CO₂ par an, soit près de 100 fois moins que les ~37 Gt de CO₂ annuelles d’origine fossile et industrielle.',
      realityEn: 'Global volcanic degassing (subaerial and submarine) releases roughly 0.2–0.3 Gt CO₂/yr—around 100 times less than the ~37 Gt CO₂/yr emitted by fossil fuel combustion and industry.',
    },
    relatedTabs: ['volcano', 'aerosols', 'temperature'],
    relatedArticles: ['water-vapor-aerosols', 'radiative-forcing-eei'],
  },

  // 7. METHODS, SATELLITES & EPISTEMOLOGY
  {
    id: 'in-situ-homogenization',
    domainId: 'methods',
    order: '07.1',
    title: 'Mesures in situ, bouées, Argo & homogénéisation',
    titleEn: 'In Situ Measurements, Buoys, Argo & Homogenization',
    subtitle: 'Corriger les changements d’instruments sans altérer le signal climatique réel.',
    subtitleEn: 'Correcting instrumental transitions without distorting the underlying climate signal.',
    summary:
      'Sur plus de 140 ans, les stations météo ont déménagé et les mesures marines sont passées des seaux en toile aux bouées dérivantes et flotteurs Argo : l’homogénéisation corrige ces ruptures documentées par comparaison entre voisins.',
    summaryEn:
      'Over 140+ years, weather stations relocated and ocean records shifted from canvas buckets to drifting buoys and Argo floats; homogenization corrects documented instrumental breaks via neighbor comparisons.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Détecter les ruptures instrumentales (Pairwise Homogenization)',
        headingEn: 'Detecting instrumental step-changes (Pairwise Homogenization)',
        body: 'Si une station passe d’un abri en bois peint à un capteur électronique ou change son heure de relevé du matin au soir, un saut artificiel brutal apparaît dans sa série alors que les dix stations voisines n’affichent aucun changement soudain. Les algorithmes d’homogénéisation (NASA, NOAA, Berkeley Earth) corrigent ces sauts instrumentaux tout en préservant les tendances régionales.',
        bodyEn: 'When a station switches from a wooden shelter to an electronic sensor or changes observation hour, an artificial step jump appears that neighboring stations do not share. Homogenization algorithms (NASA, NOAA, Berkeley Earth) adjust documented step discontinuities while preserving regional trends.',
      },
    ],
    keyFigures: [
      { value: '~26 000+', label: 'Stations terrestres intégrées (Berkeley/GHCN)', labelEn: 'Land stations integrated (Berkeley/GHCN)' },
      { value: '±0,05 °C', label: 'Incertitude récente de la moyenne globale', labelEn: 'Recent global mean uncertainty' },
    ],
    misconception: {
      myth: '« Les ajustements thermiques servent à gonfler artificiellement le réchauffement. »',
      mythEn: '"Temperature data adjustments exist to artificially inflate warming."',
      reality: 'À l’échelle globale, la principale correction (passage des mesures par seaux refroidis par évaporation dans les années 1940 aux bouées modernes) réduit en fait légèrement la pente de réchauffement mesurée par rapport aux données océaniques brutes.',
      realityEn: 'Globally, the largest adjustment—correcting evaporative cooling from 1940s canvas ship buckets compared to modern buoys—actually slightly reduces the calculated warming trend relative to raw unadjusted ocean data.',
    },
    relatedTabs: ['temperature', 'ocean', 'sources'],
    relatedArticles: ['anomalies-baselines', 'satellites-era5'],
  },
  {
    id: 'satellites-era5',
    domainId: 'methods',
    order: '07.2',
    title: 'Télédétection spatiale & réanalyses atmosphériques (ERA5)',
    titleEn: 'Satellite Remote Sensing & Atmospheric Reanalyses (ERA5)',
    subtitle: 'Comment les modèles assimilent des millions d’observations hétérogènes dans un cadre physique cohérent.',
    subtitleEn: 'How data assimilation blends millions of heterogeneous observations into a physically consistent grid.',
    summary:
      'Les satellites (CERES, micro-ondes passives NSIDC, NASA POWER) assurent une couverture polaire et océanique continue, tandis que les réanalyses (ECMWF ERA5) fusionnent observations et lois physiques sur une grille mondiale.',
    summaryEn:
      'Satellites (CERES, NSIDC passive microwave, NASA POWER) provide global polar and ocean coverage, while reanalyses (ECMWF ERA5) fuse observations with physical laws on a 3D global grid.',
    readingMinutes: 4,
    sections: [
      {
        heading: 'Qu’est-ce qu’une réanalyse comme ERA5 ?',
        headingEn: 'What is a climate reanalysis like ERA5?',
        body: 'Une réanalyse n’est ni une prévision future ni une simple interpolation : elle réutilise un modèle météorologique fixe (ECMWF IFS) pour assimiler rétrospectivement radiosondages, avions, bouées, stations et radiances satellites heure par heure depuis 1940, garantissant la conservation physique de la masse, de l’énergie et de la quantité de mouvement.',
        bodyEn: 'A reanalysis is neither a future forecast nor simple interpolation: it uses a fixed numerical weather assimilation system (ECMWF IFS) to blend historical weather balloons, aircraft, buoys, stations, and satellite radiances hour by hour since 1940 while conserving mass, energy, and momentum.',
      },
    ],
    keyFigures: [
      { value: '~31 km', label: 'Résolution horizontale de la réanalyse ERA5', labelEn: 'Horizontal grid spacing of ERA5' },
      { value: '1979+', label: 'Couverture satellitaire globale continue', labelEn: 'Continuous global satellite era' },
    ],
    misconception: {
      myth: '« Les réanalyses ERA5 sont des prédictions hypothétiques sans lien avec les mesures. »',
      mythEn: '"ERA5 reanalyses are hypothetical predictions detached from real measurements."',
      reality: 'ERA5 est contraint à chaque pas de temps (12 h) par des millions d’observations instrumentales réelles vérifiées et sert de référence mondiale en météorologie opérationnelle et climatologie.',
      realityEn: 'ERA5 is constrained every 12 hours by millions of real quality-controlled observations and serves as a global benchmark in operational meteorology and climate science.',
    },
    relatedTabs: ['zonal', 'ceres', 'power', 'ice'],
    relatedArticles: ['in-situ-homogenization', 'correlation-causation-epistemology'],
  },
  {
    id: 'correlation-causation-epistemology',
    domainId: 'methods',
    order: '07.3',
    title: 'Corrélation ≠ Causalité, incertitudes & lecture critique',
    titleEn: 'Correlation ≠ Causation, Uncertainties & Critical Reading',
    subtitle: 'Les critères physiques indispensables pour passer d’une co-évolution graphique à une explication causale.',
    subtitleEn: 'The physical criteria required to move from co-varying charts to proven physical causation.',
    summary:
      'En science du climat, un coefficient de corrélation de Pearson r élevé ne suffit jamais : il faut établir un mécanisme physique mesurable (spectroscopie), un bilan d’énergie fermé (W/m²) et des empreintes digitales distinctives.',
    summaryEn:
      'In climate science, a high Pearson correlation r is never enough on its own: causation requires a measured physical mechanism (spectroscopy), closed energy conservation (W/m²), and distinct physical fingerprints.',
    readingMinutes: 5,
    sections: [
      {
        heading: 'L’empreinte digitale (fingerprinting) stratosphérique',
        headingEn: 'Stratospheric cooling: the decisive physical fingerprint',
        body: 'Si le réchauffement actuel venait d’une hausse du Soleil, toute la colonne atmosphérique — troposphère basse ET stratosphère haute — chaufferait conjointement. Or les radiosondages et satellites observent un réchauffement net de la troposphère couplé à un refroidissement prononcé de la stratosphère : exactement l’empreinte prédite par l’effet de serre accru du CO₂ qui retient la chaleur plus bas.',
        bodyEn: 'If current warming came from a brighter Sun, the entire atmospheric column—both lower troposphere AND upper stratosphere—would warm together. Instead, weather balloons and satellites record tropospheric warming paired with marked stratospheric cooling: the exact physical fingerprint predicted by rising CO₂ trapping heat lower down.',
      },
    ],
    keyFigures: [
      { value: 'r ∈ [−1, +1]', label: 'Coefficient linéaire de Pearson (sans preuve causale)', labelEn: 'Linear Pearson r (non-causal alone)' },
      { value: 'Troposphère ↑ / Stratosphère ↓', label: 'Signature verticale distinctive des GES', labelEn: 'Distinctive GHG vertical fingerprint' },
    ],
    misconception: {
      myth: '« Deux courbes qui montent ensemble prouvent automatiquement que l’une cause l’autre. »',
      mythEn: '"Two rising curves automatically prove that one causes the other."',
      reality: 'Deux variables croissantes dans le temps peuvent être corrélées à r > 0,9 sans lien causal (corrélations fallacieuses). Seules la spectroscopie de laboratoire, la conservation énergétique et les signatures verticales permettent d’établir la causalité.',
      realityEn: 'Any two trending variables can show r > 0.9 with zero causal link (spurious correlation). Only laboratory spectroscopy, energy conservation, and vertical fingerprints establish causation.',
    },
    relatedTabs: ['comparator', 'guide', 'sources'],
    relatedArticles: ['greenhouse-spectroscopy', 'radiative-forcing-eei'],
  },
];

export const ENCYCLOPEDIA_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'albedo',
    term: 'Albédo (α)',
    termEn: 'Albedo (α)',
    symbol: 'α',
    unit: '0 → 1',
    definition: 'Fraction du rayonnement solaire incident réfléchie par une surface sans être absorbée (0,06 pour l’océan sombre, ~0,80 pour la neige fraîche, ~0,30 en moyenne pour la Terre).',
    definitionEn: 'Fraction of incoming solar radiation reflected by a surface without absorption (0.06 for dark ocean, ~0.80 for fresh snow, ~0.30 global planetary average).',
    articleId: 'sea-ice-albedo',
  },
  {
    id: 'amoc',
    term: 'AMOC (Circulation méridienne de retournement atlantique)',
    termEn: 'AMOC (Atlantic Meridional Overturning Circulation)',
    symbol: 'AMOC',
    unit: 'Sverdrup (Sv)',
    definition: 'Système de courants océaniques transportant des eaux chaudes et salées vers l’Atlantique Nord en surface et renvoyant des eaux froides et denses vers le sud en profondeur.',
    definitionEn: 'System of ocean currents transporting warm salty water northward at the surface and returning cold dense water southward at depth.',
    articleId: 'amoc-sea-level',
  },
  {
    id: 'anomaly',
    term: 'Anomalie climatique',
    termEn: 'Climate Anomaly',
    symbol: 'ΔT',
    unit: '°C ou K',
    definition: 'Écart entre la mesure observée à un instant donné et la moyenne climatologique calculée sur une période de référence fixe (ex. 1951–1980).',
    definitionEn: 'Departure of an observed measurement from the climatological average computed over a fixed reference baseline (e.g., 1951–1980).',
    articleId: 'anomalies-baselines',
  },
  {
    id: 'aod',
    term: 'Épaisseur optique des aérosols (AOD / SAOD)',
    termEn: 'Aerosol Optical Depth (AOD / SAOD)',
    symbol: 'τ (AOD)',
    unit: 'sans unité',
    definition: 'Mesure sans dimension de l’atténuation du rayonnement solaire traversant une colonne atmosphérique chargée de particules (troposphérique ou stratosphérique volcanique).',
    definitionEn: 'Dimensionless measure of sunlight attenuation through an atmospheric column containing particles (tropospheric pollution or stratospheric volcanic aerosols).',
    articleId: 'volcanism-saod',
  },
  {
    id: 'argo',
    term: 'Réseau Argo',
    termEn: 'Argo Network',
    unit: '0–2 000 m',
    definition: 'Flotte internationale d’environ 4 000 flotteurs profileurs autonomes mesurant température et salinité océaniques entre la surface et 2 000 m de profondeur.',
    definitionEn: 'International fleet of ~4,000 autonomous profiling floats measuring ocean temperature and salinity between the surface and 2,000 m depth.',
    articleId: 'ocean-heat-inertia',
  },
  {
    id: 'clausius-clapeyron',
    term: 'Relation de Clausius-Clapeyron',
    termEn: 'Clausius-Clapeyron Relation',
    unit: '~+7 % / °C',
    definition: 'Loi thermodynamique indiquant que la pression de vapeur saturante de l’eau dans l’air augmente exponentiellement d’environ 7 % par degré Celsius supplémentaire.',
    definitionEn: 'Thermodynamic law showing that saturation water vapor capacity in air rises exponentially by roughly 7% per degree Celsius of warming.',
    articleId: 'water-vapor-aerosols',
  },
  {
    id: 'ecs',
    term: 'Sensibilité climatique à l’équilibre (ECS)',
    termEn: 'Equilibrium Climate Sensitivity (ECS)',
    symbol: 'ECS',
    unit: '°C (2×CO₂)',
    definition: 'Élévation finale de la température moyenne mondiale à l’équilibre océanique complet après un doublement de la concentration en CO₂ atmosphérique (meilleure estimation ~3,0 °C).',
    definitionEn: 'Final global mean surface warming once the climate and deep oceans fully equilibrate to a doubling of atmospheric CO₂ (best estimate ~3.0 °C).',
    articleId: 'equilibrium-climate-sensitivity',
  },
  {
    id: 'eei',
    term: 'Déséquilibre énergétique terrestre (EEI)',
    termEn: 'Earth’s Energy Imbalance (EEI)',
    symbol: 'EEI',
    unit: 'W/m²',
    definition: 'Différence nette au sommet de l’atmosphère entre énergie solaire absorbée et rayonnement infrarouge réémis vers l’espace (actuellement ~+0,9 à +1,2 W/m²).',
    definitionEn: 'Net top-of-atmosphere difference between absorbed solar energy and outgoing thermal infrared radiation (currently ~+0.9 to +1.2 W/m²).',
    articleId: 'radiative-forcing-eei',
  },
  {
    id: 'enso',
    term: 'ENSO (El Niño – Oscillation Australe)',
    termEn: 'ENSO (El Niño – Southern Oscillation)',
    unit: 'cycle 2–7 ans',
    definition: 'Oscillation couplée océan–atmosphère du Pacifique tropical alternant phases chaudes (El Niño) et froides (La Niña) et modulant temporairement la température globale.',
    definitionEn: 'Coupled ocean–atmosphere oscillation in the tropical Pacific alternating warm (El Niño) and cool (La Niña) phases, temporarily modulating global temperature.',
    articleId: 'internal-variability',
  },
  {
    id: 'radiative-forcing',
    term: 'Forçage radiatif (ΔF)',
    termEn: 'Radiative Forcing (ΔF)',
    symbol: 'ΔF',
    unit: 'W/m²',
    definition: 'Perturbation du bilan énergétique au sommet de la troposphère causée par un facteur externe (GES, volcans, aérosols, variation solaire), en Watts par mètre carré.',
    definitionEn: 'Net perturbation to Earth’s energy budget at the tropopause caused by an external driver (GHGs, volcanoes, aerosols, solar output), in Watts per square meter.',
    articleId: 'radiative-forcing-eei',
  },
  {
    id: 'gwp',
    term: 'Pouvoir de Réchauffement Global (PRG / GWP)',
    termEn: 'Global Warming Potential (GWP)',
    symbol: 'PRG / GWP',
    unit: 'eq-CO₂',
    definition: 'Indice comparant l’énergie radiativement piégée par 1 kg d’un gaz donné par rapport à 1 kg de CO₂ sur un horizon temporel fixé (20 ans ou 100 ans).',
    definitionEn: 'Metric comparing cumulative radiative energy trapped by 1 kg of a given gas relative to 1 kg of CO₂ over a defined horizon (20 or 100 years).',
    articleId: 'methane-n2o-aggi',
  },
  {
    id: 'keeling-curve',
    term: 'Courbe de Keeling',
    termEn: 'Keeling Curve',
    unit: 'ppm',
    definition: 'Série instrumentale continue initiée par Charles David Keeling à Mauna Loa (Hawaï) en 1958, révélant l’oscillation saisonnière et la hausse continue du CO₂.',
    definitionEn: 'Continuous instrumental record begun by Charles David Keeling at Mauna Loa (Hawaii) in 1958, revealing seasonal breathing and long-term CO₂ growth.',
    articleId: 'carbon-cycle-co2',
  },
  {
    id: 'lapse-rate',
    term: 'Gradient thermique vertical (Lapse-rate)',
    termEn: 'Atmospheric Lapse Rate',
    symbol: 'Γ',
    unit: '°C / km',
    definition: 'Taux de décroissance de la température atmosphérique avec l’altitude (~−6,5 °C/km en moyenne dans la troposphère), clé de l’effet de serre et de l’amplification polaire.',
    definitionEn: 'Rate at which atmospheric temperature decreases with altitude (~−6.5 °C/km on average in the troposphere), central to greenhouse trapping and polar amplification.',
    articleId: 'arctic-amplification',
  },
  {
    id: 'milankovitch',
    term: 'Cycles de Milankovitch',
    termEn: 'Milankovitch Cycles',
    unit: '23k–100k ans',
    definition: 'Variations lentes de l’excentricité, de l’obliquité et de la précession de l’orbite terrestre rythmant les grandes glaciations quaternaires.',
    definitionEn: 'Slow variations in Earth’s orbital eccentricity, axial tilt (obliquity), and precession that pace Quaternary ice-age cycles.',
    articleId: 'milankovitch-cycles',
  },
  {
    id: 'ohc',
    term: 'Contenu thermique océanique (OHC)',
    termEn: 'Ocean Heat Content (OHC)',
    symbol: 'OHC',
    unit: 'Zettajoules (ZJ)',
    definition: 'Énergie thermique intégrée dans la colonne d’eau océanique (0–700 m et 0–2 000 m), absorbant plus de 90 % du déséquilibre énergétique terrestre.',
    definitionEn: 'Integrated thermal energy stored across the ocean water column (0–700 m and 0–2,000 m), absorbing over 90% of Earth’s energy imbalance.',
    articleId: 'ocean-heat-inertia',
  },
  {
    id: 'permafrost',
    term: 'Pergélisol (Permafrost)',
    termEn: 'Permafrost',
    definition: 'Sol ou sous-sol demeurant en dessous de 0 °C pendant au moins deux années consécutives, renfermant d’immenses stocks de matière organique gelée.',
    definitionEn: 'Ground or subsoil remaining below 0 °C for at least two consecutive years, locking away vast stores of frozen organic carbon.',
    articleId: 'arctic-amplification',
  },
  {
    id: 'ppm-ppb',
    term: 'ppm et ppb (Fraction molaire sèche)',
    termEn: 'ppm & ppb (Dry-Air Mole Fraction)',
    unit: '10⁻⁶ / 10⁻⁹',
    definition: 'Parties par million (1 molécule sur 10⁶ pour le CO₂) et parties par milliard (1 sur 10⁹ pour CH₄ et N₂O) mesurées après retrait de la vapeur d’eau.',
    definitionEn: 'Parts per million (1 molecule per 10⁶ for CO₂) and parts per billion (1 per 10⁹ for CH₄ and N₂O) measured after drying the air sample.',
    articleId: 'carbon-cycle-co2',
  },
  {
    id: 'reanalysis',
    term: 'Réanalyse climatique (ex. ERA5)',
    termEn: 'Climate Reanalysis (e.g., ERA5)',
    definition: 'Reconstruction physique 3D homogène du climat passé fusionnant observations réelles et lois de mécanique des fluides via assimilation de données.',
    definitionEn: 'Spatially complete 3D reconstruction of past climate blending real observations with fluid-dynamics physics through data assimilation.',
    articleId: 'satellites-era5',
  },
  {
    id: 'feedback',
    term: 'Rétroaction climatique (Positive / Négative)',
    termEn: 'Climate Feedback (Positive / Negative)',
    definition: 'Processus interne amplifiant (rétroaction positive : glace–albédo, vapeur d’eau) ou atténuant (rétroaction négative : rayonnement de Planck) une perturbation initiale.',
    definitionEn: 'Internal process that amplifies (positive feedback: ice–albedo, water vapor) or dampens (negative feedback: Planck radiation) an initial perturbation.',
    articleId: 'equilibrium-climate-sensitivity',
  },
  {
    id: 'tsi',
    term: 'Irradiance solaire totale (TSI)',
    termEn: 'Total Solar Irradiance (TSI)',
    symbol: 'TSI (S₀)',
    unit: 'W/m²',
    definition: 'Puissance électromagnétique solaire totale reçue par mètre carré perpendiculaire au sommet de l’atmosphère à 1 unité astronomique (~1 361 W/m²).',
    definitionEn: 'Total solar electromagnetic power per square meter arriving perpendicular to the top of the atmosphere at 1 AU (~1,361 W/m²).',
    articleId: 'radiative-forcing-eei',
  },
];

export const ENCYCLOPEDIA_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    domainId: 'radiation',
    question: 'Sans atmosphère ni effet de serre, quelle serait la température moyenne d’équilibre radiatif de la Terre (albédo 0,30) ?',
    questionEn: 'Without an atmosphere or greenhouse effect, what would Earth’s radiative equilibrium temperature be (albedo 0.30)?',
    options: ['Environ −18 °C (255 K)', 'Environ 0 °C (273 K)', 'Environ +15 °C (288 K)', 'Environ −80 °C (193 K)'],
    optionsEn: ['About −18 °C (255 K)', 'About 0 °C (273 K)', 'About +15 °C (288 K)', 'About −80 °C (193 K)'],
    correctIndex: 0,
    explanation: 'La loi de Stefan-Boltzmann σT⁴ = 240 W/m² donne T_eff ≈ 255 K (−18 °C). L’effet de serre naturel élève la surface de +33 °C jusqu’à +15 °C.',
    explanationEn: 'The Stefan-Boltzmann law σT⁴ = 240 W/m² gives T_eff ≈ 255 K (−18 °C). The natural greenhouse effect raises the surface by +33 °C to +15 °C.',
  },
  {
    id: 'q2',
    domainId: 'oceans_cryosphere',
    question: 'Quelle proportion de l’excédent d’énergie accumulé par le système Terre depuis les années 1970 est stockée dans les océans ?',
    questionEn: 'Roughly what share of Earth’s excess heat accumulated since the 1970s has been stored in the oceans?',
    options: ['Environ 15 %', 'Environ 50 %', 'Plus de 90 % (~91 %)', 'Moins de 5 %'],
    optionsEn: ['Around 15%', 'Around 50%', 'Over 90% (~91%)', 'Under 5%'],
    correctIndex: 2,
    explanation: 'En raison de la masse et de la capacité calorifique de l’eau, plus de 90 % du déséquilibre énergétique s’accumule dans les océans (mesuré en Zettajoules par Argo).',
    explanationEn: 'Due to seawater’s vast mass and heat capacity, over 90% of Earth’s energy imbalance accumulates in the oceans (tracked in Zettajoules by Argo).',
  },
  {
    id: 'q3',
    domainId: 'atmosphere',
    question: 'Pourquoi la vapeur d’eau (H₂O) est-elle classée comme une rétroaction amplificatrice plutôt que comme un forçage pilote ?',
    questionEn: 'Why is water vapor (H₂O) classified as an amplifying feedback rather than a primary forcing driver?',
    options: [
      'Elle n’absorbe pas l’infrarouge',
      'Sa concentration dépend de la température (Clausius-Clapeyron) et condense en ~9 jours',
      'Elle reste dans la stratosphère pendant 1 000 ans',
      'Elle est uniquement émise par les océans polaires',
    ],
    optionsEn: [
      'It does not absorb infrared radiation',
      'Its concentration is controlled by air temperature (Clausius-Clapeyron) and rains out in ~9 days',
      'It remains in the stratosphere for 1,000 years',
      'It is only emitted by polar oceans',
    ],
    correctIndex: 1,
    explanation: 'Toute injection directe de vapeur d’eau retombe en pluie sous ~9 jours. La teneur en vapeur d’eau s’ajuste exponentiellement (+7 %/°C) à la température imposée par le CO₂.',
    explanationEn: 'Direct water vapor injections precipitate out within ~9 days. Atmospheric humidity adjusts exponentially (+7%/°C) to the temperature set by long-lived gases like CO₂.',
  },
  {
    id: 'q4',
    domainId: 'oceans_cryosphere',
    question: 'La fonte complète de la banquise arctique flottante fait-elle directement monter le niveau moyen des mers ?',
    questionEn: 'Does melting floating Arctic sea ice directly raise global mean sea level?',
    options: [
      'Oui, de +7 mètres immédiatement',
      'Non (principe d’Archimède), mais sa perte réduit l’albédo et accélère le réchauffement régional',
      'Oui, de +1 mètre par an',
      'Uniquement pendant l’hiver boréal',
    ],
    optionsEn: [
      'Yes, by +7 meters immediately',
      'No (Archimedes’ principle), though its loss lowers albedo and amplifies regional warming',
      'Yes, by +1 meter per year',
      'Only during boreal winter',
    ],
    correctIndex: 1,
    explanation: 'La glace flottante déplace déjà son poids d’eau. La hausse du niveau marin provient de la dilatation thermique océanique et de la fonte des glaces posées sur les continents (Groenland, Antarctique, glaciers).',
    explanationEn: 'Floating ice already displaces its own water weight. Sea-level rise is driven by thermal ocean expansion and melting land-based ice (Greenland, Antarctica, glaciers).',
  },
  {
    id: 'q5',
    domainId: 'methods',
    question: 'Quelle signature verticale atmosphérique distingue nettement un réchauffement dû aux gaz à effet de serre d’une hausse de l’activité solaire ?',
    questionEn: 'Which vertical atmospheric fingerprint distinguishes greenhouse-gas warming from increased solar output?',
    options: [
      'Réchauffement de la troposphère ET refroidissement de la stratosphère',
      'Refroidissement simultané de la surface et des océans',
      'Réchauffement uniforme de la stratosphère seule',
      'Disparition complète du cycle des saisons',
    ],
    optionsEn: [
      'Tropospheric warming paired with stratospheric cooling',
      'Simultaneous cooling of both surface and oceans',
      'Uniform warming of the stratosphere alone',
      'Complete disappearance of seasons',
    ],
    correctIndex: 0,
    explanation: 'Un Soleil plus intense réchaufferait toute la colonne atmosphérique ; les GES piègent le rayonnement en troposphère et réduisent le flux thermique atteignant la stratosphère, qui se refroidit.',
    explanationEn: 'A brighter Sun would warm the entire atmospheric column; GHGs trap infrared heat in the troposphere and cool the overlying stratosphere.',
  },
  {
    id: 'q6',
    domainId: 'paleoclimate',
    question: 'Que permet d’observer une grande éruption volcanique explosive comme le mont Pinatubo (1991) ?',
    questionEn: 'What climate effect follows a major explosive volcanic eruption like Mt. Pinatubo (1991)?',
    options: [
      'Un réchauffement permanent dû aux cendres',
      'Un refroidissement transitoire de 1 à 3 ans dû aux aérosols sulfatés stratosphériques (SAOD)',
      'Une hausse soudaine de +50 ppm de CO₂',
      'Une augmentation permanente de la constante solaire',
    ],
    optionsEn: [
      'Permanent warming caused by volcanic ash',
      'Transient 1–3 year cooling caused by stratospheric sulfate aerosols (SAOD)',
      'A sudden +50 ppm jump in atmospheric CO₂',
      'A permanent rise in the solar constant',
    ],
    correctIndex: 1,
    explanation: 'Le SO₂ injecté au-dessus de 15 km forme des gouttelettes d’H₂SO₄ qui réfléchissent la lumière solaire (~−0,4 °C pendant 1–3 ans) avant de sédimenter.',
    explanationEn: 'SO₂ injected above 15 km oxidizes into H₂SO₄ droplets that reflect incoming sunlight (~−0.4 °C for 1–3 years) before settling out.',
  },
  {
    id: 'q7',
    domainId: 'atmosphere',
    question: 'Que provoque la réduction rapide des émissions polluantes de soufre (ex. norme maritime OMI 2020) sur le bilan radiatif à court terme ?',
    questionEn: 'What short-term radiative effect results from sharply cutting sulfur air pollution (e.g., IMO 2020)?',
    options: [
      'Un refroidissement immédiat supplémentaire',
      'Le démasquage rapide d’un léger réchauffement que les aérosols sulfatés masquaient temporairement',
      'L’arrêt instantané du cycle du carbone',
      'Une hausse durable de la banquise',
    ],
    optionsEn: [
      'Immediate additional global cooling',
      'Rapid unmasking of warming previously masked by short-lived sulfate aerosols',
      'Instant halt of the global carbon cycle',
      'Sustained expansion of polar sea ice',
    ],
    correctIndex: 1,
    explanation: 'Les aérosols sulfatés étant lessivés en 5 à 10 jours, dépolluer l’air supprime leur effet parasol refroidissant (~−1,1 W/m²) et laisse apparaître tout le forçage des GES persistants.',
    explanationEn: 'Because sulfate aerosols wash out in 5–10 days, cleaning the air removes their cooling sunshade (~−1.1 W/m²) and unmasks existing greenhouse forcing.',
  },
  {
    id: 'q8',
    domainId: 'fundamentals',
    question: 'Pourquoi les climatologues préfèrent-ils calculer des anomalies (°C par rapport à 1951–1980) plutôt que des moyennes de températures absolues ?',
    questionEn: 'Why do climate scientists calculate anomalies (°C relative to 1951–1980) rather than raw absolute temperatures?',
    options: [
      'Parce que les thermomètres ne mesurent pas en °C',
      'Pour neutraliser les écarts d’altitude et de microclimat entre stations sur plus de 1 200 km',
      'Pour cacher les températures hivernales',
      'Uniquement pour convertir en degrés Fahrenheit',
    ],
    optionsEn: [
      'Because weather thermometers do not read in °C',
      'To remove elevation and microclimate differences across stations over >1,200 km',
      'To omit winter temperature readings',
      'Solely to convert to Fahrenheit',
    ],
    correctIndex: 1,
    explanation: 'Les anomalies restent spatialement cohérentes sur de vastes régions indépendamment de l’altitude ou de l’environnement urbain/rural de chaque station.',
    explanationEn: 'Anomalies stay spatially coherent over vast distances regardless of station altitude or local microclimate differences.',
  },
];

export const RADIATIVE_FLUXES: RadiativeFluxNode[] = [
  {
    id: 'solar-in',
    label: 'Rayonnement solaire incident (S₀/4)',
    labelEn: 'Incoming solar radiation (S₀/4)',
    valueWm2: '340 W/m²',
    direction: 'Sommet de l’atmosphère → Terre',
    directionEn: 'Top of atmosphere → Earth',
    accent: 'ochre',
    description: 'Flux moyen géométrique de la constante solaire (~1 361 W/m² divisés par le facteur sphérique 4) dans le domaine visible et proche UV/IR (0,3–3 µm).',
    descriptionEn: 'Geometrically averaged solar constant (~1,361 W/m² divided by spherical factor 4) across visible and shortwave wavelengths (0.3–3 µm).',
  },
  {
    id: 'solar-reflected',
    label: 'Rayonnement solaire réfléchi (Albédo)',
    labelEn: 'Reflected solar radiation (Albedo)',
    valueWm2: '100 W/m²',
    direction: 'Nuages, aérosols & glaces → Espace',
    directionEn: 'Clouds, aerosols & ice → Space',
    accent: 'ocean',
    description: 'Environ 29 % de l’énergie incidente repart immédiatement vers l’espace sans chauffer le système climatique. La fonte de la banquise réduit ce flux réfléchi.',
    descriptionEn: 'Roughly 29% of incoming sunlight bounces straight back to space without heating the climate system. Melting sea ice decreases this reflected flux.',
  },
  {
    id: 'surface-absorbed',
    label: 'Chaleur solaire absorbée nette',
    labelEn: 'Net absorbed solar heat',
    valueWm2: '240 W/m²',
    direction: 'Atmosphère (79) + Surface (161)',
    directionEn: 'Atmosphere (79) + Surface (161)',
    accent: 'ochre',
    description: 'L’atmosphère et surtout la surface océanique/continentale absorbent ces ~240 W/m² qui alimentent la circulation générale, l’évaporation et la chaleur sensible.',
    descriptionEn: 'The atmosphere and primarily oceans/land absorb ~240 W/m², driving atmospheric circulation, evaporation, and surface warming.',
  },
  {
    id: 'surface-ir',
    label: 'Émission infrarouge de surface & contre-rayonnement',
    labelEn: 'Surface infrared emission & back-radiation',
    valueWm2: '398 W/m² ↑ / 342 W/m² ↓',
    direction: 'Surface ↔ Gaz à effet de serre & nuages',
    directionEn: 'Surface ↔ Greenhouse gases & clouds',
    accent: 'terracotta',
    description: 'La surface à +15 °C rayonne 398 W/m² vers le haut, mais H₂O, CO₂, CH₄ et les nuages absorbent et réémettent ~342 W/m² vers le sol : c’est l’effet de serre.',
    descriptionEn: 'Earth’s +15 °C surface emits 398 W/m² upward, while H₂O, CO₂, CH₄, and clouds absorb and re-radiate ~342 W/m² downward—creating the greenhouse effect.',
  },
  {
    id: 'toa-eei',
    label: 'Déséquilibre énergétique net (EEI CERES)',
    labelEn: 'Net planetary energy imbalance (CERES EEI)',
    valueWm2: '+0,9 à +1,2 W/m²',
    direction: 'Accumulation nette dans le système Terre',
    directionEn: 'Net heat accumulation in Earth system',
    accent: 'forest',
    description: 'L’émission infrarouge sortante vers l’espace (~239 W/m²) ne compense plus tout à fait les 240 W/m² absorbés : cet excédent (~1 W/m²) chauffe les océans jour après jour.',
    descriptionEn: 'Outgoing thermal radiation to space (~239 W/m²) lags slightly behind the ~240 W/m² absorbed: this ~1 W/m² surplus continuously heats the oceans.',
  },
];

export const CLIMATE_TIMESCALES: TimescaleItem[] = [
  {
    id: 'weather',
    span: 'Heures → 14 jours',
    spanEn: 'Hours → 14 days',
    title: 'Météorologie synoptique',
    titleEn: 'Synoptic Weather',
    phenomenon: 'Dépressions, anticyclones, orages, canicules ou vagues de froid ponctuelles.',
    phenomenonEn: 'Cyclones, anticyclones, storms, individual heatwaves or cold snaps.',
    drivers: 'Instabilités baroclines et dynamique chaotique de l’atmosphère.',
    driversEn: 'Baroclinic instabilities and chaotic fluid dynamics of the atmosphere.',
    tools: 'Radiosondages, radars, satellites géostationnaires',
    toolsEn: 'Weather balloons, radar, geostationary satellites',
  },
  {
    id: 'enso-scale',
    span: '2 → 7 ans',
    spanEn: '2 → 7 years',
    title: 'Variabilité interne (ENSO & Volcans)',
    titleEn: 'Internal Variability (ENSO & Volcanoes)',
    phenomenon: 'Oscillations El Niño / La Niña et refroidissements volcaniques transitoires (SAOD).',
    phenomenonEn: 'El Niño / La Niña oscillations and transient volcanic cooling spikes (SAOD).',
    drivers: 'Couplage océan Pacifique–alizés et injections stratosphériques de SO₂.',
    driversEn: 'Pacific ocean–trade wind coupling and stratospheric SO₂ injections.',
    tools: 'Bouées tropicales, flotteurs Argo, indice SAOD',
    toolsEn: 'Tropical moorings, Argo floats, SAOD optical index',
  },
  {
    id: 'solar-scale',
    span: '11 ans',
    spanEn: '11 years',
    title: 'Cycle magnétique solaire (Schwabe)',
    titleEn: 'Solar Magnetic Cycle (Schwabe)',
    phenomenon: 'Variation des taches solaires et oscillation ±0,5 W/m² de l’irradiance (TSI).',
    phenomenonEn: 'Sunspot cycle and ±0.5 W/m² oscillation in Total Solar Irradiance (TSI).',
    drivers: 'Dynamo magnétique interne du Soleil.',
    driversEn: 'Solar interior magnetic dynamo.',
    tools: 'Radiomètres spatiaux TIM / LASP LISIRD, WDC-SILSO',
    toolsEn: 'TIM / LASP LISIRD space radiometers, WDC-SILSO',
  },
  {
    id: 'climate-norm',
    span: '30 → 150 ans',
    spanEn: '30 → 150 years',
    title: 'Évolution climatique instrumentale',
    titleEn: 'Instrumental Climate Change',
    phenomenon: 'Dérive des anomalies globales, fonte de la banquise et hausse du contenu thermique.',
    phenomenonEn: 'Drift in global anomalies, sea-ice retreat, and ocean heat accumulation.',
    drivers: 'Forçages anthropiques (CO₂, CH₄, N₂O, aérosols) et inertie océanique.',
    driversEn: 'Anthropogenic forcings (CO₂, CH₄, N₂O, aerosols) and ocean thermal inertia.',
    tools: 'GISTEMP, NOAA Mauna Loa, CERES, Argo, NSIDC, ERA5',
    toolsEn: 'GISTEMP, NOAA Mauna Loa, CERES, Argo, NSIDC, ERA5',
  },
  {
    id: 'orbital-scale',
    span: '20 000 → 100 000 ans',
    spanEn: '20,000 → 100,000 years',
    title: 'Cycles orbitaux & paléoclimats',
    titleEn: 'Orbital Cycles & Paleoclimate',
    phenomenon: 'Alternance des grandes ères glaciaires et interglaciaires du Quaternaire.',
    phenomenonEn: 'Alternation of Quaternary glacial and interglacial epochs.',
    drivers: 'Paramètres de Milankovitch amplifiés par albédo des calottes et CO₂ océanique.',
    driversEn: 'Milankovitch orbital geometry amplified by ice-sheet albedo and ocean CO₂.',
    tools: 'Carottes glaciaires EPICA / Vostok, sédiments marins (δ¹⁸O)',
    toolsEn: 'EPICA / Vostok ice cores, marine sediments (δ¹⁸O)',
  },
];
