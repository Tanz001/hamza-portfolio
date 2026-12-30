import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { loadSite } from './data/site';
import { bootPortal } from './portal/store';
import './index.css';

await loadSite();
await bootPortal();

createRoot(document.getElementById('root')!).render(<App />);
