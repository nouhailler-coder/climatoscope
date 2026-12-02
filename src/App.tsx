/**
 * ClimatOSCOPE — Application Root
 * Observatoire scientifique des mesures climatiques ouvertes
 */

import React, { useState, useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { Header, NavTab } from './components/common/Header';
import { ToolIconBar } from './components/common/ToolIconBar';
import { Footer } from './components/common/Footer';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { DataFreshnessBanner } from './components/common/DataFreshnessBanner';
import { HamburgerMenuDrawer } from './components/common/HamburgerMenuDrawer';
import { SystemSettingsModal } from './components/common/SystemSettingsModal';
import { LegalOnboardingModal } from './components/common/LegalOnboardingModal';
import { PWAInstallModal } from './components/common/PWAInstallModal';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

import { DashboardPage } from './pages/DashboardPage';
import { SolarPage } from './pages/SolarPage';
import { Co2Page } from './pages/Co2Page';
import { TemperaturePage } from './pages/TemperaturePage';
import { ZonalPage } from './pages/ZonalPage';
import { SeaIcePage } from './pages/SeaIcePage';
import { ArgoPage } from './pages/ArgoPage';
import { CeresPage } from './pages/CeresPage';
import { VolcanoPage } from './pages/VolcanoPage';
import { AerosolsPage } from './pages/AerosolsPage';
import { NasaPowerPage } from './pages/NasaPowerPage';
import { ComparatorPage } from './pages/ComparatorPage';
import { SourcesPage } from './pages/SourcesPage';
import { HowToReadPage } from './pages/HowToReadPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { DocumentationPage } from './pages/DocumentationPage';

export function ClimatOSCOPEApp() {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F8F5] dark:bg-[#111614] text-[#26352F] dark:text-[#EDF1EE] flex flex-col font-sans transition-colors duration-200">
        {/* Header Navigation & Controls */}
        <Header
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenHamburger={() => setIsHamburgerOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenInstall={() => setIsInstallOpen(true)}
        />

        {/* Visual Quick-Access Tool Icons */}
        <ToolIconBar currentTab={currentTab} onSelectTab={setCurrentTab} />

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16">
          <DataFreshnessBanner
            currentTab={currentTab}
            onNavigateSources={() => setCurrentTab('sources')}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {currentTab === 'dashboard' && <DashboardPage onNavigate={setCurrentTab} />}
              {currentTab === 'solar' && <SolarPage />}
              {currentTab === 'co2' && <Co2Page />}
              {currentTab === 'temperature' && <TemperaturePage />}
              {currentTab === 'zonal' && <ZonalPage />}
              {currentTab === 'ice' && <SeaIcePage />}
              {currentTab === 'ocean' && <ArgoPage />}
              {currentTab === 'ceres' && <CeresPage />}
              {currentTab === 'volcano' && <VolcanoPage />}
              {currentTab === 'aerosols' && <AerosolsPage />}
              {currentTab === 'power' && <NasaPowerPage />}
              {currentTab === 'comparator' && <ComparatorPage />}
              {currentTab === 'sources' && <SourcesPage />}
              {currentTab === 'guide' && <HowToReadPage />}
              {currentTab === 'encyclopedia' && <EncyclopediaPage onNavigate={setCurrentTab} />}
              {currentTab === 'docs' && (
                <DocumentationPage
                  onNavigate={setCurrentTab}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onOpenInstall={() => setIsInstallOpen(true)}
                  onOpenLegal={() => setIsLegalOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating Offline Status */}
        <OfflineIndicator />

        {/* Editorial Footer */}
        <Footer
          onNavigate={setCurrentTab}
          onOpenLegal={() => setIsLegalOpen(true)}
        />

        {/* Mobile / Full Drawer */}
        <HamburgerMenuDrawer
          isOpen={isHamburgerOpen}
          onClose={() => setIsHamburgerOpen(false)}
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenLegal={() => setIsLegalOpen(true)}
          onOpenInstall={() => setIsInstallOpen(true)}
        />

        {/* System Settings & Background Update Modal */}
        <SystemSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onOpenLegal={() => setIsLegalOpen(true)}
          onOpenInstallModal={() => setIsInstallOpen(true)}
          onOpenDocs={() => {
            setIsSettingsOpen(false);
            setCurrentTab('docs');
          }}
        />

        {/* Legal Mentions & Onboarding Disclaimer Modal */}
        <LegalOnboardingModal
          forceOpen={isLegalOpen}
          onClose={() => setIsLegalOpen(false)}
          onOpenDocs={() => {
            setIsLegalOpen(false);
            setCurrentTab('docs');
          }}
        />

        {/* PWA Install Instructions Modal */}
        <PWAInstallModal
          isOpen={isInstallOpen}
          onClose={() => setIsInstallOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <ClimatOSCOPEApp />
      </ThemeProvider>
    </LanguageProvider>
  );
}
