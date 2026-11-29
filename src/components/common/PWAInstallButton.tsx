import React, { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Download, Smartphone, X } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:text-[#111614] px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
        title="Installer ClimatOSCOPE en application autonome (PWA)"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Installer l’app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] px-3 py-1.5 text-xs font-medium text-[#26352F] dark:text-[#EDF1EE] border border-[#E7EBE6] dark:border-[#2B3530] transition-colors cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
          <span>Installer sur iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352F]/45 dark:bg-black/75 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] p-6 shadow-2xl text-[#26352F] dark:text-[#EDF1EE]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif text-base font-semibold flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  <span>Installer sur iPhone / iPad</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="text-[#78847D] hover:text-[#26352F] dark:hover:text-[#EDF1EE] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed mb-4">
                1. Touchez <strong>Partager</strong> dans la barre Safari.<br />
                2. Sélectionnez <strong>Sur l’écran d’accueil</strong>.<br />
                3. Confirmez en touchant <strong>Ajouter</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] py-2.5 text-xs font-medium text-white cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
