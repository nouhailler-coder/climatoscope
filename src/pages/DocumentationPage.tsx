import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Settings,
  Download,
  ShieldCheck,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { NavTab } from '../components/common/Header';
import { PageHeader, SectionHeader } from '../components/ui';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { PageVisualPlate } from '../components/common/PageVisualPlate';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedDocChapters,
  getLocalizedModuleGuides,
  getLocalizedDocFaq,
} from '../data/documentation';
import { APP_VERSION, APP_RELEASE_DATE, APP_RELEASE_DATE_EN } from '../services/update-service';

interface DocumentationPageProps {
  onNavigate: (tab: NavTab) => void;
  onOpenSettings: () => void;
  onOpenInstall: () => void;
  onOpenLegal: () => void;
}

export const DocumentationPage: React.FC<DocumentationPageProps> = ({
  onNavigate,
  onOpenSettings,
  onOpenInstall,
  onOpenLegal,
}) => {
  const { language, tr } = useLanguage();
  const chapters = useMemo(() => getLocalizedDocChapters(language), [language]);
  const moduleGuides = useMemo(() => getLocalizedModuleGuides(language), [language]);
  const faqItems = useMemo(() => getLocalizedDocFaq(language), [language]);

  const [activeChapterId, setActiveChapterId] = useState<string>(chapters[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqItems[0]?.id ?? null);

  const releaseDate = language === 'en' ? APP_RELEASE_DATE_EN : APP_RELEASE_DATE;

  const triggerAction = (
    actionTab?: NavTab,
    actionModal?: 'settings' | 'install' | 'legal'
  ) => {
    if (actionTab) {
      onNavigate(actionTab);
      return;
    }
    if (actionModal === 'settings') onOpenSettings();
    else if (actionModal === 'install') onOpenInstall();
    else if (actionModal === 'legal') onOpenLegal();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return null;

    const matchingChapters = chapters
      .map((ch) => {
        const chapterMatches =
          ch.title.toLowerCase().includes(normalizedQuery) ||
          ch.summary.toLowerCase().includes(normalizedQuery);
        const matchingSections = ch.sections.filter(
          (s) =>
            s.heading.toLowerCase().includes(normalizedQuery) ||
            s.paragraphs.some((p) => p.toLowerCase().includes(normalizedQuery)) ||
            (s.steps && s.steps.some((st) => st.toLowerCase().includes(normalizedQuery)))
        );
        if (chapterMatches || matchingSections.length > 0) {
          return {
            chapter: ch,
            sections: matchingSections.length > 0 ? matchingSections : ch.sections,
          };
        }
        return null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const matchingModules = moduleGuides.filter(
      (m) =>
        m.title.toLowerCase().includes(normalizedQuery) ||
        m.category.toLowerCase().includes(normalizedQuery) ||
        m.whatItShows.toLowerCase().includes(normalizedQuery) ||
        m.howToInteract.toLowerCase().includes(normalizedQuery) ||
        m.unitsAndSources.toLowerCase().includes(normalizedQuery)
    );

    const matchingFaq = faqItems.filter(
      (f) =>
        f.question.toLowerCase().includes(normalizedQuery) ||
        f.answer.toLowerCase().includes(normalizedQuery)
    );

    return {
      chapters: matchingChapters,
      modules: matchingModules,
      faq: matchingFaq,
      totalCount: matchingChapters.length + matchingModules.length + matchingFaq.length,
    };
  }, [normalizedQuery, chapters, moduleGuides, faqItems]);

  const activeChapterIndex = chapters.findIndex((c) => c.id === activeChapterId);
  const activeChapter = chapters[activeChapterIndex >= 0 ? activeChapterIndex : 0];
  const prevChapter = activeChapterIndex > 0 ? chapters[activeChapterIndex - 1] : null;
  const nextChapter =
    activeChapterIndex < chapters.length - 1 ? chapters[activeChapterIndex + 1] : null;

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="docs"
        category={tr('Outils & Documentation', 'Tools & Documentation')}
        title={tr('Documentation de l’application', 'Application Documentation')}
        description={tr(
          'Manuel complet d’utilisation de ClimatOSCOPE : prise en main de l’interface, fonctionnement détaillé de chaque module, analyses statistiques, mode hors-ligne PWA et dépannage.',
          'Complete user manual for ClimatOSCOPE: interface navigation, per-module usage guides, statistical tools, offline PWA features, and troubleshooting.'
        )}
        helpTitle={tr('À propos de cette documentation', 'About this documentation')}
        helpContent={tr(
          'Utilisez la barre de recherche pour filtrer instantanément les chapitres, modules et questions fréquentes, ou cliquez sur les boutons d’action pour ouvrir directement les écrans et réglages.',
          'Use the search bar to filter chapters, modules, and FAQs instantly, or click the action buttons to jump straight to any screen or system setting.'
        )}
        onNavigateHome={() => onNavigate('dashboard')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
              {APP_VERSION} · {releaseDate}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('encyclopedia')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F3EF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#789681] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Encyclopédie du climat', 'Climate Encyclopedia')}</span>
            </button>
          </div>
        }
      />

      {/* Contextual Help Banner */}
      <ContextualBanner
        screenId="docs"
        title={tr('Manuel d’utilisation ClimatOSCOPE', 'ClimatOSCOPE User Manual')}
        howItWorks={tr(
          'Choisissez un chapitre dans le sommaire de gauche ou tapez un mot-clé (ex. « CSV », « hors ligne », « Pearson », « iOS »). Chaque fiche contient des boutons directs vers les écrans correspondants.',
          'Pick any chapter in the left table of contents or type a keyword (e.g., "CSV", "offline", "Pearson", "iOS"). Each entry includes direct buttons to open the corresponding screen or modal.'
        )}
        summary={tr(
          'Référence complète des fonctionnalités de l’application : navigation, 16 modules scientifiques, exports ouverts, cache IndexedDB, PWA et confidentialité.',
          'Complete reference for application features: navigation, 16 scientific modules, open data exports, IndexedDB cache, PWA installation, and privacy.'
        )}
        sourceOrg={`ClimatOSCOPE ${APP_VERSION} · ${tr('Édition bilingue FR/EN', 'Bilingual EN/FR Edition')}`}
        methodologyNote={tr(
          'Pour les lois physiques du climat (effet de serre, rétroactions, paléoclimats), consultez l’Encyclopédie du climat ; pour l’épistémologie des courbes, consultez « Comprendre les graphiques ».',
          'For climate physics (greenhouse effect, feedbacks, paleoclimate), see the Climate Encyclopedia; for chart epistemology, open "How to Read Charts".'
        )}
      />

      {/* Search & Quick Utility Bar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr(
              'Rechercher dans la documentation (ex. export CSV, hors-ligne, Argo, Z-score)…',
              'Search documentation (e.g., CSV export, offline, Argo, Z-score)…'
            )}
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] focus:outline-none focus:border-[#365C4A]"
            aria-label={tr('Rechercher dans la documentation', 'Search documentation')}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78847D] hover:text-[#26352F] dark:hover:text-[#EDF1EE] cursor-pointer"
              aria-label={tr('Effacer la recherche', 'Clear search')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenInstall}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#8CAE96] hover:bg-[#DCE9E2] dark:hover:bg-[#24392E] text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr('Installer l’app', 'Install App')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] hover:border-[#789681] text-xs font-medium transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[#789681]" aria-hidden="true" />
            <span>{tr('Paramètres', 'Settings')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLegal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#2B3530] text-[#26352F] dark:text-[#EDF1EE] hover:border-[#789681] text-xs font-medium transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#719DB5]" aria-hidden="true" />
            <span>{tr('Mentions légales', 'Legal Notices')}</span>
          </button>
        </div>
      </section>

      {/* Search Results Mode OR Structured Documentation Layout */}
      {searchResults ? (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs text-[#78847D] dark:text-[#98A59E] font-mono tabular-nums">
              {tr(
                `${searchResults.totalCount} résultat(s) pour « ${searchQuery} »`,
                `${searchResults.totalCount} result(s) for "${searchQuery}"`
              )}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
            >
              {tr('Revenir au sommaire complet', 'Return to full table of contents')}
            </button>
          </div>

          {searchResults.totalCount === 0 ? (
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-8 text-center space-y-2">
              <FileText className="w-7 h-7 text-[#78847D] mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
                {tr(
                  'Aucune section ne correspond à cette recherche.',
                  'No documentation entries match your query.'
                )}
              </p>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Essayez un terme plus général comme « CSV », « hors ligne », « Argo », « CERES » ou « mise à jour ».',
                  'Try a broader keyword such as "CSV", "offline", "Argo", "CERES", or "update".'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {searchResults.chapters.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                    {tr('Chapitres correspondants', 'Matching Chapters')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchResults.chapters.map(({ chapter, sections }) => (
                      <div
                        key={chapter.id}
                        className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                            {chapter.number}. {chapter.title}
                          </div>
                          <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                            {sections[0]?.paragraphs[0] || chapter.summary}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChapterId(chapter.id);
                            setSearchQuery('');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline self-start cursor-pointer"
                        >
                          <span>{tr('Lire le chapitre complet', 'Read full chapter')}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.modules.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                    {tr('Fiches modules correspondantes', 'Matching Module Guides')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchResults.modules.map((mod) => (
                      <div
                        key={mod.tabId}
                        className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 flex items-start gap-3"
                      >
                        <PageVisualPlate tabId={mod.tabId} variant="thumbnail" />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="text-xs text-[#78847D] dark:text-[#98A59E]">
                            {mod.category} · {mod.unitsAndSources}
                          </div>
                          <div className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                            {mod.title}
                          </div>
                          <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                            {mod.whatItShows}
                          </p>
                          <button
                            type="button"
                            onClick={() => onNavigate(mod.tabId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline pt-1 cursor-pointer"
                          >
                            <span>{tr('Ouvrir le module', 'Open module')}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.faq.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                    {tr('Questions fréquentes correspondantes', 'Matching FAQs')}
                  </h2>
                  <div className="space-y-3">
                    {searchResults.faq.map((faq) => (
                      <div
                        key={faq.id}
                        className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-2"
                      >
                        <div className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                          {faq.question}
                        </div>
                        <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                          {faq.answer}
                        </p>
                        {faq.actionLabel && (
                          <button
                            type="button"
                            onClick={() => triggerAction(faq.actionTab, faq.actionModal)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                          >
                            <span>{faq.actionLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Two-Column Editorial Documentation Browser */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar TOC */}
            <aside
              aria-label={tr('Sommaire de la documentation', 'Documentation table of contents')}
              className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 space-y-1"
            >
              <div className="px-3 py-2 text-xs font-medium text-[#78847D] dark:text-[#98A59E] border-b border-[#F0F3EF] dark:border-[#26302B] mb-1">
                {tr('Sommaire du manuel', 'Manual Chapters')}
              </div>
              {chapters.map((chapter) => {
                const isActive = chapter.id === activeChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => setActiveChapterId(chapter.id)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#365C4A] dark:text-[#8CAE96] font-semibold'
                        : 'text-[#526059] dark:text-[#B8C4BD] hover:bg-[#F7F8F5] dark:hover:bg-[#161C19]'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono opacity-75 mr-1.5">{chapter.number}.</span>
                      {chapter.title}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                        isActive ? 'opacity-100' : 'opacity-40'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </aside>

            {/* Right Active Chapter Content */}
            <article className="lg:col-span-8 xl:col-span-9 bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-6 sm:p-8 space-y-8">
              <div className="space-y-2 pb-6 border-b border-[#E7EBE6] dark:border-[#2B3530]">
                <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                  {tr(`Chapitre ${activeChapter.number} sur 0${chapters.length}`, `Chapter ${activeChapter.number} of 0${chapters.length}`)}
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#26352F] dark:text-[#EDF1EE] tracking-tight">
                  {activeChapter.number}. {activeChapter.title}
                </h2>
                <p className="text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed max-w-2xl">
                  {activeChapter.summary}
                </p>
              </div>

              <div className="space-y-8">
                {activeChapter.sections.map((section) => (
                  <section key={section.id} className="space-y-3.5">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                      {section.heading}
                    </h3>

                    <div className="space-y-3 text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed max-w-3xl">
                      {section.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>

                    {section.steps && section.steps.length > 0 && (
                      <ul className="space-y-2.5 pt-2 max-w-3xl">
                        {section.steps.map((step, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#28322D] text-xs sm:text-[13px] text-[#26352F] dark:text-[#EDF1EE] leading-relaxed"
                          >
                            <span className="font-mono text-xs text-[#365C4A] dark:text-[#8CAE96] font-semibold mt-0.5 shrink-0 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.actionLabel && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => triggerAction(section.actionTab, section.actionModal)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <span>{section.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </section>
                ))}

                {/* Interactive Complete Directory inside Chapter 02 */}
                {activeChapter.id === 'modules' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {moduleGuides.map((mod) => (
                      <div
                        key={mod.tabId}
                        className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#28322D] flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-3">
                            <PageVisualPlate tabId={mod.tabId} variant="thumbnail" />
                            <div className="min-w-0">
                              <div className="text-[11px] text-[#78847D] dark:text-[#98A59E] truncate">
                                {mod.category}
                              </div>
                              <h4 className="text-sm font-semibold text-[#26352F] dark:text-[#EDF1EE] leading-snug">
                                {mod.title}
                              </h4>
                            </div>
                          </div>
                          <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                            {mod.whatItShows}
                          </p>
                          <p className="text-xs text-[#78847D] dark:text-[#98A59E] leading-relaxed">
                            <strong className="font-medium text-[#26352F] dark:text-[#EDF1EE]">
                              {tr('Utilisation :', 'Usage:')}{' '}
                            </strong>
                            {mod.howToInteract}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#E7EBE6] dark:border-[#26302B] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-[#78847D] dark:text-[#98A59E] truncate">
                            {mod.unitsAndSources}
                          </span>
                          <button
                            type="button"
                            onClick={() => onNavigate(mod.tabId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline shrink-0 cursor-pointer"
                          >
                            <span>{tr('Ouvrir', 'Open')}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chapter Pagination */}
              <footer className="pt-6 border-t border-[#E7EBE6] dark:border-[#2B3530] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {prevChapter ? (
                  <button
                    type="button"
                    onClick={() => setActiveChapterId(prevChapter.id)}
                    className="px-4 py-2.5 rounded-xl bg-[#F7F8F5] dark:bg-[#161C19] border border-[#E7EBE6] dark:border-[#2B3530] hover:border-[#789681] text-left transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-[#78847D] dark:text-[#98A59E]">
                      {tr('Chapitre précédent', 'Previous chapter')}
                    </div>
                    <div className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE]">
                      {prevChapter.number}. {prevChapter.title}
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => setActiveChapterId(nextChapter.id)}
                    className="px-4 py-2.5 rounded-xl bg-[#EAF2EE] dark:bg-[#1D2E25] border border-[#CEDCD3] dark:border-[#2E4639] hover:border-[#789681] text-right transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-[#365C4A] dark:text-[#8CAE96]">
                      {tr('Chapitre suivant', 'Next chapter')}
                    </div>
                    <div className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE]">
                      {nextChapter.number}. {nextChapter.title} →
                    </div>
                  </button>
                )}
              </footer>
            </article>
          </div>

          {/* FAQ Section */}
          <section className="space-y-5 pt-4">
            <SectionHeader
              title={tr('Questions fréquentes & Dépannage', 'Frequently Asked Questions & Troubleshooting')}
              subtitle={tr(
                'Réponses rapides sur l’utilisation hors ligne, la lecture des anomalies, les exports et la maintenance du cache.',
                'Quick answers regarding offline usage, anomaly readings, data exports, and cache maintenance.'
              )}
            />

            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl divide-y divide-[#E7EBE6] dark:divide-[#2B3530] overflow-hidden">
              {faqItems.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F7F8F5] dark:hover:bg-[#222B27] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
                        <HelpCircle
                          className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.question}</span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#78847D] shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 pl-11.5 space-y-3 text-xs sm:text-[13px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                        <p>{item.answer}</p>
                        {item.actionLabel && (
                          <button
                            type="button"
                            onClick={() => triggerAction(item.actionTab, item.actionModal)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
