import React, { useState } from 'react';
import { NavTab } from './Header';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

import sunSolarImg from '../../assets/images/sun_solar_activity_1796216655845.jpg';
import oceanDepthsImg from '../../assets/images/ocean_thermal_depths_1796216656386.jpg';
import arcticIceImg from '../../assets/images/arctic_sea_ice_1796216656037.jpg';
import volcanoPlumeImg from '../../assets/images/volcano_stratosphere_plume_1796216657795.jpg';
import earthHorizonImg from '../../assets/images/earth_atmosphere_horizon_1796216657580.jpg';
import alpineObservatoryImg from '../../assets/images/alpine_weather_observatory_1796216658756.jpg';

interface VisualMeta {
  image?: string;
  altFr: string;
  altEn: string;
  captionFr: string;
  captionEn: string;
  accentGradient: string;
}

const VISUAL_MAP: Record<NavTab, VisualMeta> = {
  dashboard: {
    image: earthHorizonImg,
    altFr: 'Courbure atmosphérique de la Terre observée depuis l’orbite',
    altEn: 'Curved Earth atmospheric horizon observed from orbit',
    captionFr: 'Système Terre · Vue d’ensemble',
    captionEn: 'Earth System · Overview',
    accentGradient: 'from-[#365C4A] to-[#719DB5]',
  },
  temperature: {
    image: alpineObservatoryImg,
    altFr: 'Station météorologique et observatoire thermique en haute altitude',
    altEn: 'High-altitude mountain meteorological station above the clouds',
    captionFr: 'Surface · Réseau thermométrique',
    captionEn: 'Surface · Thermometer network',
    accentGradient: 'from-[#C26B4F] to-[#719DB5]',
  },
  co2: {
    image: earthHorizonImg,
    altFr: 'Limbe bleu de l’atmosphère terrestre et couverture nuageuse vus depuis l’espace',
    altEn: 'Blue atmospheric limb of Earth and cloud cover viewed from space',
    captionFr: 'Atmosphère · Bilan gazeux',
    captionEn: 'Atmosphere · Gas budget',
    accentGradient: 'from-[#365C4A] to-[#719DB5]',
  },
  solar: {
    image: sunSolarImg,
    altFr: 'Surface solaire active et boucles magnétiques coronales en ultraviolet extrême',
    altEn: 'Active solar photosphere and coronal magnetic loops in extreme ultraviolet',
    captionFr: 'Soleil · Couronne & taches solaires',
    captionEn: 'Sun · Corona & sunspots',
    accentGradient: 'from-[#B88635] to-[#C26B4F]',
  },
  ocean: {
    image: oceanDepthsImg,
    altFr: 'Houle pélagique profonde de l’océan ouvert',
    altEn: 'Deep open pelagic ocean swells',
    captionFr: 'Océans · Réservoir thermique',
    captionEn: 'Oceans · Thermal reservoir',
    accentGradient: 'from-[#4A7C96] to-[#365C4A]',
  },
  ice: {
    image: arcticIceImg,
    altFr: 'Banquise arctique fracturée flottant sur les eaux polaires sombres',
    altEn: 'Fractured Arctic sea ice floes drifting on dark polar waters',
    captionFr: 'Cryosphère · Banquise polaire',
    captionEn: 'Cryosphere · Polar sea ice',
    accentGradient: 'from-[#719DB5] to-[#A6C4D4]',
  },
  volcano: {
    image: volcanoPlumeImg,
    altFr: 'Stratovolcan émettant un panache atmosphérique au-dessus des nuages à l’aube',
    altEn: 'Stratovolcano emitting an atmospheric plume above dawn clouds',
    captionFr: 'Volcanisme · Panache stratosphérique',
    captionEn: 'Volcanism · Stratospheric plume',
    accentGradient: 'from-[#9E523B] to-[#68736D]',
  },
  zonal: {
    altFr: 'Profil latitudinal des températures de l’équateur aux pôles',
    altEn: 'Latitudinal thermal gradient profile from equator to poles',
    captionFr: 'Latitudes · Amplification polaire',
    captionEn: 'Latitudes · Polar amplification',
    accentGradient: 'from-[#C26B4F] to-[#719DB5]',
  },
  aerosols: {
    altFr: 'Diffusion optique solaire sur particules fines et nuages troposphériques',
    altEn: 'Solar optical scattering across fine particles and tropospheric clouds',
    captionFr: 'Troposphère · Diffusion optique',
    captionEn: 'Troposphere · Optical scattering',
    accentGradient: 'from-[#719DB5] to-[#789681]',
  },
  ceres: {
    altFr: 'Flux radiatifs entrants et infrarouges sortants au sommet de l’atmosphère',
    altEn: 'Incoming solar and outgoing infrared radiative fluxes at top of atmosphere',
    captionFr: 'Orbite · Bilan radiatif TOA',
    captionEn: 'Orbit · TOA radiation budget',
    accentGradient: 'from-[#B88635] to-[#C26B4F]',
  },
  power: {
    altFr: 'Trajectoire solaire zénithale et rayonnement incident au sol',
    altEn: 'Solar zenith arc and downward surface insolation',
    captionFr: 'Surface · Insolation locale',
    captionEn: 'Surface · Local insolation',
    accentGradient: 'from-[#B88635] to-[#789681]',
  },
  comparator: {
    altFr: 'Superposition normalisée de séries temporelles synchronisées',
    altEn: 'Normalized overlay of synchronized climate time series',
    captionFr: 'Analyse · Corrélation multi-séries',
    captionEn: 'Analysis · Multi-series correlation',
    accentGradient: 'from-[#365C4A] to-[#C26B4F]',
  },
  sources: {
    altFr: 'Architecture de provenance scientifique des jeux de données ouverts',
    altEn: 'Scientific data provenance architecture across open archives',
    captionFr: 'Registre · Sources ouvertes',
    captionEn: 'Registry · Open data sources',
    accentGradient: 'from-[#365C4A] to-[#719DB5]',
  },
  encyclopedia: {
    altFr: 'Les cinq sphères couplées du système climatique terrestre',
    altEn: 'The five coupled spheres of Earth’s climate system',
    captionFr: 'Ouvrage · Physique du climat',
    captionEn: 'Reference · Climate physics',
    accentGradient: 'from-[#365C4A] to-[#4A7C96]',
  },
  guide: {
    altFr: 'Filtrage statistique entre variabilité annuelle et moyenne mobile décennale',
    altEn: 'Statistical smoothing between annual variability and decadal moving mean',
    captionFr: 'Méthode · Signal & variabilité',
    captionEn: 'Method · Signal & variability',
    accentGradient: 'from-[#789681] to-[#C26B4F]',
  },
  docs: {
    altFr: 'Manuel d’utilisation structuré et index de documentation ClimatOSCOPE',
    altEn: 'Structured user manual and documentation index for ClimatOSCOPE',
    captionFr: 'Manuel · Documentation & aide',
    captionEn: 'Manual · Documentation & help',
    accentGradient: 'from-[#365C4A] to-[#789681]',
  },
};

