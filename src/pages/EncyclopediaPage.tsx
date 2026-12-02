import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  FlaskConical,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { NavTab } from '../components/common/Header';
import { ContextualBanner } from '../components/common/ContextualBanner';
import { HelpTooltip } from '../components/common/HelpTooltip';
import { PageHeader } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { getLocalizedNavCategories } from '../data/navigation';
import {
  CLIMATE_TIMESCALES,
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_DOMAINS,
  ENCYCLOPEDIA_GLOSSARY,
  ENCYCLOPEDIA_QUIZ,
  EncyclopediaDomainId,
  RADIATIVE_FLUXES,
} from '../data/encyclopedia';

interface EncyclopediaPageProps {
  onNavigate: (tab: NavTab) => void;
}

type EncyclopediaViewMode = 'articles' | 'diagrams' | 'glossary' | 'quiz';

const STORAGE_KEY_READ = 'climatoscope_encyclopedia_read_v1';

export const EncyclopediaPage: React.FC<EncyclopediaPageProps> = ({ onNavigate }) => {
  const { language, tr } = useLanguage();
  const { theme } = useTheme();

  const [viewMode, setViewMode] = useState<EncyclopediaViewMode>('articles');
  const [selectedDomain, setSelectedDomain] = useState<EncyclopediaDomainId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ENCYCLOPEDIA_ARTICLES[0].id);

  // Interactive Diagrams State
  const [activeFluxId, setActiveFluxId] = useState<string>(RADIATIVE_FLUXES[0].id);
  const [activeTimescaleId, setActiveTimescaleId] = useState<string>(CLIMATE_TIMESCALES[3].id);

  // Glossary Search
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Reading progress persisted locally
  const [readIds, setReadIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY_READ);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_READ, JSON.stringify(readIds));
    } catch {
      // ignore restricted storage
    }
  }, [readIds]);

  const toggleRead = (id: string) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Map NavTab -> readable label for cross-navigation links
  const tabLabelMap = useMemo(() => {
    const map = new Map<NavTab, string>();
    map.set('dashboard', tr('Observatoire général', 'General Observatory'));
    getLocalizedNavCategories(language).forEach((cat) => {
      cat.items.forEach((item) => {
        map.set(item.id, item.label);
      });
    });
    return map;
  }, [language, tr]);

  const domainMap = useMemo(() => {
    const map = new Map<EncyclopediaDomainId, (typeof ENCYCLOPEDIA_DOMAINS)[number]>();
    ENCYCLOPEDIA_DOMAINS.forEach((d) => map.set(d.id, d));
    return map;
  }, []);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ENCYCLOPEDIA_ARTICLES.filter((art) => {
      if (selectedDomain !== 'all' && art.domainId !== selectedDomain) return false;
      if (!q) return true;
      const textPool = [
        art.title,
        art.titleEn,
        art.subtitle,
        art.subtitleEn,
        art.summary,
        art.summaryEn,
        art.formula?.expression || '',
        ...art.sections.flatMap((s) => [s.heading, s.headingEn, s.body, s.bodyEn]),
        art.misconception.myth,
        art.misconception.mythEn,
        art.misconception.reality,
        art.misconception.realityEn,
      ]
        .join(' ')
        .toLowerCase();
      return textPool.includes(q);
    });
  }, [selectedDomain, searchQuery]);

  const activeArticle = useMemo(() => {
    return (
      filteredArticles.find((a) => a.id === selectedArticleId) ||
      filteredArticles[0] ||
      ENCYCLOPEDIA_ARTICLES.find((a) => a.id === selectedArticleId) ||
      ENCYCLOPEDIA_ARTICLES[0]
    );
  }, [filteredArticles, selectedArticleId]);

  const activeArticleIndex = filteredArticles.findIndex((a) => a.id === activeArticle.id);

  const openArticle = (articleId: string) => {
    setSelectedDomain('all');
    setSearchQuery('');
    setSelectedArticleId(articleId);
    setViewMode('articles');
  };

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return ENCYCLOPEDIA_GLOSSARY;
    return ENCYCLOPEDIA_GLOSSARY.filter((entry) =>
      [
        entry.term,
        entry.termEn,
        entry.symbol || '',
        entry.definition,
        entry.definitionEn,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [glossaryQuery]);

  const activeFlux =
    RADIATIVE_FLUXES.find((f) => f.id === activeFluxId) || RADIATIVE_FLUXES[0];
  const activeTimescale =
    CLIMATE_TIMESCALES.find((t) => t.id === activeTimescaleId) || CLIMATE_TIMESCALES[0];

  const quizAnsweredCount = Object.keys(quizAnswers).length;
  const quizCorrectCount = ENCYCLOPEDIA_QUIZ.reduce((acc, q) => {
    return quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const activeDomainObj = domainMap.get(activeArticle.domainId);

  return (
    <div className="space-y-8">
      <PageHeader
        visualId="encyclopedia"
        category={tr('Outils & Documentation', 'Tools & Documentation')}
        title={tr('Encyclopédie du climat', 'Climate Science Encyclopedia')}
        description={tr(
          'Ouvrage scientifique de référence couvrant le bilan radiatif, la chimie atmosphérique, les océans, les rétroactions, les paléoclimats et les méthodes de mesure.',
          'Comprehensive scientific reference covering Earth’s radiative balance, atmospheric chemistry, oceans, climate feedbacks, paleoclimate archives, and measurement methods.'
        )}
        helpTitle={tr('À propos de l’encyclopédie', 'About the Encyclopedia')}
        helpContent={tr(
          'Chaque fiche associe lois physiques, ordres de grandeur, critique des idées reçues et passerelles directes vers les séries instrumentales réelles de ClimatOSCOPE.',
          'Each entry pairs fundamental physics, quantitative benchmarks, misconception checks, and direct links to live ClimatOSCOPE instrumental datasets.'
        )}
        onNavigateHome={() => onNavigate('dashboard')}
        actions={
          <div className="flex items-center gap-3 text-xs text-[#78847D] dark:text-[#98A59E] font-mono tabular-nums">
            <span>
              {tr(
                `${ENCYCLOPEDIA_ARTICLES.length} dossiers · ${ENCYCLOPEDIA_GLOSSARY.length} termes`,
                `${ENCYCLOPEDIA_ARTICLES.length} chapters · ${ENCYCLOPEDIA_GLOSSARY.length} terms`
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#365C4A] dark:text-[#8CAE96] font-medium">
              {tr(
                `${readIds.length}/${ENCYCLOPEDIA_ARTICLES.length} lus`,
                `${readIds.length}/${ENCYCLOPEDIA_ARTICLES.length} read`
              )}
            </span>
          </div>
        }
      />

      {/* Mode Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F0F3EF] dark:bg-[#1A211E] border border-[#E7EBE6] dark:border-[#2B3530]">
          {(
            [
              {
                id: 'articles' as EncyclopediaViewMode,
                label: tr('Dossiers thématiques', 'Thematic Chapters'),
                icon: BookOpen,
              },
              {
                id: 'diagrams' as EncyclopediaViewMode,
                label: tr('Schémas interactifs', 'Interactive Diagrams'),
                icon: Layers,
              },
              {
                id: 'glossary' as EncyclopediaViewMode,
                label: tr('Glossaire A–Z', 'Glossary A–Z'),
                icon: FileText,
              },
              {
                id: 'quiz' as EncyclopediaViewMode,
                label: tr('Auto-évaluation', 'Self-Check Quiz'),
                icon: FlaskConical,
              },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#25302B] text-[#365C4A] dark:text-[#8CAE96] shadow-xs'
                    : 'text-[#526059] dark:text-[#98A59E] hover:text-[#26352F] dark:hover:text-[#EDF1EE]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#78847D] dark:text-[#98A59E]">
          <span>
            {tr(
              'Explorez par dossier, schéma énergétique, définition ou quiz.',
              'Browse by chapter, radiative diagram, glossary term, or quiz.'
            )}
          </span>
          <HelpTooltip
            title={tr('Modes de l’encyclopédie', 'Encyclopedia sections')}
            content={tr(
              'Basculez entre les 21 dossiers complets classés en 7 domaines, les schémas interactifs (bilan radiatif et échelles temporelles), le glossaire des symboles et le quiz d’auto-évaluation.',
              'Switch between 21 in-depth articles across 7 domains, interactive diagrams (energy balance & timescales), the symbol glossary, and the self-check quiz.'
            )}
          />
        </div>
      </div>

      {/* MODE 1: ARTICLES & DOSSIERS */}
      {viewMode === 'articles' && (
        <div className="space-y-6">
          {/* Domain Filters & Full-Text Search */}
          <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#78847D] dark:text-[#98A59E] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr(
                    'Rechercher un concept, une loi physique, un gaz (ex. Stefan-Boltzmann, albédo, ENSO)...',
                    'Search a concept, physical law, or gas (e.g., Stefan-Boltzmann, albedo, ENSO)...'
                  )}
                  aria-label={tr('Rechercher dans l’encyclopédie', 'Search encyclopedia')}
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] dark:placeholder-[#98A59E] focus:outline-none focus:border-[#365C4A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78847D] hover:text-[#26352F] dark:hover:text-[#EDF1EE] cursor-pointer"
                    aria-label={tr('Effacer la recherche', 'Clear search')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-[#78847D] dark:text-[#98A59E]">
                <span className="font-mono tabular-nums">
                  {tr(
                    `${filteredArticles.length} dossier(s) affiché(s)`,
                    `${filteredArticles.length} chapter(s) shown`
                  )}
                </span>
                <HelpTooltip
                  title={tr('Filtrage par domaine', 'Domain filtering')}
                  content={tr(
                    'Filtrez par grand pilier scientifique ou tapez un mot-clé pour fouiller les titres, équations et idées reçues.',
                    'Filter by scientific pillar or type any keyword to search titles, equations, and misconception checks.'
                  )}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDomain('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedDomain === 'all'
                    ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                    : 'bg-[#F7F8F5] dark:bg-[#171E1B] text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] border border-[#E7EBE6] dark:border-[#28322D]'
                }`}
              >
                {tr('Tous les domaines (21)', 'All Domains (21)')}
              </button>
              {ENCYCLOPEDIA_DOMAINS.map((domain) => {
                const active = selectedDomain === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => setSelectedDomain(domain.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                        : 'bg-[#F7F8F5] dark:bg-[#171E1B] text-[#526059] dark:text-[#B8C4BD] hover:text-[#26352F] dark:hover:text-[#EDF1EE] border border-[#E7EBE6] dark:border-[#28322D]'
                    }`}
                  >
                    {domain.order}. {language === 'en' ? domain.titleEn : domain.title}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#26352F] dark:text-[#EDF1EE]">
                {tr(
                  `Aucun dossier ne correspond à « ${searchQuery} ».`,
                  `No chapter matches "${searchQuery}".`
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDomain('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#24312B] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] cursor-pointer"
              >
                {tr('Réinitialiser les filtres', 'Reset filters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Navigation Index */}
              <aside
                aria-label={tr('Index des dossiers encyclopédiques', 'Encyclopedia chapter index')}
                className="lg:col-span-4 bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-3 space-y-1 max-h-[680px] overflow-y-auto custom-scrollbar"
              >
                {filteredArticles.map((art) => {
                  const isActive = art.id === activeArticle.id;
                  const isRead = readIds.includes(art.id);
                  const dom = domainMap.get(art.domainId);
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setSelectedArticleId(art.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors cursor-pointer space-y-1 ${
                        isActive
                          ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] text-[#26352F] dark:text-[#EDF1EE]'
                          : 'hover:bg-[#F7F8F5] dark:hover:bg-[#232D29] text-[#26352F] dark:text-[#EDF1EE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#78847D] dark:text-[#98A59E]">
                        <span className="font-mono tabular-nums">
                          {art.order} · {dom ? (language === 'en' ? dom.titleEn : dom.title) : ''}
                        </span>
                        {isRead && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#365C4A] dark:text-[#8CAE96] shrink-0"
                            aria-label={tr('Dossier lu', 'Chapter read')}
                          />
                        )}
                      </div>
                      <div
                        className={`text-xs sm:text-[13px] font-medium leading-snug ${
                          isActive ? 'text-[#365C4A] dark:text-[#8CAE96]' : ''
                        }`}
                      >
                        {language === 'en' ? art.titleEn : art.title}
                      </div>
                    </button>
                  );
                })}
              </aside>

              {/* Right Editorial Reading Pane */}
              <article className="lg:col-span-8 bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-6 sm:p-8 space-y-7">
                {/* Unboxed quiet metadata header (Zero-Pill Discipline) */}
                <div className="space-y-3 pb-6 border-b border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#78847D] dark:text-[#98A59E]">
                      <span className="font-mono tabular-nums font-medium text-[#365C4A] dark:text-[#8CAE96]">
                        {activeArticle.order}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeDomainObj
                          ? language === 'en'
                            ? activeDomainObj.titleEn
                            : activeDomainObj.title
                          : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {tr(
                          `${activeArticle.readingMinutes} min de lecture`,
                          `${activeArticle.readingMinutes} min read`
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleRead(activeArticle.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                        readIds.includes(activeArticle.id)
                          ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] border-[#CEDCD3] dark:border-[#2E4639] text-[#365C4A] dark:text-[#8CAE96]'
                          : 'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#526059] dark:text-[#B8C4BD] hover:border-[#789681]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {readIds.includes(activeArticle.id)
                          ? tr('Dossier lu', 'Marked as read')
                          : tr('Marquer comme lu', 'Mark as read')}
                      </span>
                    </button>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#26352F] dark:text-[#EDF1EE] leading-tight [text-wrap:balance]">
                    {language === 'en' ? activeArticle.titleEn : activeArticle.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                    {language === 'en' ? activeArticle.subtitleEn : activeArticle.subtitle}
                  </p>
                </div>

                {/* Essential Summary Lead */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1.5">
                  <div className="text-xs font-medium text-[#365C4A] dark:text-[#8CAE96]">
                    {tr('À retenir en une synthèse', 'Core scientific synthesis')}
                  </div>
                  <p className="text-sm text-[#26352F] dark:text-[#EDF1EE] leading-relaxed max-w-[70ch]">
                    {language === 'en' ? activeArticle.summaryEn : activeArticle.summary}
                  </p>
                </div>

                {/* Key Quantitative Figures */}
                {activeArticle.keyFigures.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activeArticle.keyFigures.map((fig) => (
                      <div
                        key={fig.label}
                        className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-1"
                      >
                        <div className="font-mono text-lg font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums">
                          {fig.value}
                        </div>
                        <div className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-snug">
                          {language === 'en' ? fig.labelEn : fig.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Deep Editorial Sections */}
                <div className="space-y-6 max-w-[70ch]">
                  {activeArticle.sections.map((sec) => (
                    <section key={sec.heading} className="space-y-2">
                      <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                        {language === 'en' ? sec.headingEn : sec.heading}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-[#526059] dark:text-[#B8C4BD] leading-[1.7]">
                        {language === 'en' ? sec.bodyEn : sec.body}
                      </p>
                    </section>
                  ))}
                </div>

                {/* Physical Equation / Formula Block */}
                {activeArticle.formula && (
                  <div className="p-5 rounded-xl bg-[#EAF2F5]/60 dark:bg-[#19262E] border border-[#CFE0E8] dark:border-[#2A3F4B] space-y-2">
                    <div className="text-xs font-medium text-[#3F6F89] dark:text-[#8DC0DA]">
                      {language === 'en'
                        ? activeArticle.formula.labelEn
                        : activeArticle.formula.label}
                    </div>
                    <div className="font-mono text-sm sm:text-base font-semibold text-[#26352F] dark:text-[#EDF1EE] tabular-nums overflow-x-auto">
                      {activeArticle.formula.expression}
                    </div>
                    <p className="text-xs text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                      {language === 'en'
                        ? activeArticle.formula.explanationEn
                        : activeArticle.formula.explanation}
                    </p>
                  </div>
                )}

                {/* Common Misconception vs Physical Reality */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E7EBE6] dark:border-[#2B3530]">
                  <div className="p-4 rounded-xl bg-[#F8EDE9]/60 dark:bg-[#2A1D19] border border-[#E8CEC6] dark:border-[#4A312A] space-y-1.5">
                    <div className="text-xs font-semibold text-[#A65339] dark:text-[#E5987F]">
                      {tr('Idée reçue fréquente', 'Common misconception')}
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#26352F] dark:text-[#EDF1EE] leading-relaxed italic">
                      {language === 'en'
                        ? activeArticle.misconception.mythEn
                        : activeArticle.misconception.myth}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#EAF2EE]/70 dark:bg-[#18271F] border border-[#CEDCD3] dark:border-[#2B4336] space-y-1.5">
                    <div className="text-xs font-semibold text-[#365C4A] dark:text-[#8CAE96]">
                      {tr('Ce que montrent les mesures physiques', 'What physical measurements show')}
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#26352F] dark:text-[#EDF1EE] leading-relaxed">
                      {language === 'en'
                        ? activeArticle.misconception.realityEn
                        : activeArticle.misconception.reality}
                    </p>
                  </div>
                </div>

                {/* Live Dataset Cross-Links & Related Chapters */}
                <div className="pt-4 border-t border-[#E7EBE6] dark:border-[#2B3530] space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                      {tr(
                        'Observer les données réelles associées dans ClimatOSCOPE :',
                        'Inspect the live observations in ClimatOSCOPE:'
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeArticle.relatedTabs.map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => onNavigate(tab)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#365C4A] hover:bg-[#2B4B3C] dark:bg-[#6FA186] dark:hover:bg-[#82B499] text-white dark:text-[#111614] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <span>{tabLabelMap.get(tab) || tab}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeArticle.relatedArticles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                        {tr('Pour approfondir dans l’encyclopédie :', 'Related encyclopedia chapters:')}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeArticle.relatedArticles.map((relId) => {
                          const rel = ENCYCLOPEDIA_ARTICLES.find((a) => a.id === relId);
                          if (!rel) return null;
                          return (
                            <button
                              key={rel.id}
                              type="button"
                              onClick={() => openArticle(rel.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] hover:border-[#789681] text-xs text-[#26352F] dark:text-[#EDF1EE] transition-colors cursor-pointer"
                            >
                              <span className="font-mono text-[#365C4A] dark:text-[#8CAE96]">
                                {rel.order}
                              </span>
                              <span>{language === 'en' ? rel.titleEn : rel.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Prev / Next Navigation */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#F0F3EF] dark:border-[#26302B]">
                    <button
                      type="button"
                      disabled={activeArticleIndex <= 0}
                      onClick={() => {
                        if (activeArticleIndex > 0) {
                          setSelectedArticleId(filteredArticles[activeArticleIndex - 1].id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#526059] dark:text-[#B8C4BD] hover:bg-[#F7F8F5] dark:hover:bg-[#171E1B] disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr('Dossier précédent', 'Previous chapter')}</span>
                    </button>

                    <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
                      {activeArticleIndex + 1} / {filteredArticles.length}
                    </span>

                    <button
                      type="button"
                      disabled={activeArticleIndex >= filteredArticles.length - 1}
                      onClick={() => {
                        if (activeArticleIndex < filteredArticles.length - 1) {
                          setSelectedArticleId(filteredArticles[activeArticleIndex + 1].id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#526059] dark:text-[#B8C4BD] hover:bg-[#F7F8F5] dark:hover:bg-[#171E1B] disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
                    >
                      <span>{tr('Dossier suivant', 'Next chapter')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: INTERACTIVE DIAGRAMS */}
      {viewMode === 'diagrams' && (
        <div className="space-y-8">
          {/* Interactive Earth Energy Balance Explorer */}
          <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7EBE6] dark:border-[#2B3530]">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                  <span>
                    {tr(
                      'Explorateur interactif du bilan radiatif terrestre',
                      'Interactive Earth Radiative Energy Balance'
                    )}
                  </span>
                  <HelpTooltip
                    title={tr('Bilan énergétique global', 'Global energy budget')}
                    content={tr(
                      'Cliquez sur n’importe quel flux lumineux ou thermique ci-dessous pour inspecter sa valeur physique moyenne en W/m² et son rôle dans l’équilibre thermique.',
                      'Click any solar or infrared flux below to inspect its global mean physical value in W/m² and its role in planetary energy balance.'
                    )}
                  />
                </h2>
                <p className="text-xs text-[#78847D] dark:text-[#98A59E] mt-1">
                  {tr(
                    'Valeurs moyennes annuelles globales mesurées au sommet de l’atmosphère (CERES) et en surface (en W/m²).',
                    'Global annual mean values measured at top-of-atmosphere (CERES) and surface (in W/m²).'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ceres')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0F3EF] dark:bg-[#24312B] hover:bg-[#E7EBE6] dark:hover:bg-[#2F3D37] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] transition-colors cursor-pointer shrink-0"
              >
                <span>{tr('Voir les mesures CERES', 'Open live CERES module')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Interactive Scientific Schematic SVG */}
              <div className="lg:col-span-7 bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] rounded-xl p-4">
                <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label={tr('Schéma du bilan radiatif terrestre', 'Earth energy budget schematic')}>
                  {/* Space zone */}
                  <text x="20" y="24" fontSize="11" fill={theme === 'dark' ? '#98A59E' : '#78847D'} fontFamily="var(--font-mono)">
                    {tr('ESPACE · SOMMET DE L’ATMOSPHÈRE (TOA)', 'SPACE · TOP OF ATMOSPHERE (TOA)')}
                  </text>
                  <line x1="16" y1="42" x2="624" y2="42" stroke={theme === 'dark' ? '#2E3B35' : '#D9E0D7'} strokeDasharray="4 4" strokeWidth="1.2" />

                  {/* Atmosphere band */}
                  <rect
                    x="16"
                    y="120"
                    width="608"
                    height="92"
                    rx="12"
                    fill={theme === 'dark' ? '#1A262D' : '#EAF2F5'}
                    fillOpacity="0.65"
                    stroke={theme === 'dark' ? '#2A3F4B' : '#CFE0E8'}
                  />
                  <text x="28" y="140" fontSize="11" fill={theme === 'dark' ? '#8DC0DA' : '#3F6F89'} fontFamily="var(--font-sans)" fontWeight="600">
                    {tr('ATMOSPHÈRE (H₂O, CO₂, CH₄, nuages, aérosols)', 'ATMOSPHERE (H₂O, CO₂, CH₄, clouds, aerosols)')}
                  </text>

                  {/* Surface band */}
                  <rect
                    x="16"
                    y="236"
                    width="608"
                    height="58"
                    rx="12"
                    fill={theme === 'dark' ? '#1C2A23' : '#EAF2EE'}
                    stroke={theme === 'dark' ? '#2E4639' : '#CEDCD3'}
                  />
                  <text x="28" y="269" fontSize="12" fill={theme === 'dark' ? '#8CAE96' : '#365C4A'} fontFamily="var(--font-sans)" fontWeight="600">
                    {tr('SURFACE TERRESTRE & OCÉANS (+15 °C · Stockage 91 % dans les océans)', 'EARTH SURFACE & OCEANS (+15 °C · 91% stored in oceans)')}
                  </text>

                  {/* Node 1: Solar Incoming */}
                  <g
                    onClick={() => setActiveFluxId('solar-in')}
                    className="cursor-pointer"
                  >
                    <line x1="100" y1="48" x2="100" y2="232" stroke="#B88635" strokeWidth={activeFluxId === 'solar-in' ? 4 : 2.5} />
                    <polygon points="94,224 106,224 100,235" fill="#B88635" />
                    <rect
                      x="38"
                      y="58"
                      width="124"
                      height="44"
                      rx="8"
                      fill={activeFluxId === 'solar-in' ? '#F8F1E3' : theme === 'dark' ? '#1D2522' : '#FFFFFF'}
                      stroke="#B88635"
                      strokeWidth={activeFluxId === 'solar-in' ? 2 : 1}
                    />
                    <text x="100" y="77" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B88635" fontFamily="var(--font-mono)">
                      340 W/m² ↓
                    </text>
                    <text x="100" y="93" textAnchor="middle" fontSize="10" fill={theme === 'dark' ? '#EDF1EE' : '#26352F'}>
                      {tr('Solaire incident', 'Solar incoming')}
                    </text>
                  </g>

                  {/* Node 2: Reflected Albedo */}
                  <g
                    onClick={() => setActiveFluxId('solar-reflected')}
                    className="cursor-pointer"
                  >
                    <line x1="238" y1="150" x2="238" y2="48" stroke="#5688A3" strokeWidth={activeFluxId === 'solar-reflected' ? 4 : 2.5} />
                    <polygon points="232,56 244,56 238,44" fill="#5688A3" />
                    <rect
                      x="176"
                      y="58"
                      width="124"
                      height="44"
                      rx="8"
                      fill={activeFluxId === 'solar-reflected' ? '#EAF2F5' : theme === 'dark' ? '#1D2522' : '#FFFFFF'}
                      stroke="#5688A3"
                      strokeWidth={activeFluxId === 'solar-reflected' ? 2 : 1}
                    />
                    <text x="238" y="77" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5688A3" fontFamily="var(--font-mono)">
                      100 W/m² ↑
                    </text>
                    <text x="238" y="93" textAnchor="middle" fontSize="10" fill={theme === 'dark' ? '#EDF1EE' : '#26352F'}>
                      {tr('Albédo réfléchi', 'Reflected albedo')}
                    </text>
                  </g>

                  {/* Node 3: Surface Absorbed */}
                  <g
                    onClick={() => setActiveFluxId('surface-absorbed')}
                    className="cursor-pointer"
                  >
                    <rect
                      x="40"
                      y="160"
                      width="148"
                      height="42"
                      rx="8"
                      fill={activeFluxId === 'surface-absorbed' ? '#F8F1E3' : theme === 'dark' ? '#1D2522' : '#FFFFFF'}
                      stroke="#B88635"
                      strokeWidth={activeFluxId === 'surface-absorbed' ? 2 : 1}
                    />
                    <text x="114" y="178" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B88635" fontFamily="var(--font-mono)">
                      240 W/m²
                    </text>
                    <text x="114" y="193" textAnchor="middle" fontSize="10" fill={theme === 'dark' ? '#EDF1EE' : '#26352F'}>
                      {tr('Solaire net absorbé', 'Net absorbed solar')}
                    </text>
                  </g>

                  {/* Node 4: Surface IR & Back-radiation */}
                  <g
                    onClick={() => setActiveFluxId('surface-ir')}
                    className="cursor-pointer"
                  >
                    <line x1="365" y1="234" x2="365" y2="156" stroke="#C26B4F" strokeWidth={activeFluxId === 'surface-ir' ? 4 : 2.5} />
                    <polygon points="359,164 371,164 365,152" fill="#C26B4F" />
                    <line x1="405" y1="156" x2="405" y2="234" stroke="#C26B4F" strokeDasharray="4 3" strokeWidth={activeFluxId === 'surface-ir' ? 3.5 : 2} />
                    <polygon points="399,226 411,226 405,236" fill="#C26B4F" />
                    <rect
                      x="306"
                      y="158"
                      width="160"
                      height="44"
                      rx="8"
                      fill={activeFluxId === 'surface-ir' ? '#F8EDE9' : theme === 'dark' ? '#1D2522' : '#FFFFFF'}
                      stroke="#C26B4F"
                      strokeWidth={activeFluxId === 'surface-ir' ? 2 : 1}
                    />
                    <text x="386" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C26B4F" fontFamily="var(--font-mono)">
                      398 ↑ / 342 ↓
                    </text>
                    <text x="386" y="192" textAnchor="middle" fontSize="10" fill={theme === 'dark' ? '#EDF1EE' : '#26352F'}>
                      {tr('Effet de serre IR', 'Infrared greenhouse')}
                    </text>
                  </g>

                  {/* Node 5: Outgoing OLR & EEI Imbalance */}
                  <g
                    onClick={() => setActiveFluxId('toa-eei')}
                    className="cursor-pointer"
                  >
                    <line x1="544" y1="145" x2="544" y2="48" stroke="#365C4A" strokeWidth={activeFluxId === 'toa-eei' ? 4 : 2.5} />
                    <polygon points="538,56 550,56 544,44" fill="#365C4A" />
                    <rect
                      x="472"
                      y="58"
                      width="144"
                      height="44"
                      rx="8"
                      fill={activeFluxId === 'toa-eei' ? '#EAF2EE' : theme === 'dark' ? '#1D2522' : '#FFFFFF'}
                      stroke="#365C4A"
                      strokeWidth={activeFluxId === 'toa-eei' ? 2 : 1}
                    />
                    <text x="544" y="77" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#365C4A" fontFamily="var(--font-mono)">
                      +1,0 W/m² net
                    </text>
                    <text x="544" y="93" textAnchor="middle" fontSize="10" fill={theme === 'dark' ? '#EDF1EE' : '#26352F'}>
                      {tr('Déséquilibre EEI', 'Energy imbalance')}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Flux Detail Inspector */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {RADIATIVE_FLUXES.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveFluxId(node.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeFluxId === node.id
                          ? 'bg-[#365C4A] dark:bg-[#6FA186] text-white dark:text-[#111614]'
                          : 'bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] text-[#526059] dark:text-[#B8C4BD]'
                      }`}
                    >
                      {node.valueWm2}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] space-y-3">
                  <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E]">
                    {language === 'en' ? activeFlux.directionEn : activeFlux.direction}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                    {language === 'en' ? activeFlux.labelEn : activeFlux.label}
                  </h3>
                  <div className="font-mono text-2xl font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums">
                    {activeFlux.valueWm2}
                  </div>
                  <p className="text-xs sm:text-sm text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                    {language === 'en' ? activeFlux.descriptionEn : activeFlux.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => openArticle('radiative-balance-stefan')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer pt-1"
                  >
                    <span>{tr('Lire le dossier physique complet', 'Read the full physics chapter')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Climate Timescales Explorer */}
          <section className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                <span>
                  {tr(
                    'Échelles temporelles du système climatique',
                    'Timescales of the Climate System'
                  )}
                </span>
                <HelpTooltip
                  title={tr('Séparer les fréquences', 'Separating timescales')}
                  content={tr(
                    'Chaque phénomène (orage, El Niño, cycle solaire, réchauffement séculaire, âge glaciaire) possède sa propre échelle de temps et ses propres instruments.',
                    'Each phenomenon (storms, El Niño, solar cycle, secular warming, ice ages) operates on its own characteristic timescale and measurement network.'
                  )}
                />
              </h2>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Sélectionnez un horizon temporel pour comparer phénomènes observés, moteurs physiques et capteurs associés.',
                  'Select a time horizon to compare observed phenomena, physical drivers, and observing systems.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {CLIMATE_TIMESCALES.map((item) => {
                const active = item.id === activeTimescale.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTimescaleId(item.id)}
                    className={`p-3 rounded-xl text-left border transition-colors cursor-pointer space-y-1 ${
                      active
                        ? 'bg-[#EAF2EE] dark:bg-[#1D2E25] border-[#365C4A] dark:border-[#6FA186]'
                        : 'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] hover:border-[#789681]'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums">
                      {language === 'en' ? item.spanEn : item.span}
                    </div>
                    <div className="text-xs font-medium text-[#26352F] dark:text-[#EDF1EE] leading-snug">
                      {language === 'en' ? item.titleEn : item.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D]">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                  {tr('Phénomènes typiques', 'Typical phenomena')}
                </div>
                <p className="text-xs sm:text-sm text-[#26352F] dark:text-[#EDF1EE] leading-relaxed">
                  {language === 'en' ? activeTimescale.phenomenonEn : activeTimescale.phenomenon}
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                  {tr('Moteur physique dominant', 'Dominant physical driver')}
                </div>
                <p className="text-xs sm:text-sm text-[#26352F] dark:text-[#EDF1EE] leading-relaxed">
                  {language === 'en' ? activeTimescale.driversEn : activeTimescale.drivers}
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#78847D] dark:text-[#98A59E]">
                  {tr('Instruments & archives', 'Instruments & archives')}
                </div>
                <p className="text-xs sm:text-sm font-mono text-[#365C4A] dark:text-[#8CAE96] leading-relaxed">
                  {language === 'en' ? activeTimescale.toolsEn : activeTimescale.tools}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* MODE 3: SCIENTIFIC GLOSSARY */}
      {viewMode === 'glossary' && (
        <section className="space-y-5">
          <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#78847D] dark:text-[#98A59E] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={tr(
                  'Filtrer le glossaire (ex. Albédo, ECS, AMOC, ppm, ENSO)...',
                  'Filter glossary (e.g., Albedo, ECS, AMOC, ppm, ENSO)...'
                )}
                aria-label={tr('Filtrer le glossaire climatique', 'Filter climate glossary')}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F7F8F5] dark:bg-[#171E1B] border border-[#E7EBE6] dark:border-[#28322D] text-[#26352F] dark:text-[#EDF1EE] placeholder-[#78847D] dark:placeholder-[#98A59E] focus:outline-none focus:border-[#365C4A]"
              />
            </div>
            <div className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
              {tr(
                `${filteredGlossary.length} définition(s)`,
                `${filteredGlossary.length} term(s)`
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGlossary.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base font-semibold text-[#26352F] dark:text-[#EDF1EE]">
                      {language === 'en' ? entry.termEn : entry.term}
                    </h3>
                    {(entry.symbol || entry.unit) && (
                      <span className="text-xs font-mono text-[#78847D] dark:text-[#98A59E] tabular-nums">
                        {[entry.symbol, entry.unit].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#526059] dark:text-[#B8C4BD] leading-relaxed">
                    {language === 'en' ? entry.definitionEn : entry.definition}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F0F3EF] dark:border-[#26302B]">
                  <button
                    type="button"
                    onClick={() => openArticle(entry.articleId)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] hover:underline cursor-pointer"
                  >
                    <span>{tr('Lire le dossier associé', 'Read related chapter')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODE 4: SELF-CHECK QUIZ */}
      {viewMode === 'quiz' && (
        <section className="space-y-5">
          <div className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-semibold text-[#26352F] dark:text-[#EDF1EE] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#365C4A] dark:text-[#8CAE96]" aria-hidden="true" />
                <span>
                  {tr(
                    'Auto-évaluation de physique climatique',
                    'Climate Physics Self-Check'
                  )}
                </span>
              </h2>
              <p className="text-xs text-[#78847D] dark:text-[#98A59E]">
                {tr(
                  'Testez votre maîtrise des mécanismes radiatifs, océaniques et méthodologiques sans notation punitive.',
                  'Test your understanding of radiative, oceanic, and methodological principles with instant physical explanations.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-xs font-mono tabular-nums text-[#26352F] dark:text-[#EDF1EE]">
                {tr('Score :', 'Score:')}{' '}
                <strong className="text-[#365C4A] dark:text-[#8CAE96]">
                  {quizCorrectCount} / {ENCYCLOPEDIA_QUIZ.length}
                </strong>{' '}
                <span className="text-[#78847D] dark:text-[#98A59E]">
                  ({quizAnsweredCount} {tr('répondues', 'answered')})
                </span>
              </div>
              {quizAnsweredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F3EF] dark:bg-[#24312B] text-xs font-medium text-[#365C4A] dark:text-[#8CAE96] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Recommencer', 'Reset')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {ENCYCLOPEDIA_QUIZ.map((q, qIdx) => {
              const chosen = quizAnswers[q.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;
              const options = language === 'en' ? q.optionsEn : q.options;

              return (
                <div
                  key={q.id}
                  className="bg-[#FFFFFF] dark:bg-[#1D2522] border border-[#E7EBE6] dark:border-[#2B3530] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#365C4A] dark:text-[#8CAE96] tabular-nums">
                      Q{qIdx + 1}
                    </span>
                    <h3 className="text-sm sm:text-base font-medium text-[#26352F] dark:text-[#EDF1EE] leading-snug">
                      {language === 'en' ? q.questionEn : q.question}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const rightChoice = idx === q.correctIndex;
                      let stateStyle =
                        'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#26352F] dark:text-[#EDF1EE] hover:border-[#789681]';
                      if (isAnswered) {
                        if (rightChoice) {
                          stateStyle =
                            'bg-[#EAF2EE] dark:bg-[#1D2E25] border-[#365C4A] dark:border-[#6FA186] text-[#26352F] dark:text-[#EDF1EE] font-medium';
                        } else if (selected) {
                          stateStyle =
                            'bg-[#F8EDE9] dark:bg-[#311E19] border-[#A65339] dark:border-[#E5987F] text-[#A65339] dark:text-[#E5987F]';
                        } else {
                          stateStyle =
                            'bg-[#F7F8F5] dark:bg-[#171E1B] border-[#E7EBE6] dark:border-[#28322D] text-[#78847D] dark:text-[#98A59E] opacity-70';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [q.id]: idx,
                            }))
                          }
                          className={`px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] transition-colors cursor-pointer ${stateStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-[#EAF2EE]/70 dark:bg-[#18271F] border-[#CEDCD3] dark:border-[#2B4336] text-[#26352F] dark:text-[#EDF1EE]'
                          : 'bg-[#F7F1E6] dark:bg-[#2C2418] border-[#E5D7BE] dark:border-[#473A26] text-[#26352F] dark:text-[#E5C996]'
                      }`}
                    >
                      <strong className="font-semibold mr-1.5">
                        {isCorrect
                          ? tr('Exact :', 'Correct:')
                          : tr('Précision physique :', 'Physical explanation:')}
                      </strong>
                      {language === 'en' ? q.explanationEn : q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Contextual Onboarding Banner */}
      <ContextualBanner
        screenId="encyclopedia"
        title={tr(
          'Encyclopédie scientifique du climat',
          'Climate Science Encyclopedia'
        )}
        howItWorks={tr(
          'Choisissez un mode en haut (Dossiers thématiques, Schémas interactifs, Glossaire ou Auto-évaluation), filtrez par domaine ou mot-clé, puis cliquez sur les liens verts en fin de fiche pour observer les mesures correspondantes en direct.',
          'Pick a mode above (Thematic Chapters, Interactive Diagrams, Glossary, or Self-Check Quiz), filter by domain or keyword, and use the green links at the end of any chapter to explore the matching live datasets.'
        )}
        summary={tr(
          'Synthèse pédagogique complète des principes physiques, chimiques, océanographiques, paléoclimatiques et épistémologiques qui gouvernent le climat terrestre.',
          'Complete educational synthesis of the physical, chemical, oceanographic, paleoclimatic, and epistemological principles governing Earth’s climate.'
        )}
        sourceOrg={tr(
          'GIEC AR6 (WG1) · OMM · NASA · NOAA · Copernicus ECMWF · EPICA',
          'IPCC AR6 (WG1) · WMO · NASA · NOAA · Copernicus ECMWF · EPICA'
        )}
        methodologyNote={tr(
          'Chaque article relie explicitement bilan radiatif (W/m²), lois de conservation, ordres de grandeur quantitatifs et critique des confusions fréquentes.',
          'Every entry links radiative budgets (W/m²), conservation laws, quantitative benchmarks, and common misconception checks.'
        )}
        keyTakeaway={tr(
          'Comprendre le climat repose sur trois piliers complémentaires : conservation de l’énergie, échelles de temps distinctes et observation instrumentale vérifiable.',
          'Understanding climate rests on three pillars: energy conservation, distinct physical timescales, and verifiable instrumental observations.'
        )}
        defaultOpen={false}
      />
    </div>
  );
};
