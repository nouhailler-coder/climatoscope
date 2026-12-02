import React from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../context/LanguageContext';
import { Download } from 'lucide-react';

interface PWAInstallButtonProps {
  onOpenInstallModal: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onOpenInstallModal }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { tr } = useLanguage();

  // Hide automatically when running in standalone installed PWA mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    onOpenInstallModal();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
      title={tr(
        'Installer l’application sur votre mobile ou ordinateur (PWA)',
        'Install the application on your mobile or desktop (PWA)'
      )}
      aria-label={tr('Installer l’application', 'Install application')}
    >
      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden 2xl:inline">{tr('Installer l’app', 'Install app')}</span>
      <span className="hidden sm:inline 2xl:hidden">{tr('Installer', 'Install')}</span>
    </button>
  );
};
