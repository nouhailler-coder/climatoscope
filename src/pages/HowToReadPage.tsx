import React from 'react';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import { PageHeader } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';

interface Chapter {
  number: number;
  title: string;
  lead: string;
  body?: string;
  callout?: {
    title?: string;
    text: string;
    tone?: 'neutral' | 'ochre';
  };
  bullets?: string[];
  cards?: Array<{ title: string; text: string }>;
}

const CHAPTERS_FR: Chapter[] = [
  {
    number: 1,
    title: 'Météorologie vs Climatologie : une question d’échelle temporelle',
    lead: 'La météorologie décrit l’état instantané de l’atmosphère en un lieu précis à un moment donné (la température de cet après-midi, une averse, un coup de vent). L’atmosphère étant un système fluide chaotique, la prévisibilité déterministe est limitée à environ 10 à 14 jours.',
    callout: {
      text: 'Le climat, selon l’Organisation Météorologique Mondiale (OMM), correspond à la statistique (moyenne, écart-type, extrêmes) des variables météorologiques sur une période minimale de 30 ans. Une vague de froid locale de quelques jours ne contredit pas une tendance trentenaire, de même qu’un été caniculaire isolé ne suffit pas à définir un climat.',
    },
  },
  {
    number: 2,
    title: 'Pourquoi des anomalies plutôt que des températures absolues ?',
    lead: 'Une anomalie est l’écart entre une valeur observée et une moyenne de référence calculée sur une période fixe (1951–1980 pour NASA GISTEMP, 1901–2000 pour NOAA GlobalTemp).',
    callout: {
      title: 'Exemple de calcul',
      text: 'Si la moyenne historique de juillet à une station est de 22,0 °C et qu’on mesure 23,2 °C, l’anomalie est de +1,2 °C. Les températures absolues varient fortement sur quelques kilomètres selon l’altitude ou le relief, alors que les anomalies restent cohérentes sur plus de 1 200 km.',
    },
  },
  {
    number: 3,
    title: 'Moyenne mobile : filtrer la variabilité naturelle court terme',
    lead: 'Le système climatique possède une variabilité interne naturelle (oscillations océaniques El Niño / La Niña, cycles solaires de 11 ans, éruptions volcaniques transitoires).',
    body: 'Une moyenne mobile centrée (sur 12 mois, 5 ans ou 10 ans) atténue ces fluctuations interannuelles pour rendre lisible la tendance de fond, sans modifier les observations brutes sous-jacentes.',
  },
  {
    number: 4,
    title: 'Règle fondamentale : Corrélation ≠ Causalité',
    lead: 'Deux courbes qui évoluent parallèlement ne prouvent pas à elles seules que l’une provoque l’autre. Une corrélation peut être fortuite ou résulter d’un troisième facteur commun.',
    callout: {
      title: 'Trois conditions nécessaires pour établir un lien causal en physique',
      text: '1) Un mécanisme physique mesuré en laboratoire (propriétés spectroscopiques d’absorption infrarouge) ; 2) Un bilan de conservation de l’énergie (forçage radiatif en W/m²) ; 3) Une cohérence temporelle respectant les constantes d’inertie thermique.',
      tone: 'ochre',
    },
  },
  {
    number: 5,
    title: 'Le forçage radiatif : l’unité commune de l’énergie',
    lead: 'En physique du climat, le forçage radiatif (ΔF, en Watts par mètre carré, W/m²) quantifie la perturbation imposée au bilan énergétique de la Terre au sommet de la troposphère.',
    bullets: [
      'Un forçage positif (ex. gaz à effet de serre additionnels) piège davantage d’énergie dans le système Terre.',
      'Un forçage négatif (ex. aérosols sulfatés réfléchissants ou grandes éruptions volcaniques) renvoie de l’énergie vers l’espace.',
      'L’irradiance solaire totale (TSI) varie d’environ ±0,5 W/m² au cours d’un cycle de 11 ans, soit un forçage net moyen au sol d’environ ±0,09 W/m².',
    ],
  },
  {
    number: 6,
    title: 'Mesure directe instrumentale vs Reconstruction / Proxy',
    lead: 'Il est essentiel de distinguer la nature métrologique des observations selon l’époque étudiée :',
    cards: [
      {
        title: 'Mesures directes (in situ & satellite)',
        text: 'Instruments étalonnés modernes : analyseurs infrarouges de Mauna Loa, thermomètres normalisés, flotteurs océaniques Argo, radiomètres spatiaux TIM et CERES.',
      },
      {
        title: 'Reconstructions & proxies',
        text: 'Indicateurs indirects pour les périodes anciennes (carottes de glace Law Dome / EPICA, cernes d’arbres, sédiments, comptages historiques de taches solaires) comportant une incertitude plus large.',
      },
    ],
  },
  {
    number: 7,
    title: 'Volcanisme, indice VEI et aérosols stratosphériques (SAOD)',
    lead: 'L’impact climatique d’un volcan ne dépend pas du volume de cendres ou de lave — les poussières retombent en quelques jours — mais de la masse de dioxyde de soufre (SO₂) injectée dans la stratosphère (> 15 km).',
    cards: [
      {
        title: 'Mécanisme et résorption (1–3 ans)',
        text: 'Le SO₂ s’oxyde en gouttelettes d’acide sulfurique (H₂SO₄) qui réfléchissent la lumière solaire (jusqu’à −3,3 W/m² pour le Pinatubo en 1991), avant de sédimenter en 1 à 3 ans.',
      },
      {
        title: 'Le cas Hunga Tonga (2022)',
        text: 'Éruption sous-marine ayant injecté ~150 Mt de vapeur d’eau (gaz à effet de serre) mais peu de soufre (0,4 Mt), générant un léger forçage positif inhabituel.',
      },
    ],
  },
  {
    number: 8,
    title: 'Gaz à effet de serre au-delà du CO₂ : CH₄, N₂O et indice AGGI',
    lead: 'Si le CO₂ représente environ deux tiers du forçage anthropique direct, d’autres gaz jouent un rôle majeur avec des durées de vie atmosphérique très différentes :',
    cards: [
      {
        title: 'Méthane (CH₄) & Protoxyde d’azote (N₂O)',
        text: 'Le CH₄ a une durée de vie courte (~11,8 ans) mais un PRG élevé (84× sur 20 ans, 28× sur 100 ans). Le N₂O persiste ~114 ans avec un PRG-100 de 273.',
      },
      {
        title: 'Indice NOAA AGGI',
        text: 'L’Annual Greenhouse Gas Index suit le forçage direct cumulé depuis 1990 (base 1,000), dépassant aujourd’hui 1,50 (+50 % d’énergie piégée supplémentaire par rapport à 1990).',
      },
    ],
  },
  {
    number: 9,
    title: 'Cryosphère, banquise et rétroaction de l’albédo',
    lead: 'La banquise enneigée agit comme un miroir thermique en réfléchissant 70 % à 85 % du rayonnement solaire incident (α ≈ 0,70–0,85).',
    callout: {
      text: 'Lorsque la glace fond, elle cède la place à un océan sombre dont l’albédo tombe à ~0,06 (94 % d’absorption). Ce surplus d’énergie réchauffe l’océan, accélérant en retour la fonte : c’est une rétroaction positive majeure.',
    },
  },
  {
    number: 10,
    title: 'Réanalyses ERA5 et amplification polaire',
    lead: 'Le réchauffement n’est pas uniforme selon la latitude : le bassin arctique (90°N–64°N) se réchauffe 3 à 4 fois plus vite que la moyenne mondiale.',
    body: 'Outre la rétroaction glace-albédo, l’inversion thermique polaire limite le mélange vertical (rétroaction du gradient vertical ou lapse-rate), concentrant l’énergie près de la surface, tandis que le transport méridien d’humidité amplifie le réchauffement des hautes latitudes.',
  },
  {
    number: 11,
    title: 'Aérosols troposphériques, effet Twomey et paradoxe de la dépollution',
    lead: 'Les aérosols anthropiques de basse altitude (notamment les sulfates) exercent un forçage refroidissant (~−1,1 W/m²) en diffusant le soleil et en rendant les nuages plus réfléchissants.',
    callout: {
      title: 'Un masque transitoire (5 à 10 jours)',
      text: 'Lessivés par les pluies en une semaine, ces aérosols doivent être continuellement émis pour maintenir cet effet parasol. Lorsque la qualité de l’air s’améliore (ex. norme maritime OMI 2020), ce refroidissement masquant s’estompe rapidement.',
    },
  },
];

