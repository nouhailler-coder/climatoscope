import React from 'react';
import { WifiOff, Database } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F7F1E6] dark:bg-[#2C2418] border border-[#E5D7BE] dark:border-[#473A26] text-[#8F6420] dark:text-[#DFB468] text-xs shadow-lg animate-fade-in"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <div className="flex flex-col">
        <span className="font-medium">Mode hors-ligne actif</span>
        <span className="text-[11px] opacity-85 flex items-center gap-1">
          <Database className="w-3 h-3" aria-hidden="true" />
          Lecture des séries en cache local
        </span>
      </div>
    </div>
  );
};
