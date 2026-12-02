/**
 * ClimatOSCOPE — System Update & PWA Background Synchronization Service
 * Handles regular background version checks, automatic background installation,
 * Service Worker lifecycle, and forced cache refreshes.
 */

export const APP_RELEASE_DATE = '2 décembre 2026';
export const APP_RELEASE_DATE_EN = 'December 2, 2026';
export const APP_VERSION = 'v0.8.0';
export const BUILD_COMMIT = 'cf-pages-20261202';

const STORAGE_KEY_LAST_CHECK = 'climatoscope_last_update_check';
const STORAGE_KEY_LAST_AUTO_INSTALL = 'climatoscope_last_auto_install';
const CHECK_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes

export type UpdateStatusCode =
  | 'idle'
  | 'checking'
  | 'up_to_date'
  | 'update_found'
  | 'installed_background'
  | 'forcing'
  | 'offline';

export interface UpdateStatus {
  isChecking: boolean;
  lastCheckDate: string | null;
  lastAutoInstallDate: string | null;
  autoUpdateEnabled: boolean;
  hasUpdate: boolean;
  statusCode: UpdateStatusCode;
  message: string;
  releaseDate: string;
  version: string;
}

type UpdateListener = (status: UpdateStatus) => void;

class UpdateService {
  private listeners: Set<UpdateListener> = new Set();
  private isChecking = false;
  private hasUpdate = false;
  private statusCode: UpdateStatusCode = 'idle';
  private message = 'Votre application est à jour avec la dernière version officielle.';
  private checkIntervalId: ReturnType<typeof setInterval> | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;

  constructor() {
    this.initBackgroundWorker();
  }

