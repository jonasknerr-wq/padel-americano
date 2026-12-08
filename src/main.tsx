import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles.css';
import { initSafeAreaGap } from './viewport';

initSafeAreaGap(); // Abstand unter der Leiste für iPhone-Home-Bildschirm-Apps (siehe viewport.ts)
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
