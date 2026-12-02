import React, { useEffect } from 'react';
import { X, Smartphone, Monitor, Download, Share, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../context/LanguageContext';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, install } = usePWAInstall();
  const { tr } = useLanguage();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352F]/45 dark:bg-black/75 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-title"
    >
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#EAF2EE] dark:bg-[#24312B] text-[#365C4A] dark:text-[#8CAE96]">
              <Download className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="install-title" className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                {tr('Installer ClimatOSCOPE', 'Install ClimatOSCOPE')}
              </h2>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Accès direct depuis l’écran d’accueil et consultation hors-ligne',
                  'Direct home-screen access and offline consultation'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[#78847D] hover:text-[#26352F] dark:text-[#98A59E] dark:hover:text-[#EDF1EE] hover:bg-[#E7EBE6]/60 dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            aria-label={tr('Fermer', 'Close')}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#526059] dark:text-[#B8C4BD] custom-scrollbar">
          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex items-center gap-4">
            <img
              src="/pwa-192x192.png"
              alt="Icône d’application ClimatOSCOPE"
              className="w-12 h-12 rounded-xl border border-[#DCE2DB] dark:border-[#2E3A34] shrink-0"
            />
            <div>
              <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] text-sm">
                {tr('Application Web Progressive (PWA)', 'Progressive Web App (PWA)')}
              </div>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5 leading-relaxed">
                {tr(
                  'Lancement instantané depuis votre écran d’accueil (mobile ou bureau) et consultation hors-ligne.',
                  'Instant launch from your mobile or desktop home screen with offline dataset browsing.'
                )}
              </p>
            </div>
          </div>

          {isInstallable && (
            <div className="p-4 rounded-xl bg-[#EAF2EE] dark:bg-[#1C2D24] border border-[#CEDCD3] dark:border-[#2E4639] space-y-3">
              <div className="flex items-center gap-2 text-[#365C4A] dark:text-[#8CAE96] font-medium text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tr('Installation en un clic disponible', 'One-click installation available')}</span>
              </div>
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:text-[#111614] text-white font-medium text-xs transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{tr('Installer maintenant sur cet appareil', 'Install now on this device')}</span>
              </button>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-2">
            <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2 text-xs">
              <Smartphone className="w-4 h-4 text-[#719DB5]" aria-hidden="true" />
              <span>{tr('Sur iPhone et iPad (Safari iOS)', 'On iPhone & iPad (iOS Safari)')}</span>
            </div>
            <ol className="list-decimal pl-5 space-y-1 leading-relaxed">
              <li>
                {tr('Touchez l’icône ', 'Tap the ')}
                <span className="font-medium inline-flex items-center gap-1">
                  <Share className="w-3 h-3 inline" /> {tr('Partager', 'Share')}
                </span>
                {tr(' dans Safari.', ' icon in Safari.')}
              </li>
              <li>
                {tr('Sélectionnez ', 'Select ')}
                <strong>{tr('Sur l’écran d’accueil', 'Add to Home Screen')}</strong>.
              </li>
              <li>
                {tr('Confirmez en touchant ', 'Confirm by tapping ')}
                <strong>{tr('Ajouter', 'Add')}</strong>.
              </li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-2">
            <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2 text-xs">
              <Smartphone className="w-4 h-4 text-[#789681]" aria-hidden="true" />
              <span>{tr('Sur Android (Chrome, Firefox, Brave)', 'On Android (Chrome, Firefox, Brave)')}</span>
            </div>
            <ol className="list-decimal pl-5 space-y-1 leading-relaxed">
              <li>{tr('Ouvrez le menu du navigateur (⋮) en haut à droite.', 'Open the browser menu (⋮) in the top right.')}</li>
              <li>
                {tr('Sélectionnez ', 'Select ')}
                <strong>{tr('Installer l’application', 'Install app')}</strong>
                {tr(' ou ', ' or ')}
                <strong>{tr('Ajouter à l’écran d’accueil', 'Add to Home screen')}</strong>.
              </li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-2">
            <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2 text-xs">
              <Monitor className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
              <span>{tr('Sur ordinateur (Chrome, Edge, Arc)', 'On Desktop (Chrome, Edge, Arc)')}</span>
            </div>
            <p className="leading-relaxed">
              {tr(
                'Cliquez sur l’icône d’installation située à droite dans la barre d’adresse de votre navigateur.',
                'Click the install icon on the right side of your browser’s address bar.'
              )}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex items-center justify-between">
          <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
            {tr('Application autonome hors-ligne', 'Standalone offline application')}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] font-medium text-xs transition-colors cursor-pointer"
          >
            {tr('Fermer', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
