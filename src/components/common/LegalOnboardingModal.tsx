import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle2, Scale, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { ClimatoscopeLogo } from './ClimatoscopeLogo';

interface LegalOnboardingModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

const STORAGE_KEY_ONBOARDING = 'climatoscope_legal_accepted';

export const LegalOnboardingModal: React.FC<LegalOnboardingModalProps> = ({
  forceOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      return;
    }
    try {
      const hasAccepted = localStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (!hasAccepted) {
        setIsOpen(true);
      }
    } catch {
      setIsOpen(true);
    }
  }, [forceOpen]);

  const handleAccept = () => {
    try {
      localStorage.setItem(STORAGE_KEY_ONBOARDING, 'true');
    } catch {
      // ignore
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
          <ClimatoscopeLogo size="md" />
          <h2
            id="onboarding-title"
            className="font-serif text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] mt-4 flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
            <span>Mentions légales & avertissement de non-responsabilité</span>
          </h2>
          <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1">
            À lire attentivement avant de consulter les mesures climatiques ouvertes.
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-[13px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed custom-scrollbar">
          {/* Express Non-Responsibility Clause */}
          <div className="p-4 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-[#6E4D19] dark:text-[#E5C996] space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-[#8F6420] dark:text-[#DFB468]">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clause expresse de non-responsabilité de l’éditeur</span>
            </div>
            <p>
              L’auteur et éditeur de cette application <strong>décline formellement toute responsabilité</strong> quant à l’exactitude, la complétude, la pérennité, la mise à jour ou l’exhaustivité des données scientifiques présentées.
            </p>
            <p className="text-xs opacity-90">
              L’éditeur ne saurait en aucun cas être tenu responsable de tout dommage direct ou indirect, perte, omission ou décision prise sur la base des séries temporelles, visualisations ou corrélations statistiques fournies par cette interface.
            </p>
          </div>

          {/* 1. Provenance */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
              <span>1. Provenance des données open data</span>
            </h3>
            <p>
              ClimatOSCOPE est un <strong>visualisateur scientifique et éducatif indépendant</strong>. Toutes les observations, reconstructions et réanalyses proviennent des dépôts publics d’organismes de recherche reconnus :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs font-mono text-[#526059] dark:text-[#98A59E]">
              <li><strong>NASA GISS</strong> — Séries GISTEMP v4 & aérosols stratosphériques SAOD</li>
              <li><strong>NOAA GML & NCEI</strong> — CO₂ Mauna Loa, CH₄, N₂O, AGGI, Océans Argo & NOAAGlobalTemp</li>
              <li><strong>Berkeley Earth</strong> — Reconstructions terrestres et marines</li>
              <li><strong>NASA / LASP LISIRD</strong> — Irradiance Solaire Totale (TSI)</li>
              <li><strong>WDC-SILSO</strong> — Taches solaires historiques (SSN)</li>
              <li><strong>NSIDC</strong> — Banquise arctique et antarctique</li>
              <li><strong>Copernicus ECMWF (ERA5 / CAMS)</strong> — Températures zonales et aérosols</li>
            </ul>
            <p className="text-xs italic text-[#78847D] dark:text-[#98A59E]">
              L’application ne modifie, n’extrapole ni n’altère les valeurs numériques brutes communiquées par ces institutions.
            </p>
          </div>

          {/* 2. Epistemology */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#719DB5]" aria-hidden="true" />
              <span>2. Distinction stricte : Corrélation ≠ Causalité</span>
            </h3>
            <p>
              Les outils d’analyse intégrés (comparateur multi-séries, coefficient de Pearson <em>r</em>, régression linéaire <em>R²</em>) sont des instruments d’exploration mathématique.{' '}
              <strong>Une corrélation statistique entre deux grandeurs ne démontre pas un lien de causalité physique.</strong> Tout mécanisme causal doit s’appuyer sur les lois de la thermodynamique et du transfert radiatif.
            </p>
          </div>

          {/* 3. Local storage */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#789681]" aria-hidden="true" />
              <span>3. Confidentialité et stockage local</span>
            </h3>
            <p>
              ClimatOSCOPE fonctionne entièrement côté client sans tracking, cookie publicitaire ni collecte de données personnelles. Les préférences et le cache hors-ligne sont stockés localement sur votre appareil.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[#78847D] dark:text-[#98A59E] text-center sm:text-left">
            En poursuivant, vous reconnaissez avoir pris connaissance de ces mentions.
          </span>
          <button
            type="button"
            onClick={handleAccept}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] font-medium text-xs transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>J’ai compris et j’accepte</span>
          </button>
        </div>
      </div>
    </div>
  );
};
