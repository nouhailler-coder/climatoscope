import React, { useState } from 'react';
import { Download, Info, MapPin, RefreshCw } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { WorldMapPicker } from '../components/power/WorldMapPicker';
import {
  PageHeader,
  MetricCard,
  CollapsiblePanel,
  LoadingState,
  ErrorState,
} from '../components/ui';
import { PRESET_LOCATIONS } from '../data/baseline/nasa-power-sample';
import { useDataset } from '../hooks/useDataset';
import { datasetService } from '../services/dataset-service';
import { GeoLocation } from '../types/api';
import { exportDatasetToCSV, exportDatasetToJSON } from '../utils/export';
import { formatScientificValue } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';
import { getDomainColor } from '../styles/themeTokens';

export const NasaPowerPage: React.FC = () => {
  const { theme } = useTheme();
  const solarColor = getDomainColor('solar', theme);

  const [currentLoc, setCurrentLoc] = useState<GeoLocation>(datasetService.getNasaPowerLocation());
  const [customLat, setCustomLat] = useState<string>(currentLoc.latitude.toString());
  const [customLon, setCustomLon] = useState<string>(currentLoc.longitude.toString());
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [coordError, setCoordError] = useState<string | null>(null);

  const power = useDataset(`nasa-power-radiation-${currentLoc.id}`);

  const latestPoint =
    power.dataset?.data && power.dataset.data.length > 0
      ? power.dataset.data[power.dataset.data.length - 1]
      : undefined;

  const handleSelectPreset = (loc: GeoLocation) => {
    setCoordError(null);
    setIsCustomMode(false);
    setCurrentLoc(loc);
    setCustomLat(loc.latitude.toString());
    setCustomLon(loc.longitude.toString());
    datasetService.setNasaPowerLocation(loc);
    power.refresh();
  };

  const handleSelectMapCoords = (lat: number, lon: number) => {
    setCoordError(null);
    const customLoc: GeoLocation = {
      id: `custom_${lat.toFixed(2)}_${lon.toFixed(2)}`,
      name: `Point [${lat.toFixed(2)}°, ${lon.toFixed(2)}°]`,
      country: 'Coordonnées libres',
      latitude: lat,
      longitude: lon,
    };
    setIsCustomMode(true);
    setCustomLat(lat.toString());
    setCustomLon(lon.toString());
    setCurrentLoc(customLoc);
    datasetService.setNasaPowerLocation(customLoc);
    power.refresh();
  };

  const handleApplyCustomCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setCoordError('Coordonnées invalides : latitude entre −90° et +90°, longitude entre −180° et +180°.');
      return;
    }
    handleSelectMapCoords(lat, lon);
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (!power.dataset) return;
    if (format === 'csv') {
      exportDatasetToCSV(power.dataset.metadata, power.dataset.data);
    } else {
      exportDatasetToJSON(power.dataset.metadata, power.dataset.data);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Outils & Données"
        title="Rayonnement solaire au sol (NASA POWER)"
        description="Énergie solaire incidente descendante intégrée au sol (ALLSKY_SFC_SW_DWN, en kWh/m²/jour) pour n’importe quel point du globe."
        helpTitle="Paramètre ALLSKY_SFC_SW_DWN"
        helpContent="Flux radiatif solaire descendant au sol intégrant la nébulosité réelle observée par satellite (GEWEX/SRB, CERES et MERRA-2) à résolution 0,5° × 0,5°."
        actions={
          <>
            <StatusBadge
              status={power.status}
              onRefresh={power.refresh}
              lastObservationDate={power.dataset?.metadata.lastObservationDate || power.dataset?.metadata.endDate}
              retrievedAt={power.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={power.qualityReport} />
            {power.dataset && (
              <div className="inline-flex rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleExport('csv')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#FFFFFF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('json')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#FFFFFF] dark:hover:bg-[#25302B] transition-colors cursor-pointer"
                >
                  <span>JSON</span>
                </button>
              </div>
            )}
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Station ou coordonnée active"
          accent="sage"
          value={currentLoc.name}
          sublabel={currentLoc.country}
        />
        <MetricCard
          label="Dernier flux mesuré"
          accent="ochre"
          loading={power.loading}
          value={
            latestPoint?.value != null
              ? formatScientificValue(latestPoint.value, '', 2)
              : 'Donnée indisponible'
          }
          unit={latestPoint?.value != null ? 'kWh/m²/j' : undefined}
          referenceDate={latestPoint?.timestamp}
          sublabel="ALLSKY_SFC_SW_DWN"
        />
        <MetricCard
          label="Coordonnées géographiques"
          accent="ocean"
          value={`${currentLoc.latitude.toFixed(2)}°, ${currentLoc.longitude.toFixed(2)}°`}
          sublabel="Résolution grille 0,5° × 0,5°"
        />
      </section>

      <WorldMapPicker
        currentLocation={currentLoc}
        onSelectLocation={handleSelectPreset}
        onSelectCoordinates={handleSelectMapCoords}
      />

      {/* Station Presets & Custom Coordinates */}
      <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-4">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-[#526059] dark:text-[#B8C4BD] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
            <span>Observatoires et villes de référence</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_LOCATIONS.map((loc) => {
              const isSelected = !isCustomMode && currentLoc.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelectPreset(loc)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614] border-transparent'
                      : 'bg-[#F7F8F5] dark:bg-[#171E1B] text-[#526059] dark:text-[#B8C4BD] border-[#E7EBE6] dark:border-[#28322D] hover:border-[#789681]'
                  }`}
                >
                  <span>{loc.name}</span>
                  <span className="ml-1.5 opacity-75 font-mono text-[11px]">({loc.country})</span>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleApplyCustomCoords}
          className="pt-4 border-t border-[#E7EBE6] dark:border-[#2B3530] space-y-2"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[#78847D] dark:text-[#98A59E]">Coordonnées personnalisées :</span>
            <label className="inline-flex items-center gap-1.5 text-xs font-mono text-[#526059] dark:text-[#B8C4BD]">
              <span>Lat</span>
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-lg bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] text-xs text-[#26352F] dark:text-[#EDF1EE] font-mono focus:outline-none focus:border-[#365C4A]"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-mono text-[#526059] dark:text-[#B8C4BD]">
              <span>Lon</span>
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                value={customLon}
                onChange={(e) => setCustomLon(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-lg bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] text-xs text-[#26352F] dark:text-[#EDF1EE] font-mono focus:outline-none focus:border-[#365C4A]"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F0F3EF] dark:bg-[#24312B] hover:bg-[#E7EBE6] dark:hover:bg-[#2F3D37] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Interroger l’API NASA POWER</span>
            </button>
          </div>
          {coordError && (
            <p className="text-xs text-[#A65339] dark:text-[#DC896E]" role="alert">
              {coordError}
            </p>
          )}
        </form>
      </section>

      {power.loading && !power.dataset && <LoadingState />}
      {power.error && !power.dataset && <ErrorState message={power.error} onRetry={power.refresh} />}
      {power.dataset && (
        <TimeSeriesChart
          data={power.dataset.data}
          metadata={power.dataset.metadata}
          status={power.status}
          color={solarColor}
          showMovingAverageDefault={true}
        />
      )}

      <ContextualBanner
        screenId="nasa_power"
        title="Rayonnement solaire incident au sol & Climatologie locale"
        summary="Le programme NASA POWER fournit des séries mensuelles de rayonnement solaire descendant à résolution 0,5° × 0,5°."
        sourceOrg="NASA Langley Research Center (POWER Project)"
        methodologyNote="Flux à ciel variable (ALLSKY_SFC_SW_DWN) en kWh/m²/jour combinant observations satellite GEWEX/SRB, CERES et réanalyse MERRA-2."
        keyTakeaway="Ce module illustre la différence entre l'irradiance au sommet de l'atmosphère (~1 361 W/m²) et l'énergie reçue au sol après diffusion et couverture nuageuse."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Caractéristiques techniques de l’API NASA POWER"
        subtitle="Point de terminaison public et mise en cache locale IndexedDB"
        icon={<Info className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-2 pt-2 text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            Point de terminaison public :{' '}
            <code className="font-mono text-[#365C4A] dark:text-[#8CAE96]">
              https://power.larc.nasa.gov/api/temporal/monthly/point
            </code>
          </p>
          <p>
            Données issues des satellites météorologiques géostationnaires et polaires (FLASHFlux, CERES SYN1deg), mises en cache localement dans IndexedDB pour la consultation hors ligne.
          </p>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
