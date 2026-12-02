import React from 'react';
import { APP_VERSION, APP_RELEASE_DATE, APP_RELEASE_DATE_EN } from '../../services/update-service';
import { useLanguage } from '../../context/LanguageContext';
import { NavTab } from './Header';

interface FooterProps {
  onNavigate?: (tab: NavTab) => void;
  onOpenLegal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenLegal }) => {
  const { language, tr } = useLanguage();
  const releaseDate = language === 'en' ? APP_RELEASE_DATE_EN : APP_RELEASE_DATE;

  return (
    <footer className="border-t border-[#E7EBE6] dark:border-[#2B3530] bg-[#F0F3EF]/60 dark:bg-[#151B18] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 text-xs text-[#78847D] dark:text-[#98A59E]">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-2 font-medium text-[#26352F] dark:text-[#EDF1EE]">
            <span className="font-serif text-sm font-semibold">ClimatOSCOPE</span>
            <span className="text-[#78847D] dark:text-[#98A59E]">·</span>
            <span className="font-mono text-[11px] text-[#78847D] dark:text-[#98A59E]">
              {APP_VERSION} ({releaseDate})
            </span>
          </div>
          <p className="leading-relaxed">
            {tr(
              'Observatoire scientifique indépendant consacré à l’exploration des mesures climatiques ouvertes. Données issues de NASA GISS, NOAA, Berkeley Earth, LASP, WDC-SILSO, NSIDC et Copernicus ECMWF.',
              'Independent scientific observatory dedicated to exploring open climate measurements. Datasets sourced from NASA GISS, NOAA, Berkeley Earth, LASP, WDC-SILSO, NSIDC, and Copernicus ECMWF.'
            )}
          </p>
          <p className="text-[11px] opacity-85">
            {tr(
              'Aucun tracking, aucun cookie publicitaire · Stockage local IndexedDB pour l’usage hors-ligne.',
              'Zero tracking, zero advertising cookies · Local IndexedDB caching for offline use.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
              >
                {tr('Documentation', 'Documentation')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('encyclopedia')}
                className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
              >
                {tr('Encyclopédie du climat', 'Climate Encyclopedia')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sources')}
                className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
              >
                {tr('Catalogue des sources', 'Source Catalog')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
              >
                {tr('Méthodologie', 'Methodology')}
              </button>
            </>
          )}
          {onOpenLegal && (
            <button
              type="button"
              onClick={onOpenLegal}
              className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors cursor-pointer"
            >
              {tr('Mentions légales', 'Legal Notices')}
            </button>
          )}
          <a
            href="https://climate.nasa.gov/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors"
          >
            NASA Climate
          </a>
          <a
            href="https://gml.noaa.gov/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#365C4A] dark:hover:text-[#8CAE96] transition-colors"
          >
            NOAA GML
          </a>
        </div>
      </div>
    </footer>
  );
};
