import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

console.log('[FIT Viewer] React main.tsx executing');
const rootElement = document.getElementById('root');
console.log('[FIT Viewer] Root element:', rootElement);

if (rootElement) {
  console.log('[FIT Viewer] Creating React root');
  const root = createRoot(rootElement);
  console.log('[FIT Viewer] Rendering App');
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  console.log('[FIT Viewer] App rendered');
} else {
  console.error('[FIT Viewer] No root element found!');
}
