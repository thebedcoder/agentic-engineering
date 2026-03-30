import { createRoot } from 'react-dom/client';
import App from './App';

const rootEl = document.getElementById('root');
if (rootEl) {
  const panel = rootEl.dataset.panel ?? 'sidebar';
  createRoot(rootEl).render(<App panel={panel} />);
}
