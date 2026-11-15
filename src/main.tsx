// Entry point: loads the Astryx base styles and starts the app.

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
// Astryx base styles. Without these two, components render unstyled.
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
// Built by `npx astryx theme build src/themes/midillion/midillionTheme.ts`. Do not edit the built files.
import './themes/midillion/midillion.css';
import './styles/midillion.css';
import {App} from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
