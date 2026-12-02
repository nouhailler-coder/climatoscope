import React from 'react';
import { PRESET_LOCATIONS } from '../../data/baseline/nasa-power-sample';
import { GeoLocation } from '../../types/api';
import { MapPin } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

interface WorldMapPickerProps {
  currentLocation: GeoLocation;
  onSelectLocation: (loc: GeoLocation) => void;
  onSelectCoordinates: (lat: number, lon: number) => void;
}

export const WorldMapPicker: React.FC<WorldMapPickerProps> = ({
  currentLocation,
  onSelectLocation,
  onSelectCoordinates,
}) => {
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const isDark = theme === 'dark';

  const lonToX = (lon: number) => ((lon + 180) / 360) * 720;
  const latToY = (lat: number) => ((90 - lat) / 180) * 360;

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svgRect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - svgRect.left;
    const clickY = e.clientY - svgRect.top;

    const scaleX = 720 / svgRect.width;
    const scaleY = 360 / svgRect.height;

    const svgX = clickX * scaleX;
    const svgY = clickY * scaleY;

    const lon = Number(((svgX / 720) * 360 - 180).toFixed(2));
    const lat = Number((90 - (svgY / 360) * 180).toFixed(2));

    onSelectCoordinates(lat, lon);
  };

  const currX = lonToX(currentLocation.longitude);
  const currY = latToY(currentLocation.latitude);

  const oceanBg = isDark ? '#162126' : '#EAF2F5';
  const gridMain = isDark ? '#32444B' : '#BFD3DD';
  const gridSub = isDark ? '#243137' : '#D6E4EB';
  const landFill = isDark ? '#283630' : '#DCE5DE';
  const landStroke = isDark ? '#3F544B' : '#B8C7BC';
  const labelColor = isDark ? '#8FA39C' : '#6A7B73';
  const accentColor = isDark ? '#8CAE96' : '#365C4A';
  const targetColor = isDark ? '#DC896E' : '#C26B4F';

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
          {tr(
            'Carte mondiale interactive (cliquez sur un point du globe)',
            'Interactive world map (click anywhere on the globe)'
          )}
        </span>
        <span className="text-xs font-mono text-[#365C4A] dark:text-[#8CAE96] bg-[#F0F3EF] dark:bg-[#171E1B] px-2.5 py-1 rounded-md border border-[#E7EBE6] dark:border-[#2B3530] tabular-nums self-start sm:self-auto">
          Lat {currentLocation.latitude.toFixed(2)}° · Lon {currentLocation.longitude.toFixed(2)}°
        </span>
      </div>

      <div
        className="relative border border-[#DCE2DB] dark:border-[#2B3530] rounded-xl overflow-hidden"
        style={{ backgroundColor: oceanBg }}
      >
        <svg
          viewBox="0 0 720 360"
          className="w-full h-auto cursor-crosshair select-none block"
          onClick={handleMapClick}
          role="img"
          aria-label={tr(
            'Carte du monde interactive pour sélectionner une coordonnée géographique',
            'Interactive world map to select geographic coordinates'
          )}
        >
          {/* Graticule */}
          <line x1="0" y1="180" x2="720" y2="180" stroke={gridMain} strokeWidth="1" strokeDasharray="4 4" />
          <line x1="360" y1="0" x2="360" y2="360" stroke={gridMain} strokeWidth="1" strokeDasharray="4 4" />
          <line x1="0" y1="90" x2="720" y2="90" stroke={gridSub} strokeWidth="0.75" />
          <line x1="0" y1="270" x2="720" y2="270" stroke={gridSub} strokeWidth="0.75" />
          <line x1="180" y1="0" x2="180" y2="360" stroke={gridSub} strokeWidth="0.75" />
          <line x1="540" y1="0" x2="540" y2="360" stroke={gridSub} strokeWidth="0.75" />

          {/* Stylized Continents */}
          <path
            d="M 330 60 Q 400 40 480 60 Q 560 90 540 160 Q 480 180 430 190 Q 400 230 390 280 Q 360 300 340 250 Q 310 180 320 120 Z"
            fill={landFill}
            stroke={landStroke}
            strokeWidth="1"
          />
          <path
            d="M 120 50 Q 180 60 170 120 Q 150 160 170 180 Q 210 220 190 290 Q 160 320 140 260 Q 130 190 100 130 Z"
            fill={landFill}
            stroke={landStroke}
            strokeWidth="1"
          />
          <path
            d="M 580 230 Q 640 220 630 270 Q 580 290 560 250 Z"
            fill={landFill}
            stroke={landStroke}
            strokeWidth="1"
          />
          <path
            d="M 50 330 Q 360 310 670 330 L 720 360 L 0 360 Z"
            fill={landFill}
            opacity="0.75"
            stroke={landStroke}
            strokeWidth="1"
          />

          <text x="8" y="175" fill={labelColor} fontSize="8.5" fontFamily="monospace">
            {tr('Équateur (0°)', 'Equator (0°)')}
          </text>
          <text x="366" y="13" fill={labelColor} fontSize="8.5" fontFamily="monospace">
            {tr('Méridien 0°', 'Prime Meridian 0°')}
          </text>

          {/* Preset Location Pins */}
          {PRESET_LOCATIONS.map((loc) => {
            const x = lonToX(loc.longitude);
            const y = latToY(loc.latitude);
            const isSelected = loc.id === currentLocation.id;

            return (
              <g
                key={loc.id}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLocation(loc);
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 5.5 : 4}
                  fill={isSelected ? accentColor : labelColor}
                  stroke={isDark ? '#111614' : '#FFFFFF'}
                  strokeWidth="1.5"
                />
                <text
                  x={x + 7}
                  y={y + 3}
                  fill={isSelected ? accentColor : labelColor}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight={isSelected ? '600' : '400'}
                >
                  {loc.name}
                </text>
              </g>
            );
          })}

          {/* Active Reticle */}
          <circle
            cx={currX}
            cy={currY}
            r="11"
            fill="none"
            stroke={targetColor}
            strokeWidth="1.5"
            strokeDasharray="3 2.5"
          />
          <circle cx={currX} cy={currY} r="3.2" fill={targetColor} />
        </svg>
      </div>

      <p className="text-[11px] font-mono text-[#78847D] dark:text-[#98A59E] text-center">
        {tr(
          'Projection équirectangulaire WGS84 · Données satellitaires NASA POWER',
          'WGS84 equirectangular projection · NASA POWER satellite observations'
        )}
      </p>
    </div>
  );
};