const ScientificIllustrationSvg: React.FC<{ tabId: NavTab; isDark: boolean }> = ({
  tabId,
  isDark,
}) => {
  const bg = isDark ? '#18211D' : '#F3F6F2';
  const grid = isDark ? '#2B3831' : '#DCE3DA';
  const ink = isDark ? '#DCE4DF' : '#26352F';
  const muted = isDark ? '#8B9A92' : '#78847D';
  const sage = isDark ? '#8CAE96' : '#365C4A';
  const ocean = isDark ? '#89B4CB' : '#4A7C96';
  const terra = isDark ? '#DC896E' : '#C26B4F';
  const ochre = isDark ? '#D6A552' : '#B88635';

  switch (tabId) {
    case 'zonal':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <defs>
            <linearGradient id="zonalLatGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={terra} stopOpacity="0.65" />
              <stop offset="30%" stopColor={ochre} stopOpacity="0.32" />
              <stop offset="55%" stopColor={ocean} stopOpacity="0.22" />
              <stop offset="100%" stopColor={ocean} stopOpacity="0.38" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="90" r="64" fill="url(#zonalLatGrad)" stroke={grid} strokeWidth="1.2" />
          {[42, 66, 90, 114, 138].map((y) => (
            <line key={y} x1="88" y1={y} x2="232" y2={y} stroke={grid} strokeDasharray="3 3" strokeWidth="1" />
          ))}
          <ellipse cx="160" cy="90" rx="28" ry="64" fill="none" stroke={grid} strokeWidth="1" />
          <path d="M 118 46 Q 160 36 202 46" fill="none" stroke={terra} strokeWidth="2.2" />
          <circle cx="160" cy="40" r="4" fill={terra} />
          <text x="238" y="45" fontSize="9" fill={terra} fontFamily="monospace">66°N–90°N</text>
          <text x="238" y="93" fontSize="9" fill={muted} fontFamily="monospace">0° Eq</text>
          <text x="238" y="140" fontSize="9" fill={ocean} fontFamily="monospace">90°S</text>
        </svg>
      );

    case 'aerosols':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <line x1="20" y1="142" x2="300" y2="142" stroke={grid} strokeWidth="1.5" />
          <path d="M 75 94 Q 95 72 122 82 Q 145 64 176 80 Q 198 74 214 94 Z" fill={isDark ? '#27342F' : '#E3ECEE'} stroke={ocean} strokeWidth="1.2" />
          {[
            [62, 110, 3], [92, 118, 2.2], [116, 106, 3.4], [148, 120, 2.5], [186, 112, 3], [228, 122, 2.4], [250, 102, 2.8],
          ].map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} fill={ocean} opacity="0.7" />
          ))}
          <path d="M 55 24 L 105 74 L 74 44" stroke={ochre} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 105 74 L 138 30" stroke={ochre} strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
          <path d="M 192 24 L 222 106" stroke={ochre} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M 222 106 L 265 44" stroke={sage} strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
          <text x="24" y="34" fontSize="9" fill={ochre} fontFamily="monospace">550 nm AOD</text>
        </svg>
      );

    case 'ceres':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <path d="M 20 165 Q 160 108 300 165" fill={isDark ? '#212D28' : '#E1EBE5'} stroke={sage} strokeWidth="1.5" />
          <path d="M 20 112 Q 160 58 300 112" fill="none" stroke={ocean} strokeDasharray="4 4" strokeWidth="1.2" />
          <path d="M 88 26 L 104 82" stroke={ochre} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="105,86 98,77 109,75" fill={ochre} />
          <path d="M 140 82 L 154 32" stroke={ocean} strokeWidth="2" strokeLinecap="round" />
          <polygon points="155,27 148,36 159,38" fill={ocean} />
          <path d="M 208 118 L 224 32" stroke={terra} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="225,27 217,36 228,38" fill={terra} />
          <text x="72" y="20" fontSize="9" fill={ochre} fontFamily="monospace">SW IN</text>
          <text x="135" y="20" fontSize="9" fill={ocean} fontFamily="monospace">SW OUT</text>
          <text x="206" y="20" fontSize="9" fill={terra} fontFamily="monospace">OLR (IR)</text>
        </svg>
      );

    case 'power':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <path d="M 46 132 A 114 96 0 0 1 274 132" fill="none" stroke={ochre} strokeDasharray="4 4" strokeWidth="1.4" />
          <circle cx="192" cy="48" r="14" fill={ochre} opacity="0.22" />
          <circle cx="192" cy="48" r="8" fill={ochre} />
          <line x1="192" y1="62" x2="152" y2="132" stroke={ochre} strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M 24 134 L 110 134 L 146 122 L 190 134 L 296 134" fill="none" stroke={sage} strokeWidth="1.8" />
          <rect x="142" y="128" width="20" height="6" rx="1.5" fill={ocean} />
          <text x="28" y="34" fontSize="9" fill={muted} fontFamily="monospace">kWh/m²/day</text>
        </svg>
      );

    case 'comparator':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          {[42, 76, 110, 144].map((y) => (
            <line key={y} x1="28" y1={y} x2="292" y2={y} stroke={grid} strokeWidth="1" />
          ))}
          <path d="M 30 128 C 75 124, 118 104, 165 86 C 210 68, 252 44, 290 38" fill="none" stroke={sage} strokeWidth="2.2" />
          <path d="M 30 132 C 65 112, 95 128, 130 98 C 165 72, 198 92, 234 58 C 258 46, 276 52, 290 42" fill="none" stroke={terra} strokeWidth="2.2" />
          <path d="M 30 118 C 85 116, 140 100, 192 84 C 235 72, 265 62, 290 54" fill="none" stroke={ocean} strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="32" y="30" fontSize="9" fill={muted} fontFamily="monospace">Z-score · r / R²</text>
        </svg>
      );

    case 'sources':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          {[0, 1, 2].map((i) => {
            const y = 38 + i * 36;
            const c = i === 0 ? sage : i === 1 ? ocean : terra;
            return (
              <g key={i}>
                <rect x="44" y={y} width="232" height="24" rx="6" fill={isDark ? '#202B26' : '#FFFFFF'} stroke={grid} strokeWidth="1.2" />
                <circle cx="62" cy={y + 12} r="4.5" fill={c} />
                <line x1="78" y1={y + 12} x2="188" y2={y + 12} stroke={ink} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
                <line x1="214" y1={y + 12} x2="260" y2={y + 12} stroke={c} strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
              </g>
            );
          })}
        </svg>
      );

    case 'encyclopedia':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <circle cx="122" cy="84" r="44" fill="none" stroke={sage} strokeWidth="1.5" strokeOpacity="0.8" />
          <circle cx="164" cy="70" r="36" fill="none" stroke={ocean} strokeWidth="1.5" strokeOpacity="0.8" />
          <circle cx="196" cy="98" r="38" fill="none" stroke={terra} strokeWidth="1.5" strokeOpacity="0.8" />
          <circle cx="152" cy="110" r="34" fill="none" stroke={ochre} strokeWidth="1.5" strokeOpacity="0.8" />
          <circle cx="158" cy="90" r="5" fill={sage} />
          <text x="24" y="30" fontSize="9" fill={muted} fontFamily="monospace">5 Spheres · Radiative Physics</text>
        </svg>
      );

    case 'docs':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <rect x="44" y="28" width="232" height="124" rx="10" fill={isDark ? '#202B26' : '#FFFFFF'} stroke={grid} strokeWidth="1.2" />
          <line x1="112" y1="28" x2="112" y2="152" stroke={grid} strokeWidth="1.2" />
          <line x1="60" y1="50" x2="96" y2="50" stroke={sage} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="60" y1="68" x2="90" y2="68" stroke={muted} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="84" x2="94" y2="84" stroke={muted} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="100" x2="86" y2="100" stroke={muted} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          <line x1="132" y1="52" x2="220" y2="52" stroke={ink} strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" />
          <line x1="132" y1="72" x2="254" y2="72" stroke={ink} strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
          <line x1="132" y1="86" x2="242" y2="86" stroke={ink} strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
          <rect x="132" y="104" width="122" height="30" rx="5" fill={isDark ? '#18211D' : '#F3F6F2'} stroke={grid} strokeWidth="1" />
          <circle cx="146" cy="119" r="4" fill={sage} />
          <line x1="158" y1="119" x2="232" y2="119" stroke={sage} strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'guide':
    default:
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="180" fill={bg} />
          <line x1="28" y1="142" x2="292" y2="142" stroke={grid} strokeWidth="1.2" />
          <polyline
            points="32,126 54,102 76,120 98,92 120,114 142,80 164,104 186,68 208,90 230,54 252,72 274,42 292,50"
            fill="none"
            stroke={muted}
            strokeWidth="1.4"
            strokeOpacity="0.6"
          />
          <path d="M 32 120 C 90 112, 160 92, 292 50" fill="none" stroke={terra} strokeWidth="2.5" strokeLinecap="round" />
          <text x="32" y="30" fontSize="9" fill={terra} fontFamily="monospace">11-yr Filter · Signal</text>
        </svg>
      );
  }
};

