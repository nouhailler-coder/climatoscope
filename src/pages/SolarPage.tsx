import React from 'react';
import { Calculator } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import {
  PageHeader,
  MetricCard,
  SectionHeader,
  CollapsiblePanel,
  LoadingState,
  ErrorState,
} from '../components/ui';
import { useDataset } from '../hooks/useDataset';
import { formatScientificValue } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';
import { getDomainColor } from '../styles/themeTokens';

export const SolarPage: React.FC = () => {
  const { theme } = useTheme();
  const tsi = useDataset('solar-tsi-lisird');
  const spots = useDataset('solar-sunspots-silso');

  const solarColor = getDomainColor('solar', theme);
  const spotsColor = getDomainColor('ocean', theme);

  const latestTsi =
    tsi.dataset?.data && tsi.dataset.data.length > 0
      ? tsi.dataset.data[tsi.dataset.data.length - 1]
      : undefined;
  const latestSpots =
    spots.dataset?.data && spots.dataset.data.length > 0
      ? spots.dataset.data[spots.dataset.data.length - 1]
      : undefined;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Forçages Radiatifs"
        title="Soleil & activité solaire"
        description="Irradiance solaire totale (TSI) mesurée par radiométrie spatiale et nombre international de taches solaires (cycle de Schwabe ~11 ans)."
        helpTitle="Irradiance solaire totale"
        helpContent="Puissance radiative totale émise par le Soleil par mètre carré au sommet de l'atmosphère terrestre (moyenne ~1 361 W/m²)."
        actions={
          <>
            <StatusBadge
              status={tsi.status}
              onRefresh={tsi.refresh}
              lastObservationDate={tsi.dataset?.metadata.lastObservationDate || tsi.dataset?.metadata.endDate}
              retrievedAt={tsi.dataset?.metadata.retrievedAt}
            />
            <QualityBadge report={tsi.qualityReport} />
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Irradiance solaire totale (TSI)"
          accent="ochre"
          loading={tsi.loading}
          value={
            latestTsi?.value != null
              ? formatScientificValue(latestTsi.value, '', 2)
              : 'Donnée indisponible'
          }
          unit={latestTsi?.value != null ? 'W/m²' : undefined}
          referenceDate={latestTsi?.timestamp}
          sublabel="NASA / LASP LISIRD"
        />
        <MetricCard
          label="Taches solaires (SSN)"
          accent="ocean"
          loading={spots.loading}
          value={
            latestSpots?.value != null
              ? formatScientificValue(latestSpots.value, '', 1)
              : 'Donnée indisponible'
          }
          referenceDate={latestSpots?.timestamp}
          sublabel="Archive WDC-SILSO"
        />
        <MetricCard
          label="Modulation du cycle (~11 ans)"
          accent="neutral"
          value="±0,09"
          unit="W/m²"
          sublabel="Forçage net au sol (α ≈ 0,30)"
          helpTitle="Amplitude radiative d'un cycle solaire"
          helpContent="Une variation de ±0,5 W/m² de la TSI correspond à ±0,09 W/m² de flux absorbé moyen après prise en compte de la sphéricité (÷4) et de l'albédo terrestre."
        />
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Irradiance solaire totale (TSI)"
          subtitle="Série continue 1880 – présent étalonnée sur les radiomètres spatiaux SORCE et TSIS-1 TIM"
        />
        {tsi.loading && !tsi.dataset && <LoadingState />}
        {tsi.error && !tsi.dataset && <ErrorState message={tsi.error} onRetry={tsi.refresh} />}
        {tsi.dataset && (
          <TimeSeriesChart
            data={tsi.dataset.data}
            metadata={tsi.dataset.metadata}
            status={tsi.status}
            color={solarColor}
            showMovingAverageDefault={false}
          />
        )}
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Nombre international de taches solaires (SSN)"
          subtitle="Archive de référence historique WDC-SILSO (Observatoire Royal de Belgique) · Cycle de Schwabe ~11 ans"
          action={
            <StatusBadge
              status={spots.status}
              onRefresh={spots.refresh}
              lastObservationDate={spots.dataset?.metadata.lastObservationDate || spots.dataset?.metadata.endDate}
              retrievedAt={spots.dataset?.metadata.retrievedAt}
              compact
            />
          }
        />
        {spots.loading && !spots.dataset && <LoadingState />}
        {spots.dataset && (
          <TimeSeriesChart
            data={spots.dataset.data}
            metadata={spots.dataset.metadata}
            status={spots.status}
            color={spotsColor}
            showMovingAverageDefault={true}
          />
        )}
      </section>

      <ContextualBanner
        screenId="solar"
        title="Activité et cycles magnétiques solaires"
        summary="Suivi de l'irradiance solaire totale (TSI en W/m²) et du nombre international de taches solaires (SSN)."
        sourceOrg="NASA / LASP LISIRD (SORCE, TSIS-1 TIM) & WDC-SILSO Observatoire Royal de Belgique"
        methodologyNote="Mesure radiométrique absolue spatiale au sommet de l'atmosphère et comptages optiques historiques normalisés."
        keyTakeaway="Depuis 1960, l'activité solaire globale reste stable ou légèrement décroissante tandis que la température mondiale progresse fortement."
        defaultOpen={false}
      />

      <CollapsiblePanel
        title="Calcul physique du forçage solaire au sommet de l’atmosphère"
        subtitle="Facteur géométrique sphérique et albédo planétaire"
        icon={<Calculator className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            Comme la Terre est une sphère en rotation dont la surface vaut quatre fois sa section interceptant les rayons solaires, et qu’elle réfléchit environ 30 % du rayonnement incident (albédo α ≈ 0,30), la puissance solaire moyenne absorbée vaut :
          </p>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#8F6420] dark:text-[#DFB468]">
            F_solaire = (TSI × (1 − α)) / 4 ≈ (1 361 × 0,70) / 4 ≈ 238 W/m²
          </div>
          <p>
            La modulation de ±0,5 W/m² de la TSI au fil d’un cycle de 11 ans se traduit donc par une variation nette d’environ <strong>±0,09 W/m²</strong> au bilan énergétique planétaire.
          </p>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
