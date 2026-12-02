import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  RefreshCw,
  DownloadCloud,
  CheckCircle2,
  Calendar,
  Clock,
  Sun,
  Moon,
  ShieldCheck,
  Smartphone,
  Info,
  Server,
  Wifi,
  WifiOff,
  Languages,
  FileText,
} from 'lucide-react';
import { useAutoUpdate } from '../../hooks/useAutoUpdate';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { APP_RELEASE_DATE, APP_RELEASE_DATE_EN, APP_VERSION, updateService } from '../../services/update-service';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface SystemSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLegal: () => void;
  onOpenInstallModal: () => void;
  onOpenDocs?: () => void;
}

export const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({
  isOpen,
  onClose,
  onOpenLegal,
  onOpenInstallModal,
  onOpenDocs,
}) => {
  const { isChecking, lastCheckDate, lastAutoInstallDate, checkForUpdates, forceUpdate } = useAutoUpdate();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, tr } = useLanguage();
  const { isInstalled } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleManualCheck = async () => {
    setFeedback(tr('Recherche de mises à jour en cours…', 'Checking for updates…'));
    const found = await checkForUpdates();
    const freshStatus = updateService.getStatus();
    if (found || freshStatus.statusCode === 'installed_background') {
      setFeedback(
        tr(
          'Nouvelle version détectée et installée automatiquement en arrière-plan.',
          'New version detected and automatically installed in the background.'
        )
      );
    } else if (freshStatus.statusCode === 'offline' || !navigator.onLine) {
      setFeedback(
        tr(
          'Mode hors ligne : la version locale en cache reste active.',
          'Offline mode: cached local version remains active.'
        )
      );
    } else {
      setFeedback(tr('Votre application est à jour.', 'Your application is up to date.'));
    }
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleForceUpdate = () => {
    setFeedback(tr('Purge des caches et rechargement immédiat…', 'Clearing caches and reloading now…'));
    forceUpdate();
  };

  const formattedLastCheck = lastCheckDate
    ? new Date(lastCheckDate).toLocaleString(language === 'en' ? 'en-US' : 'fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'medium',
      })
    : tr('Première session en cours', 'First active session');

  const formattedLastAutoInstall = lastAutoInstallDate
    ? new Date(lastAutoInstallDate).toLocaleString(language === 'en' ? 'en-US' : 'fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  const releaseDateLabel = language === 'en' ? APP_RELEASE_DATE_EN : APP_RELEASE_DATE;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352F]/45 dark:bg-black/75 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#EAF2EE] dark:bg-[#24312B] text-[#365C4A] dark:text-[#8CAE96]">
              <Settings className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-title" className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                {tr('Paramètres système', 'System Settings')}
              </h2>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Version, mises à jour automatiques, langue et affichage',
                  'Version, background updates, language, and display'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[#78847D] hover:text-[#26352F] dark:text-[#98A59E] dark:hover:text-[#EDF1EE] hover:bg-[#E7EBE6]/60 dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            aria-label={tr('Fermer les paramètres', 'Close settings')}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs custom-scrollbar">
          {/* Version & Updates */}
          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E7EBE6] dark:border-[#28322D]">
              <div className="flex items-center gap-2 font-medium text-sm text-[#26352F] dark:text-[#EDF1EE]">
                <Server className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>{tr('Versions et mises à jour', 'Version & Updates')}</span>
              </div>
              <span className="font-mono text-xs text-[#365C4A] dark:text-[#8CAE96] font-medium">
                {APP_VERSION}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530]">
                <Calendar className="w-4 h-4 text-[#78847D] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    {tr('Date de sortie', 'Release date')}
                  </div>
                  <div className="text-[#26352F] dark:text-[#EDF1EE] font-medium tabular-nums">
                    {releaseDateLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530]">
                <Clock className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    {tr('Dernière vérification', 'Last checked')}
                  </div>
                  <div className="text-[#365C4A] dark:text-[#8CAE96] font-medium tabular-nums">
                    {formattedLastCheck}
                  </div>
                </div>
              </div>

              <div
                className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530]"
                title={
                  isOnline
                    ? tr('Connexion active aux dépôts open-data', 'Active connection to open-data repositories')
                    : tr('Mode hors-ligne actif (cache local IndexedDB)', 'Offline mode active (local IndexedDB cache)')
                }
              >
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96] mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <WifiOff className="w-4 h-4 text-[#B88635] mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <div className="text-[#78847D] dark:text-[#98A59E] text-[11px]">
                    {tr('Connexion réseau', 'Network status')}
                  </div>
                  <div
                    className={`font-medium ${
                      isOnline
                        ? 'text-[#365C4A] dark:text-[#8CAE96]'
                        : 'text-[#8F6420] dark:text-[#E0B66A]'
                    }`}
                  >
                    {isOnline ? tr('En ligne', 'Online') : tr('Hors ligne', 'Offline')}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs p-3 rounded-xl bg-[#EAF2F5] dark:bg-[#1A2830] border border-[#CFE0E8] dark:border-[#2A3F4B] text-[#355669] dark:text-[#A9C9DA]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <span>
                  <strong>{tr('Mises à jour automatiques en arrière-plan actives :', 'Background auto-updates active:')}</strong>{' '}
                  {tr(
                    'l’application vérifie régulièrement les nouvelles versions (toutes les 30 minutes, au retour d’onglet et à la reconnexion) et les installe automatiquement en arrière-plan.',
                    'the app regularly checks for new versions (every 30 minutes, on tab return, and on reconnect) and installs them automatically in the background.'
                  )}
                </span>
                {formattedLastAutoInstall && (
                  <div className="text-[11px] font-mono opacity-90">
                    {tr('Dernière installation automatique :', 'Last automatic background install:')}{' '}
                    {formattedLastAutoInstall}
                  </div>
                )}
              </div>
            </div>

            {feedback && (
              <div className="text-xs p-3 rounded-xl bg-[#EAF2EE] dark:bg-[#1C2D24] border border-[#CEDCD3] dark:border-[#2E4639] text-[#365C4A] dark:text-[#8CAE96] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={isChecking}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] font-medium text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>
                  {isChecking
                    ? tr('Vérification…', 'Checking…')
                    : tr('Vérifier les mises à jour', 'Check for updates')}
                </span>
              </button>

              <button
                type="button"
                onClick={handleForceUpdate}
                disabled={isChecking}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F8EDE9] dark:hover:bg-[#311E19] text-[#A65339] dark:text-[#E5987F] font-medium text-xs border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#E8CEC6] transition-colors cursor-pointer"
                title={tr('Vide tous les caches et recharge depuis le serveur', 'Clear all caches and reload from server')}
              >
                <DownloadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Forcer la mise à jour', 'Force update')}</span>
              </button>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] text-sm flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>{tr('Langue de l’interface', 'Interface Language')}</span>
              </div>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                {tr(
                  'Basculez instantanément entre la version française et la version anglaise.',
                  'Switch instantly between the French and English editions.'
                )}
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] p-1 border border-[#E7EBE6] dark:border-[#2B3530] shrink-0">
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  language === 'fr'
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                Français
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-medium text-[#26352F] dark:text-[#EDF1EE] text-sm flex items-center gap-2">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-[#8CAE96]" aria-hidden="true" />
                ) : (
                  <Sun className="w-4 h-4 text-[#B88635]" aria-hidden="true" />
                )}
                {tr('Thème d’affichage', 'Display Theme')}
              </div>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                {theme === 'light'
                  ? tr('Thème clair scientifique actif (par défaut).', 'Light Scientific theme active (default).')
                  : tr('Thème sombre observatoire actif.', 'Dark Observatory theme active.')}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] border border-[#E7EBE6] dark:border-[#2B3530] transition-colors cursor-pointer text-xs font-medium shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D6A552]" aria-hidden="true" />
                  <span>{tr('Passer au thème clair', 'Switch to light theme')}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#365C4A]" aria-hidden="true" />
                  <span>{tr('Passer au thème sombre', 'Switch to dark theme')}</span>
                </>
              )}
            </button>
          </div>

          {/* Install & Legal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col justify-between gap-3">
              <div>
                <span className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-1.5 text-xs">
                  <Smartphone className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  {tr('Installation sur l’appareil', 'Device Installation')}
                </span>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1 leading-relaxed">
                  {isInstalled
                    ? tr('Application déjà installée en mode autonome.', 'Application already installed in standalone mode.')
                    : tr('Ajoutez ClimatOSCOPE sur votre écran mobile ou bureau.', 'Add ClimatOSCOPE to your mobile or desktop screen.')}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenInstallModal}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#365C4A] dark:text-[#8CAE96] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-medium transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isInstalled
                    ? tr('Instructions PWA', 'PWA Instructions')
                    : tr('Installer l’application', 'Install Application')}
                </span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col justify-between gap-3">
              <div>
                <span className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-1.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  {tr('Mentions légales', 'Legal Notices')}
                </span>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1 leading-relaxed">
                  {tr(
                    'Clause de non-responsabilité et provenance open-data.',
                    'Disclaimer and open-data provenance.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLegal();
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-medium transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>{tr('Consulter les mentions', 'View legal notices')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
              {tr('Hébergement Cloudflare Pages', 'Hosted on Cloudflare Pages')}
            </span>
            {onOpenDocs && (
              <button
                type="button"
                onClick={onOpenDocs}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Documentation', 'Documentation')}</span>
              </button>
            )}
          </div>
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
