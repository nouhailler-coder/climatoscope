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
} from 'lucide-react';
import { useAutoUpdate } from '../../hooks/useAutoUpdate';
import { useTheme } from '../../context/ThemeContext';
import { APP_RELEASE_DATE, APP_VERSION } from '../../services/update-service';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface SystemSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLegal: () => void;
  onOpenInstallModal: () => void;
}

export const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({
  isOpen,
  onClose,
  onOpenLegal,
  onOpenInstallModal,
}) => {
  const { isChecking, lastCheckDate, message, checkForUpdates, forceUpdate } = useAutoUpdate();
  const { theme, toggleTheme } = useTheme();
  const { isInstalled } = usePWAInstall();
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
    setFeedback('Recherche de mises à jour en cours…');
    const found = await checkForUpdates();
    if (found) {
      setFeedback('Nouvelle mise à jour détectée et téléchargée.');
    } else {
      setFeedback('Votre application est à jour.');
    }
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleForceUpdate = () => {
    setFeedback('Purge des caches et rechargement immédiat…');
    forceUpdate();
  };

  const formattedLastCheck = lastCheckDate
    ? new Date(lastCheckDate).toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'medium',
      })
    : 'Première session en cours';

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
                Paramètres système
              </h2>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                Version, mises à jour automatiques et préférences d’affichage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[#78847D] hover:text-[#26352F] dark:text-[#98A59E] dark:hover:text-[#EDF1EE] hover:bg-[#E7EBE6]/60 dark:hover:bg-[#25302B] transition-colors cursor-pointer"
            aria-label="Fermer les paramètres"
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
                <span>Versions et mises à jour</span>
              </div>
              <span className="font-mono text-xs text-[#365C4A] dark:text-[#8CAE96] font-medium">
                {APP_VERSION}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530]">
                <Calendar className="w-4 h-4 text-[#78847D] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[#78847D] dark:text-[#98A59E] text-[11px]">Date de sortie</div>
                  <div className="text-[#26352F] dark:text-[#EDF1EE] font-medium tabular-nums">
                    {APP_RELEASE_DATE}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530]">
                <Clock className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[#78847D] dark:text-[#98A59E] text-[11px]">Dernière vérification</div>
                  <div className="text-[#365C4A] dark:text-[#8CAE96] font-medium tabular-nums">
                    {formattedLastCheck}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs p-3 rounded-xl bg-[#EAF2F5] dark:bg-[#1A2830] border border-[#CFE0E8] dark:border-[#2A3F4B] text-[#355669] dark:text-[#A9C9DA]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Mises à jour en arrière-plan :</strong> le service PWA vérifie automatiquement les nouvelles versions toutes les 30 minutes ou au retour d’onglet.
              </span>
            </div>

            {(feedback || message) && (
              <div className="text-xs p-3 rounded-xl bg-[#EAF2EE] dark:bg-[#1C2D24] border border-[#CEDCD3] dark:border-[#2E4639] text-[#365C4A] dark:text-[#8CAE96] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{feedback || message}</span>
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
                <span>{isChecking ? 'Vérification…' : 'Vérifier les mises à jour'}</span>
              </button>

              <button
                type="button"
                onClick={handleForceUpdate}
                disabled={isChecking}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F8EDE9] dark:hover:bg-[#311E19] text-[#A65339] dark:text-[#E5987F] font-medium text-xs border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#E8CEC6] transition-colors cursor-pointer"
                title="Vide tous les caches et recharge depuis le serveur"
              >
                <DownloadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Forcer la mise à jour</span>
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
                Thème d’affichage
              </div>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">
                {theme === 'light'
                  ? 'Thème clair scientifique actif (par défaut).'
                  : 'Thème sombre observatoire actif.'}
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
                  <span>Passer au thème clair</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#365C4A]" aria-hidden="true" />
                  <span>Passer au thème sombre</span>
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
                  Installation sur l’appareil
                </span>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1 leading-relaxed">
                  {isInstalled
                    ? 'Application déjà installée en mode autonome.'
                    : 'Ajoutez ClimatOSCOPE sur votre écran mobile ou bureau.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenInstallModal}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#365C4A] dark:text-[#8CAE96] border border-[#E7EBE6] dark:border-[#2B3530] text-xs font-medium transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isInstalled ? 'Instructions PWA' : 'Installer l’application'}</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col justify-between gap-3">
              <div>
                <span className="font-medium text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-1.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                  Mentions légales
                </span>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1 leading-relaxed">
                  Clause de non-responsabilité et provenance open-data.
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
                <span>Consulter les mentions</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F7F8F5] dark:bg-[#181F1C] flex items-center justify-between">
          <span className="text-xs text-[#78847D] dark:text-[#98A59E]">
            Hébergement Cloudflare Pages
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] hover:bg-[#F0F3EF] dark:hover:bg-[#25302B] text-[#26352F] dark:text-[#EDF1EE] font-medium text-xs transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
