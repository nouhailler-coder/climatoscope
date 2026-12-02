import React from 'react';
import { Calculator } from 'lucide-react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { QualityBadge } from '../components/common/QualityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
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
import { useLanguage } from '../context/LanguageContext';
import { getDomainColor } from '../styles/themeTokens';

export const SolarPage: React.FC = () => {
  const { theme } = useTheme();
  const { language, tr } = useLanguage();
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
        visualId="solar"
        category={tr('Forçages Radiatifs', 'Radiative Forcings')}
        title={tr('Soleil & activité solaire', 'Sun & solar activity')}
        description={tr(
          'Irradiance solaire totale (TSI) mesurée par radiométrie spatiale et nombre international de taches solaires (cycle de Schwabe ~11 ans).',
          'Total solar irradiance (TSI) measured by space radiometry and international sunspot number (Schwabe ~11-year cycle).'
        )}
        helpTitle={tr('Irradiance solaire totale', 'Total solar irradiance')}
        helpContent={tr(
          "Puissance radiative totale émise par le Soleil par mètre carré au sommet de l'atmosphère terrestre (moyenne ~1 361 W/m²).",
          'Total radiative power emitted by the Sun per square meter at the top of Earth’s atmosphere (mean ~1,361 W/m²).'
        )}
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
          label={tr('Irradiance solaire totale (TSI)', 'Total solar irradiance (TSI)')}
          accent="ochre"
          loading={tsi.loading}
          value={
            latestTsi?.value != null
              ? formatScientificValue(latestTsi.value, '', 2, language)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          unit={latestTsi?.value != null ? 'W/m²' : undefined}
          referenceDate={latestTsi?.timestamp}
          sublabel="NASA / LASP LISIRD"
        />
        <MetricCard
          label={tr('Taches solaires (SSN)', 'Sunspot number (SSN)')}
          accent="ocean"
          loading={spots.loading}
          value={
            latestSpots?.value != null
              ? formatScientificValue(latestSpots.value, '', 1, language)
              : tr('Donnée indisponible', 'Data unavailable')
          }
          referenceDate={latestSpots?.timestamp}
          sublabel={tr('Archive WDC-SILSO', 'WDC-SILSO archive')}
        />
        <MetricCard
          label={tr('Modulation du cycle (~11 ans)', 'Cycle modulation (~11 yrs)')}
          accent="neutral"
          value={tr('±0,09', '±0.09')}
          unit="W/m²"
          sublabel={tr('Forçage net au sol (α ≈ 0,30)', 'Net surface forcing (α ≈ 0.30)')}
          helpTitle={tr("Amplitude radiative d'un cycle solaire", 'Radiative amplitude of a solar cycle')}
          helpContent={tr(
            "Une variation de ±0,5 W/m² de la TSI correspond à ±0,09 W/m² de flux absorbé moyen après prise en compte de la sphéricité (÷4) et de l'albédo terrestre.",
            'A ±0.5 W/m² variation in TSI corresponds to ±0.09 W/m² in global mean absorbed flux after accounting for spherical geometry (÷4) and planetary albedo.'
          )}
        />
      </section>

      <section className="space-y-4">
        <SectionHeader
          title={tr('Irradiance solaire totale (TSI)', 'Total solar irradiance (TSI)')}
          subtitle={tr(
            'Série continue 1880 – présent étalonnée sur les radiomètres spatiaux SORCE et TSIS-1 TIM',
            'Continuous series 1880 – present calibrated on SORCE and TSIS-1 TIM space radiometers'
          )}
          action={
            <HelpTooltip
              title={tr('Lecture du graphique TSI', 'Reading the TSI chart')}
              content={tr(
                'Utilisez la barre d’outils du graphique pour activer la moyenne mobile, ajuster la fenêtre temporelle ou exporter les points bruts.',
                'Use the chart toolbar to toggle the moving average, adjust the time window, or export raw data points.'
              )}
            />
          }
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
          title={tr('Nombre international de taches solaires (SSN)', 'International sunspot number (SSN)')}
          subtitle={tr(
            'Archive de référence historique WDC-SILSO (Observatoire Royal de Belgique) · Cycle de Schwabe ~11 ans',
            'Historical reference archive WDC-SILSO (Royal Observatory of Belgium) · ~11-year Schwabe cycle'
          )}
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
        title={tr('Activité et cycles magnétiques solaires', 'Solar magnetic activity & cycles')}
        howItWorks={tr(
          'Comparez la courbe d’irradiance totale (TSI) et les cycles de taches solaires de ~11 ans (SSN), puis ouvrez le panneau ci-dessous pour vérifier le calcul énergétique.',
          'Compare the Total Solar Irradiance (TSI) curve with the ~11-year sunspot cycles (SSN), then expand the panel below to inspect the energy budget calculation.'
        )}
        summary={tr(
          "Suivi de l'irradiance solaire totale (TSI en W/m²) et du nombre international de taches solaires (SSN).",
          'Tracking total solar irradiance (TSI in W/m²) and the international sunspot number (SSN).'
        )}
        sourceOrg={tr(
          'NASA / LASP LISIRD (SORCE, TSIS-1 TIM) & WDC-SILSO Observatoire Royal de Belgique',
          'NASA / LASP LISIRD (SORCE, TSIS-1 TIM) & WDC-SILSO Royal Observatory of Belgium'
        )}
        methodologyNote={tr(
          "Mesure radiométrique absolue spatiale au sommet de l'atmosphère et comptages optiques historiques normalisés.",
          'Absolute spaceborne radiometry at the top of the atmosphere and normalized historical optical sunspot counts.'
        )}
        keyTakeaway={tr(
          'Depuis 1960, l’activité solaire globale reste stable ou légèrement décroissante tandis que la température mondiale progresse fortement.',
          'Since 1960, overall solar activity has remained flat or slightly declining while global surface temperature has risen sharply.'
        )}
        defaultOpen={false}
      />

      <CollapsiblePanel
        title={tr(
          'Calcul physique du forçage solaire au sommet de l’atmosphère',
          'Physical calculation of top-of-atmosphere solar forcing'
        )}
        subtitle={tr(
          'Facteur géométrique sphérique et albédo planétaire',
          'Spherical geometric factor and planetary albedo'
        )}
        icon={<Calculator className="w-4 h-4" />}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
          <p>
            {tr(
              'Comme la Terre est une sphère en rotation dont la surface vaut quatre fois sa section interceptant les rayons solaires, et qu’elle réfléchit environ 30 % du rayonnement incident (albédo α ≈ 0,30), la puissance solaire moyenne absorbée vaut :',
              'Because Earth is a rotating sphere whose surface area is four times its cross-section intercepting sunlight, and reflects roughly 30% of incoming radiation (albedo α ≈ 0.30), mean absorbed solar power is:'
            )}
          </p>
          <div className="bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-3 font-mono text-xs text-center text-[#8F6420] dark:text-[#DFB468]">
            {tr(
              'F_solaire = (TSI × (1 − α)) / 4 ≈ (1 361 × 0,70) / 4 ≈ 238 W/m²',
              'F_solar = (TSI × (1 − α)) / 4 ≈ (1,361 × 0.70) / 4 ≈ 238 W/m²'
            )}
          </div>
          <p>
            {tr(
              'La modulation de ±0,5 W/m² de la TSI au fil d’un cycle de 11 ans se traduit donc par une variation nette d’environ ±0,09 W/m² au bilan énergétique planétaire.',
              'A ±0.5 W/m² modulation of TSI over an 11-year cycle therefore translates into a net change of roughly ±0.09 W/m² in Earth’s energy budget.'
            )}
          </p>
        </div>
      </CollapsiblePanel>
    </div>
  );
};