const CHAPTERS_EN: Chapter[] = [
  {
    number: 1,
    title: 'Weather vs. Climate: A Matter of Timescale',
    lead: 'Weather describes the instantaneous state of the atmosphere at a specific place and time (this afternoon’s temperature, a rain shower, a wind gust). Because the atmosphere is a chaotic fluid system, deterministic predictability is limited to about 10 to 14 days.',
    callout: {
      text: 'Climate, according to the World Meteorological Organization (WMO), is the statistical distribution (mean, standard deviation, extremes) of weather variables over a minimum 30-year period. A local cold snap lasting a few days does not contradict a 30-year warming trend, just as a single hot summer does not define a climate.',
    },
  },
  {
    number: 2,
    title: 'Why Anomalies Instead of Absolute Temperatures?',
    lead: 'An anomaly is the departure of an observed value from a fixed reference baseline average (1951–1980 for NASA GISTEMP, 1901–2000 for NOAA GlobalTemp).',
    callout: {
      title: 'Calculation example',
      text: 'If a station’s historical July average is 22.0 °C and 23.2 °C is recorded, the anomaly is +1.2 °C. Absolute temperatures vary strongly over a few kilometers with elevation or topography, whereas anomalies remain coherent across more than 1,200 km.',
    },
  },
  {
    number: 3,
    title: 'Moving Average: Filtering Short-Term Natural Variability',
    lead: 'Earth’s climate exhibits internal natural variability (El Niño / La Niña ocean oscillations, 11-year solar cycles, transient volcanic eruptions).',
    body: 'A centered moving average (over 12 months, 5 years, or 10 years) smooths year-to-year fluctuations to reveal the underlying long-term trend without altering the raw observations.',
  },
  {
    number: 4,
    title: 'Core Rule: Correlation ≠ Causation',
    lead: 'Two curves evolving in parallel do not by themselves prove that one causes the other. A correlation may be coincidental or driven by a shared third factor.',
    callout: {
      title: 'Three necessary conditions to establish physical causation',
      text: '1) A laboratory-measured physical mechanism (infrared spectroscopic absorption properties); 2) Energy conservation accounting (radiative forcing in W/m²); 3) Temporal consistency respecting thermal inertia constants.',
      tone: 'ochre',
    },
  },
  {
    number: 5,
    title: 'Radiative Forcing: The Common Unit of Energy',
    lead: 'In climate physics, radiative forcing (ΔF, in Watts per square meter, W/m²) quantifies the net perturbation imposed on Earth’s energy balance at the top of the troposphere.',
    bullets: [
      'Positive forcing (e.g., added greenhouse gases) traps extra energy within the Earth system.',
      'Negative forcing (e.g., reflective sulfate aerosols or major volcanic eruptions) scatters incoming sunlight back to space.',
      'Total Solar Irradiance (TSI) varies by roughly ±0.5 W/m² over an 11-year cycle, corresponding to a net global mean surface forcing of about ±0.09 W/m².',
    ],
  },
  {
    number: 6,
    title: 'Direct Instrumental Measurements vs. Reconstructions & Proxies',
    lead: 'It is essential to distinguish the metrological nature of observations depending on the era studied:',
    cards: [
      {
        title: 'Direct measurements (in situ & satellite)',
        text: 'Calibrated modern instruments: Mauna Loa infrared analyzers, standardized thermometers, Argo ocean floats, and TIM/CERES spaceborne radiometers.',
      },
      {
        title: 'Reconstructions & proxies',
        text: 'Indirect records for earlier periods (Law Dome / EPICA ice cores, tree rings, sediments, historical sunspot counts) carrying wider statistical uncertainty.',
      },
    ],
  },
  {
    number: 7,
    title: 'Volcanism, VEI Index & Stratospheric Aerosols (SAOD)',
    lead: 'A volcano’s climate impact does not depend on ash or lava volume—heavy dust settles within days—but on the mass of sulfur dioxide (SO₂) injected into the stratosphere (> 15 km).',
    cards: [
      {
        title: 'Mechanism & decay (1–3 years)',
        text: 'SO₂ oxidizes into sulfuric acid (H₂SO₄) droplets that reflect sunlight (up to −3.3 W/m² for Mount Pinatubo in 1991) before settling out over 1 to 3 years.',
      },
      {
        title: 'The Hunga Tonga case (2022)',
        text: 'An unusual submarine eruption injecting ~150 Mt of water vapor (a greenhouse gas) but very little sulfur (0.4 Mt), causing a slight temporary positive forcing.',
      },
    ],
  },
  {
    number: 8,
    title: 'Greenhouse Gases Beyond CO₂: CH₄, N₂O & AGGI Index',
    lead: 'While CO₂ accounts for roughly two-thirds of direct anthropogenic radiative forcing, other trace gases play a major role with very different atmospheric lifetimes:',
    cards: [
      {
        title: 'Methane (CH₄) & Nitrous Oxide (N₂O)',
        text: 'CH₄ has a short lifetime (~11.8 years) but high GWP (84× over 20 years, 28× over 100 years). N₂O persists for ~114 years with a 100-year GWP of 273.',
      },
      {
        title: 'NOAA AGGI Index',
        text: 'The Annual Greenhouse Gas Index tracks cumulative direct forcing since 1990 (baseline 1.000), now exceeding 1.50 (+50% additional trapped heat relative to 1990).',
      },
    ],
  },
  {
    number: 9,
    title: 'Cryosphere, Sea Ice & Ice–Albedo Feedback',
    lead: 'Snow-covered sea ice acts as a planetary mirror, reflecting 70% to 85% of incoming solar radiation (α ≈ 0.70–0.85).',
    callout: {
      text: 'When ice melts, it exposes dark open ocean with an albedo near ~0.06 (94% absorption). This absorbed solar surplus warms the ocean and accelerates further melting—a major amplifying positive feedback.',
    },
  },
  {
    number: 10,
    title: 'ERA5 Reanalyses & Polar Amplification',
    lead: 'Warming is not uniform across latitudes: the Arctic basin (90°N–64°N) is warming 3 to 4 times faster than the global average.',
    body: 'Alongside ice–albedo feedback, polar temperature inversions limit vertical mixing (lapse-rate feedback), trapping heat near the surface while poleward moisture transport amplifies high-latitude warming.',
  },
  {
    number: 11,
    title: 'Tropospheric Aerosols, Twomey Effect & the Clean Air Paradox',
    lead: 'Low-altitude anthropogenic aerosols (notably sulfates) exert a cooling forcing (~−1.1 W/m²) by scattering sunlight and making clouds brighter and more reflective.',
    callout: {
      title: 'A transient shield (5 to 10 days)',
      text: 'Washed out by rain within roughly a week, these aerosols must be continuously emitted to maintain their sunshade effect. As air quality improves (e.g., IMO 2020 shipping rule), this masking cooling rapidly dissipates.',
    },
  },
];

