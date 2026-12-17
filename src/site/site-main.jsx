import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './site.css';
import './heroDemo.css';
import SiteApp from './SiteApp';

createRoot(document.getElementById('site-root')).render(
  <StrictMode>
    <SiteApp />
  </StrictMode>,
);