  private getLastCheckDate(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(STORAGE_KEY_LAST_CHECK);
    } catch {
      return null;
    }
  }

  private setLastCheckDate(isoString: string) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_LAST_CHECK, isoString);
    } catch {
      // storage quota or incognito
    }
  }

  private getLastAutoInstallDate(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(STORAGE_KEY_LAST_AUTO_INSTALL);
    } catch {
      return null;
    }
  }

  private setLastAutoInstallDate(isoString: string) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_LAST_AUTO_INSTALL, isoString);
    } catch {
      // storage quota or incognito
    }
  }

  getStatus(): UpdateStatus {
    return {
      isChecking: this.isChecking,
      lastCheckDate: this.getLastCheckDate(),
      lastAutoInstallDate: this.getLastAutoInstallDate(),
      autoUpdateEnabled: true,
      hasUpdate: this.hasUpdate,
      statusCode: this.statusCode,
      message: this.message,
      releaseDate: APP_RELEASE_DATE,
      version: APP_VERSION,
    };
  }

  subscribe(listener: UpdateListener): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const status = this.getStatus();
    this.listeners.forEach((listener) => listener(status));
  }

  /**
   * Attach a ServiceWorkerRegistration instance and listen for incoming workers
   * so any downloaded update is installed automatically in the background.
   */
  attachRegistration(registration: ServiceWorkerRegistration | undefined) {
    if (!registration) return;
    this.swRegistration = registration;

    if (registration.waiting) {
      this.activateWaitingWorker(registration.waiting);
    }

    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;

      installingWorker.addEventListener('statechange', () => {
        if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
          this.activateWaitingWorker(installingWorker);
        }
      });
    });
  }

  /**
   * Called when vite-plugin-pwa triggers onNeedRefresh or a waiting worker is ready.
   */
  handleWorkerUpdated(triggerSkipWaiting?: (reloadPage?: boolean) => Promise<void>) {
    if (triggerSkipWaiting) {
      triggerSkipWaiting(false).catch(() => {
        // fallback handled by controllerchange / waiting probe
      });
    }
    const nowIso = new Date().toISOString();
    this.setLastAutoInstallDate(nowIso);
    this.hasUpdate = false;
    this.statusCode = 'installed_background';
    this.message = 'Nouvelle version installée automatiquement en arrière-plan.';
    this.notify();
  }

  private activateWaitingWorker(worker: ServiceWorker) {
    try {
      worker.postMessage({ type: 'SKIP_WAITING' });
      const nowIso = new Date().toISOString();
      this.setLastAutoInstallDate(nowIso);
      this.hasUpdate = false;
      this.statusCode = 'installed_background';
      this.message = 'Nouvelle version installée automatiquement en arrière-plan.';
      this.notify();
    } catch {
      // ignore if worker is already transitioning
    }
  }

  private initBackgroundWorker() {
    if (typeof window === 'undefined') return;

    // 1. Initial background verification shortly after startup
    setTimeout(() => {
      this.checkForUpdates(false);
    }, 3500);

    // 2. Periodic background verification every 30 minutes
    this.checkIntervalId = setInterval(() => {
      this.checkForUpdates(false);
    }, CHECK_INTERVAL_MS);

    // 3. Background check when window regains visibility
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const last = this.getLastCheckDate();
        if (!last || Date.now() - new Date(last).getTime() > 10 * 60 * 1000) {
          this.checkForUpdates(false);
        }
      }
    });

    // 4. Background check when device comes back online
    window.addEventListener('online', () => {
      this.checkForUpdates(false);
    });

    // 5. Listen to Service Worker controller changes (background activation completed)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg) this.attachRegistration(reg);
      });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        const nowIso = new Date().toISOString();
        this.setLastAutoInstallDate(nowIso);
        this.hasUpdate = false;
        this.statusCode = 'installed_background';
        this.message = 'Nouvelle version activée automatiquement en arrière-plan.';
        this.notify();
      });
    }
  }

  /**
   * Check for updates via both Service Worker registration and /version.json probe.
   * Automatically installs any detected update in the background.
   */
  async checkForUpdates(isUserInitiated = true): Promise<boolean> {
    if (this.isChecking) return this.hasUpdate;

    this.isChecking = true;
    this.statusCode = 'checking';
    this.message = 'Vérification de la disponibilité de nouvelles versions...';
    this.notify();

    let foundNewVersion = false;
    let installedInBackground = false;

    try {
      // A. Service Worker update probe & automatic background activation
      if ('serviceWorker' in navigator) {
        const registration = this.swRegistration || (await navigator.serviceWorker.getRegistration());
        if (registration) {
          this.swRegistration = registration;
          await registration.update();

          if (registration.waiting) {
            foundNewVersion = true;
            this.activateWaitingWorker(registration.waiting);
            installedInBackground = true;
          } else if (registration.installing) {
            foundNewVersion = true;
            const installing = registration.installing;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed') {
                this.activateWaitingWorker(installing);
              }
            });
            installedInBackground = true;
          }
        }
      }

      // B. Remote version manifest probe (works across Cloudflare Pages & standard tabs)
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (res.ok) {
          const remote = (await res.json()) as {
            version?: string;
            buildId?: string;
          };
          const localCleanVersion = APP_VERSION.replace(/^v/, '');
          if (
            (remote.buildId && remote.buildId !== BUILD_COMMIT) ||
            (remote.version && remote.version !== localCleanVersion)
          ) {
            foundNewVersion = true;
            if ('caches' in window) {
              const keys = await caches.keys();
              await Promise.all(keys.map((k) => caches.delete(k)));
            }
            const nowIso = new Date().toISOString();
            this.setLastAutoInstallDate(nowIso);
            installedInBackground = true;
          }
        }
      } catch {
        // Silent fallback if offline or version.json unavailable
      }

      const nowIso = new Date().toISOString();
      this.setLastCheckDate(nowIso);

      if (installedInBackground) {
        this.hasUpdate = false;
        this.statusCode = 'installed_background';
        this.message = 'Nouvelle version détectée et installée automatiquement en arrière-plan.';
      } else if (foundNewVersion) {
        this.hasUpdate = true;
        this.statusCode = 'update_found';
        this.message = 'Une nouvelle version de ClimatOSCOPE est prête à être installée.';
      } else {
        this.hasUpdate = false;
        this.statusCode = 'up_to_date';
        this.message = isUserInitiated
          ? 'Votre application est parfaitement à jour.'
          : 'Application à jour.';
      }
    } catch (err) {
      console.warn('Vérification des mises à jour impossible (mode hors-ligne ou réseau restreint):', err);
      this.statusCode = 'offline';
      this.message = 'Impossible de contacter le serveur distant. Version locale en cache active.';
    } finally {
      this.isChecking = false;
      this.notify();
    }

    return foundNewVersion;
  }

  /**
   * Force update: clears all Service Worker & runtime caches and immediately reloads
   */
  async forceUpdate(): Promise<void> {
    this.isChecking = true;
    this.statusCode = 'forcing';
    this.message = 'Purge des caches et téléchargement de la dernière version...';
    this.notify();

    try {
      if ('serviceWorker' in navigator) {
        const reg = this.swRegistration || (await navigator.serviceWorker.getRegistration());
        if (reg) {
          await reg.update().catch(() => {});
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        }
      }

      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }

      const nowIso = new Date().toISOString();
      this.setLastCheckDate(nowIso);
      this.setLastAutoInstallDate(nowIso);

      setTimeout(() => {
        window.location.reload();
      }, 450);
    } catch (err) {
      console.error('Erreur lors du forçage de mise à jour:', err);
      window.location.reload();
    }
  }

  destroy() {
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
    }
    this.listeners.clear();
  }
}

export const updateService = new UpdateService();
