import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Scale,
  Sparkles,
  BookOpen,
  AlertTriangle,
  Menu,
  RefreshCw,
  Compass,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { ClimatoscopeLogo } from './ClimatoscopeLogo';
import { useLanguage } from '../../context/LanguageContext';

interface LegalOnboardingModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
  onOpenDocs?: () => void;
}

const STORAGE_KEY_ONBOARDING = 'climatoscope_onboarding_v2_accepted';
const STORAGE_KEY_LEGACY_LEGAL = 'climatoscope_legal_accepted';

export const LegalOnboardingModal: React.FC<LegalOnboardingModalProps> = ({
  forceOpen = false,
  onClose,
  onOpenDocs,
}) => {
  const { tr } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(forceOpen ? 2 : 1);

  useEffect(() => {
    if (forceOpen) {
      setStep(2);
      setIsOpen(true);
      return;
    }
    try {
      const hasAccepted = localStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (!hasAccepted) {
        setStep(1);
        setIsOpen(true);
      }
    } catch {
      setStep(1);
      setIsOpen(true);
    }
  }, [forceOpen]);

  const handleAccept = () => {
    try {
      localStorage.setItem(STORAGE_KEY_ONBOARDING, 'true');
      localStorage.setItem(STORAGE_KEY_LEGACY_LEGAL, 'true');
    } catch {
      // ignore storage errors in restricted environments
    }
    setIsOpen(false);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352F]/45 dark:bg-black/80 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <ClimatoscopeLogo size="md" />

            {/* Step switcher */}
            <div
              role="tablist"
              aria-label={tr('Étapes d’accueil', 'Onboarding steps')}
              className="inline-flex items-center p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] text-xs self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={step === 1}
                onClick={() => setStep(1)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  step === 1
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                {tr('1. Bienvenue', '1. Welcome')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 2}
                onClick={() => setStep(2)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  step === 2
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                {tr('2. Mentions légales', '2. Legal Notices')}
              </button>
            </div>
          </div>

          <h2
            id="onboarding-title"
            className="font-serif text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] mt-4 flex items-center gap-2"
          >
            {step === 1 ? (
              <>
                <Compass className="w-5 h-5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>
                  {tr(
                    'Bienvenue dans ClimatOSCOPE',
                    'Welcome to ClimatOSCOPE'
                  )}
                </span>
              </>
            ) : (
              <>
                <Scale className="w-5 h-5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>
                  {tr(
                    'Mentions légales & non-responsabilité',
                    'Legal Notices & Disclaimer of Liability'
                  )}
                </span>
              </>
            )}
          </h2>
          <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1">
            {step === 1
              ? tr(
                  'Découvrez l’observatoire scientifique en quelques repères avant de consulter les séries ouvertes.',
                  'Explore the key features of the scientific observatory before viewing the open datasets.'
                )
              : tr(
                  'À lire attentivement avant de consulter les mesures climatiques ouvertes.',
                  'Please read carefully before exploring the open climate datasets.'
                )}
          </p>
        </div>

        {/* Modal Body */}
        {step === 1 ? (
          <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-[13px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed custom-scrollbar">
            <p className="text-sm text-[#26352F] dark:text-[#EDF1EE]">
              {tr(
                'ClimatOSCOPE rassemble les principales séries instrumentales et reconstructions publiques (NASA, NOAA, NSIDC, Berkeley Earth, Copernicus) dans une interface claire, sans bruit visuel.',
                'ClimatOSCOPE brings together leading public instrumental series and reconstructions (NASA, NOAA, NSIDC, Berkeley Earth, Copernicus) in a clear, distraction-free interface.'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1.5">
                <div className="flex items-center gap-2 font-medium text-[#26352F] dark:text-[#EDF1EE]">
                  <Menu className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>{tr('Menu par catégories', 'Categorized Menu')}</span>
                </div>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr(
                    'Utilisez le bouton menu en haut à gauche ou la barre d’icônes pour parcourir les 16 modules scientifiques, l’Encyclopédie et la Documentation classés par thème.',
                    'Use the top-left menu button or quick icon bar to browse all 16 scientific modules, the Encyclopedia, and Documentation organized by theme.'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1.5">
                <div className="flex items-center gap-2 font-medium text-[#26352F] dark:text-[#EDF1EE]">
                  <RefreshCw className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>{tr('Mises à jour automatiques', 'Automatic Updates')}</span>
                </div>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr(
                    'Le service PWA vérifie et installe automatiquement les nouvelles versions en arrière-plan. Consultez l’état détaillé ou forcez une mise à jour dans les Paramètres système.',
                    'The PWA service automatically checks for and installs new releases in the background. View update status or force a refresh in System Settings.'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1.5">
                <div className="flex items-center gap-2 font-medium text-[#26352F] dark:text-[#EDF1EE]">
                  <Sparkles className="w-4 h-4 text-[#789681]" aria-hidden="true" />
                  <span>{tr('Bilingue FR/EN & thème', 'Bilingual EN/FR & Theme')}</span>
                </div>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr(
                    'Basculez entre le français et l’anglais ainsi qu’entre le thème clair scientifique et le thème sombre à tout moment depuis l’en-tête.',
                    'Switch between French and English or between Light Scientific and Dark Observatory themes anytime from the header.'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1.5">
                <div className="flex items-center gap-2 font-medium text-[#26352F] dark:text-[#EDF1EE]">
                  <ShieldAlert className="w-4 h-4 text-[#719DB5]" aria-hidden="true" />
                  <span>{tr('Rigueur méthodologique', 'Methodological Rigor')}</span>
                </div>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr(
                    'Chaque graphique expose la source institutionnelle, les incertitudes et un guide épistémologique rappelant la distinction entre corrélation et causalité.',
                    'Each chart cites its institutional source, uncertainties, and an epistemological guide distinguishing correlation from causation.'
                  )}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-[#6E4D19] dark:text-[#E5C996] text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#8F6420] dark:text-[#DFB468]" aria-hidden="true" />
              <span>
                {tr(
                  'Avant d’accéder aux données, veuillez prendre connaissance de la clause de non-responsabilité à l’étape suivante.',
                  'Before accessing the datasets, please review the disclaimer of liability in the next step.'
                )}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-[13px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed custom-scrollbar">
            {/* Express Non-Responsibility Clause */}
            <div className="p-4 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-[#6E4D19] dark:text-[#E5C996] space-y-2">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#8F6420] dark:text-[#DFB468]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {tr(
                    'Clause expresse de non-responsabilité',
                    'Express Disclaimer of Non-Liability'
                  )}
                </span>
              </div>
              <p className="font-medium">
                {tr(
                  'Je (l’auteur et éditeur de ClimatOSCOPE) ne suis en aucun cas responsable des données fournies dans l’application, ni de leur exactitude, complétude, pérennité ou mise à jour.',
                  'I (the author and publisher of ClimatOSCOPE) am in no way responsible for the data provided in this application, nor for its accuracy, completeness, continuity, or timeliness.'
                )}
              </p>
              <p className="text-xs opacity-90">
                {tr(
                  'Je ne pourrai en aucun cas être tenu responsable de tout dommage direct ou indirect, perte, omission, erreur de transmission ou décision prise sur la base des séries temporelles, visualisations ou corrélations statistiques présentées dans cette interface.',
                  'Under no circumstances shall I be held liable for any direct or indirect damages, losses, omissions, transmission errors, or decisions made on the basis of the time series, visualizations, or statistical correlations presented in this interface.'
                )}
              </p>
            </div>

            {/* 1. Provenance */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>
                  {tr('1. Provenance des données open data', '1. Open-Data Provenance')}
                </span>
              </h3>
              <p>
                {tr(
                  'ClimatOSCOPE est un visualisateur scientifique et éducatif indépendant. Toutes les observations, reconstructions et réanalyses proviennent exclusivement des dépôts publics d’organismes de recherche reconnus :',
                  'ClimatOSCOPE is an independent scientific and educational data viewer. All observations, reconstructions, and reanalyses come exclusively from public repositories of recognized research institutions:'
                )}
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs font-mono text-[#526059] dark:text-[#98A59E]">
                <li>
                  <strong>NASA GISS</strong> —{' '}
                  {tr(
                    'Séries GISTEMP v4 & aérosols stratosphériques SAOD',
                    'GISTEMP v4 series & stratospheric aerosols (SAOD)'
                  )}
                </li>
                <li>
                  <strong>NOAA GML & NCEI</strong> —{' '}
                  {tr(
                    'CO₂ Mauna Loa, CH₄, N₂O, AGGI, Océans Argo & NOAAGlobalTemp',
                    'Mauna Loa CO₂, CH₄, N₂O, AGGI, Argo Oceans & NOAAGlobalTemp'
                  )}
                </li>
                <li>
                  <strong>Berkeley Earth</strong> —{' '}
                  {tr('Reconstructions terrestres et marines', 'Land and ocean temperature reconstructions')}
                </li>
                <li>
                  <strong>NASA / LASP LISIRD</strong> —{' '}
                  {tr('Irradiance Solaire Totale (TSI)', 'Total Solar Irradiance (TSI)')}
                </li>
                <li>
                  <strong>WDC-SILSO</strong> —{' '}
                  {tr('Taches solaires historiques (SSN)', 'Historical Sunspot Numbers (SSN)')}
                </li>
                <li>
                  <strong>NSIDC</strong> —{' '}
                  {tr('Banquise arctique et antarctique', 'Arctic and Antarctic sea ice extent')}
                </li>
                <li>
                  <strong>Copernicus ECMWF (ERA5 / CAMS)</strong> —{' '}
                  {tr('Températures zonales et aérosols', 'Zonal temperatures and atmospheric aerosols')}
                </li>
              </ul>
              <p className="text-xs italic text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'L’application ne modifie, n’extrapole ni n’altère les valeurs numériques brutes communiquées par ces institutions.',
                  'This application does not modify, extrapolate, or alter the raw numerical values published by these institutions.'
                )}
              </p>
            </div>

            {/* 2. Epistemology */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#719DB5]" aria-hidden="true" />
                <span>
                  {tr(
                    '2. Distinction stricte : Corrélation ≠ Causalité',
                    '2. Strict Distinction: Correlation ≠ Causation'
                  )}
                </span>
              </h3>
              <p>
                {tr(
                  'Les outils d’analyse intégrés (comparateur multi-séries, coefficient de Pearson r, régression linéaire R²) sont des instruments d’exploration mathématique. Une corrélation statistique entre deux grandeurs ne démontre pas un lien de causalité physique. Tout mécanisme causal doit s’appuyer sur les lois de la thermodynamique et du transfert radiatif.',
                  'The built-in analysis tools (multi-series comparator, Pearson r coefficient, linear regression R²) are mathematical exploration instruments. A statistical correlation between two quantities does not establish physical causation; any causal mechanism must be grounded in thermodynamics and radiative transfer physics.'
                )}
              </p>
            </div>

            {/* 3. Local storage */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#789681]" aria-hidden="true" />
                <span>
                  {tr('3. Confidentialité et stockage local', '3. Privacy & Local Storage')}
                </span>
              </h3>
              <p>
                {tr(
                  'ClimatOSCOPE fonctionne entièrement côté client sans tracking, cookie publicitaire ni collecte de données personnelles. Les préférences et le cache hors-ligne sont stockés localement sur votre appareil.',
                  'ClimatOSCOPE runs entirely client-side with zero tracking, advertising cookies, or personal data collection. Preferences and offline series caches are stored locally on your device.'
                )}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex flex-col sm:flex-row items-center justify-between gap-3">
          {step === 1 ? (
            <>
              <div className="flex flex-wrap items-center gap-3 justify-center sm:justify-start">
                <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr(
                    'Étape 1 sur 2 — Prise en main de l’interface',
                    'Step 1 of 2 — Interface overview'
                  )}
                </span>
                {onOpenDocs && (
                  <button
                    type="button"
                    onClick={() => {
                      handleAccept();
                      onOpenDocs();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tr('Ouvrir la documentation', 'Open documentation')}</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] font-medium text-xs transition-colors cursor-pointer"
              >
                <span>{tr('Continuer vers les mentions légales', 'Continue to Legal Notices')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE] hover:bg-[#E7EBE6]/50 dark:hover:bg-[#25302B] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Accueil', 'Welcome')}</span>
                </button>
                <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
                  {tr('Étape 2 sur 2', 'Step 2 of 2')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAccept}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] font-medium text-xs transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{tr('J’ai compris et j’accepte', 'I understand and accept')}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
