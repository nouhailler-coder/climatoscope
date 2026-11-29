import React from 'react';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { PageHeader } from '../components/ui';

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

const CHAPTERS: Chapter[] = [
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

export const HowToReadPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <PageHeader
        category="Outils & Données"
        title="Comment lire les données climatiques ?"
        description="Repères méthodologiques, échelles temporelles et principes physiques essentiels pour interpréter rigoureusement les séries de l’observatoire."
        helpTitle="Épistémologie des mesures"
        helpContent="Distinction météo/climat, notion d'anomalie, filtrage statistique, forçage radiatif et garde-fous contre les confusions entre corrélation et causalité."
      />

      <div className="space-y-5">
        {CHAPTERS.map((chapter) => (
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
        title="Repères épistémologiques & principes physiques"
        summary="Une observation climatique s'interprète sur au moins 30 ans, en anomalie par rapport à une climatologie fixe, avec mécanisme radiatif établi."
        sourceOrg="Organisation Météorologique Mondiale (OMM) & GIEC (AR6 WG1)"
        methodologyNote="Conservation de l'énergie, spectroscopie d'absorption infrarouge et lissage par moyennes mobiles."
        keyTakeaway="Une corrélation statistique (même élevée) ne suffit jamais à établir une causalité sans mécanisme physique démontré."
        defaultOpen={false}
      />
    </div>
  );
};
