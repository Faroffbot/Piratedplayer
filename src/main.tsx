import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import ApiDocs from './ApiDocs.tsx';
import './index.css';

const path = window.location.pathname;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {path === '/api-docs' || path === '/docs' ? <ApiDocs /> : <App />}
  </StrictMode>,
);
