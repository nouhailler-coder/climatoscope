import React from 'react';
import { DataQualityReport } from '../../types/dataset';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface DataQualityIndicatorProps {
  report: DataQualityReport | null;
}

export const DataQualityIndicator: React.FC<DataQualityIndicatorProps> = ({ report }) => {
  const { tr } = useLanguage();
  if (!report) return null;

  const isHigh = report.qualityScore === 'high';
  const sanity = report.sanityCheck;

  const tooltipText = sanity
    ? tr(
        `Qualité & Intégrité scientifique : ${report.validPoints}/${report.totalPoints} points. Bornes physiques [${sanity.expectedRange[0]} ; ${sanity.expectedRange[1]}] : ${sanity.isWithinBounds ? '100% conformes' : `${sanity.outlierCount} hors bornes`}. ${sanity.notes}`,
        `Scientific Quality & Integrity: ${report.validPoints}/${report.totalPoints} valid points. Physical bounds [${sanity.expectedRange[0]}, ${sanity.expectedRange[1]}]: ${sanity.isWithinBounds ? '100% compliant' : `${sanity.outlierCount} out of bounds`}.`
      )
    : tr(
        `Qualité des données : ${report.validPoints}/${report.totalPoints} points valides.`,
        `Data quality: ${report.validPoints}/${report.totalPoints} valid points.`
      );

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border tabular-nums ${
        isHigh
          ? 'bg-[#FFFFFF] text-[#365C4A] border-[#E7EBE6] dark:bg-[#1D2522] dark:text-[#8CAE96] dark:border-[#2B3530]'
          : 'bg-[#F7F1E6] text-[#8F6420] border-[#E5D7BE] dark:bg-[#2C2418] dark:text-[#DFB468] dark:border-[#473A26]'
      }`}
      title={tooltipText}
    >
      {isHigh ? (
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isHigh
          ? tr('Intégrité vérifiée', 'Integrity verified')
          : tr('Points partiels', 'Partial points')}{' '}
        · <span className="font-mono">{report.validPoints}</span> pts
      </span>
    </div>
  );
};