export const HowToReadPage: React.FC = () => {
  const { language, tr } = useLanguage();
  const chapters = language === 'en' ? CHAPTERS_EN : CHAPTERS_FR;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <PageHeader
        visualId="guide"
        category={tr('Outils & Données', 'Tools & Data')}
        title={tr(
          'Comment lire les données climatiques ?',
          'How to Read Climate Data'
        )}
        description={tr(
          'Repères méthodologiques, échelles temporelles et principes physiques essentiels pour interpréter rigoureusement les séries de l’observatoire.',
          'Methodological guidelines, timescales, and fundamental physical principles for rigorously interpreting observatory datasets.'
        )}
        helpTitle={tr('Épistémologie des mesures', 'Epistemology of measurements')}
        helpContent={tr(
          "Distinction météo/climat, notion d'anomalie, filtrage statistique, forçage radiatif et garde-fous contre les confusions entre corrélation et causalité.",
          'Weather vs. climate distinction, temperature anomalies, statistical smoothing, radiative forcing, and safeguards against confusing correlation with causation.'
        )}
      />

      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-medium text-[#78847D] dark:text-[#98A59E] inline-flex items-center gap-1.5">
          <span>
            {tr(
              `${chapters.length} repères méthodologiques`,
              `${chapters.length} methodological chapters`
            )}
          </span>
          <HelpTooltip
            title={tr('Comment parcourir ce guide ?', 'How to use this guide')}
            content={tr(
              'Chaque fiche résume une notion clé (anomalie, moyenne mobile, forçage radiatif, albédo, corrélation ≠ causalité) appliquée directement aux graphiques de ClimatOSCOPE.',
              'Each chapter summarizes a core scientific concept (anomalies, moving averages, radiative forcing, albedo, correlation ≠ causation) applied directly across ClimatOSCOPE charts.'
            )}
          />
        </span>
      </div>

      <div className="space-y-5">
        {chapters.map((chapter) => (
          <article
            key={chapter.number}
            className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 sm:p-6 space-y-3.5"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums shrink-0">
                {String(chapter.number).padStart(2, '0')}
              </span>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] leading-snug">
                {chapter.title}
              </h2>
            </div>

            <p className="text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
              {chapter.lead}
            </p>

            {chapter.body && (
              <p className="text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                {chapter.body}
              </p>
            )}

            {chapter.bullets && (
              <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                {chapter.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}

            {chapter.callout && (
              <div
                className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                  chapter.callout.tone === 'ochre'
                    ? 'bg-[#F7F1E6] dark:bg-[#2C2418] border-[#E5D7BE] dark:border-[#473A26] text-[#26352F] dark:text-[#D5DDD8]'
                    : 'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#526059] dark:text-[#B8C4BD]'
                }`}
              >
                {chapter.callout.title && (
                  <strong className="block font-medium text-[#26352F] dark:text-[#EDF1EE] mb-1">
                    {chapter.callout.title}
                  </strong>
                )}
                <p>{chapter.callout.text}</p>
              </div>
            )}

            {chapter.cards && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {chapter.cards.map((card) => (
                  <div
                    key={card.title}
                    className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4 space-y-1 text-xs"
                  >
                    <strong className="text-[#26352F] dark:text-[#EDF1EE] font-medium block">
                      {card.title}
                    </strong>
                    <p className="text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                      {card.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      <ContextualBanner
        screenId="how_to_read"
        title={tr(
          'Repères épistémologiques & principes physiques',
          'Epistemological Guidelines & Physical Principles'
        )}
        summary={tr(
          "Une observation climatique s'interprète sur au moins 30 ans, en anomalie par rapport à une climatologie fixe, avec mécanisme radiatif établi.",
          'Climate observations are interpreted over at least 30 years, as anomalies relative to a fixed baseline climatology, grounded in established radiative physics.'
        )}
        sourceOrg={tr(
          'Organisation Météorologique Mondiale (OMM) & GIEC (AR6 WG1)',
          'World Meteorological Organization (WMO) & IPCC (AR6 WG1)'
        )}
        methodologyNote={tr(
          "Conservation de l'énergie, spectroscopie d'absorption infrarouge et lissage par moyennes mobiles.",
          'Energy conservation, infrared absorption spectroscopy, and moving-average filtering.'
        )}
        keyTakeaway={tr(
          'Une corrélation statistique (même élevée) ne suffit jamais à établir une causalité sans mécanisme physique démontré.',
          'Statistical correlation—no matter how high—never suffices to prove causation without an established physical mechanism.'
        )}
        howItWorks={tr(
          'Parcourez les 11 fiches méthodologiques numérotées ci-dessus pour maîtriser les unités (W/m², ppm, ZJ), la lecture des tendances lissées et les garde-fous statistiques.',
          'Browse the 11 numbered methodological chapters above to understand physical units (W/m², ppm, ZJ), smoothed trendlines, and statistical safeguards.'
        )}
        defaultOpen={false}
      />
    </div>
  );
};
