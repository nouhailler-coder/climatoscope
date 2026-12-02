import React from 'react';
import { RefreshCw, AlertTriangle, Inbox } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LoadingState: React.FC<{ label?: string }> = ({ label }) => {
  const { tr } = useLanguage();
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center">
      <RefreshCw className="w-5 h-5 text-[#365C4A] dark:text-[#8CAE96] animate-spin" aria-hidden="true" />
      <p className="text-sm text-[#78847D] dark:text-[#98A59E]">
        {label || tr('Chargement des mesures scientifiques...', 'Loading scientific measurements...')}
      </p>
    </div>
  );
};

export const EmptyState: React.FC<{
  title?: string;
  description?: string;
}> = ({ title, description }) => {
  const { tr } = useLanguage();
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-8 flex flex-col items-center justify-center gap-2 text-center">
      <Inbox className="w-6 h-6 text-[#78847D] dark:text-[#98A59E]" aria-hidden="true" />
      <p className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
        {title || tr('Aucune donnée disponible', 'No data available')}
      </p>
      <p className="text-xs text-[#78847D] dark:text-[#98A59E] max-w-md">
        {description ||
          tr(
            'Aucune observation ne correspond aux critères sélectionnés.',
            'No observations match the selected criteria.'
          )}
      </p>
    </div>
  );
};

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => {
  const { tr } = useLanguage();
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#DFC6BE] dark:border-[#5C3A31] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B65A40] dark:text-[#D97A5E] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
            {tr('Impossible de récupérer la série distante', 'Unable to retrieve remote series')}
          </p>
          <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#25302B] hover:bg-[#E7EBE6] dark:hover:bg-[#2F3D37] text-xs font-medium text-[#26352F] dark:text-[#EDF1EE] transition-colors shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          {tr('Réessayer', 'Retry')}
        </button>
      )}
    </div>
  );
};
