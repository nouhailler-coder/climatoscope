import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';
import { updateService } from './services/update-service';

// Register PWA Service Worker with automatic background update checking & activation
const updateSW = registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      updateService.attachRegistration(registration);
      // Periodic SW update check every 30 minutes
      setInterval(() => {
        registration.update().catch(() => {});
      }, 30 * 60 * 1000);
    }
  },
  onNeedRefresh() {
    updateService.handleWorkerUpdated(updateSW);
  },
});

createRoot(document.getElementById('root')!).render(<App />);