interface PageVisualPlateProps {
  tabId: NavTab;
  variant?: 'header' | 'thumbnail';
  className?: string;
}

export const PageVisualPlate: React.FC<PageVisualPlateProps> = ({
  tabId,
  variant = 'header',
  className = '',
}) => {
  const { tr } = useLanguage();
  const { theme } = useTheme();
  const [imgError, setImgError] = useState(false);

  const meta = VISUAL_MAP[tabId] || VISUAL_MAP.dashboard;
  const alt = tr(meta.altFr, meta.altEn);
  const caption = tr(meta.captionFr, meta.captionEn);
  const showPhoto = Boolean(meta.image) && !imgError;

  if (variant === 'thumbnail') {
    return (
      <div
        className={`relative w-14 h-9 rounded-lg overflow-hidden shrink-0 border border-[#E7EBE6] dark:border-[#2B3530] bg-[#F0F3EF] dark:bg-[#171E1B] ${className}`}
      >
        {showPhoto ? (
          <img
            src={meta.image}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <ScientificIllustrationSvg tabId={tabId} isDark={theme === 'dark'} />
        )}
      </div>
    );
  }

  return (
    <figure
      className={`relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E7EBE6] dark:border-[#2B3530] bg-[#F0F3EF] dark:bg-[#18211D] ${className}`}
    >
      {showPhoto ? (
        <>
          <img
            src={meta.image}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#111614]/82 via-[#111614]/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <figcaption className="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono tracking-wide text-white/92 truncate drop-shadow-xs">
            {caption}
          </figcaption>
        </>
      ) : (
        <>
          <ScientificIllustrationSvg tabId={tabId} isDark={theme === 'dark'} />
          <div
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#F0F3EF]/90 dark:from-[#111614]/85 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <figcaption className="absolute bottom-2 left-3 right-3 text-[11px] font-mono tracking-wide text-[#526059] dark:text-[#C8D3CD] truncate">
            {caption}
          </figcaption>
        </>
      )}
    </figure>
  );
};
