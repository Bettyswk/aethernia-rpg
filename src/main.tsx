import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { hydrateNativeStorage } from './utils/nativeStorage';

async function bootstrap() {
  // Hydrate & migrate Native Preferences <-> localStorage before mounting React
  await Promise.race([
    hydrateNativeStorage(),
    new Promise<void>((resolve) => window.setTimeout(resolve, 800)),
  ]);

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
