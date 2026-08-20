import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext';
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { WorkspaceProvider } from './contexts/WorkspaceContext';
import { LanguageProvider } from './components/LanguageSwitcher';
import './index.css';

const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

const initialOptions = {
    clientId: clientId || "MISSING_CLIENT_ID",
    currency: "USD",
    intent: "capture",
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <WorkspaceProvider>
        <LanguageProvider>
          {clientId ? (
            <PayPalScriptProvider options={initialOptions}>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </PayPalScriptProvider>
          ) : (
            <BrowserRouter>
              <App />
            </BrowserRouter>
          )}
        </LanguageProvider>
      </WorkspaceProvider>
    </AuthProvider>
  </StrictMode>,
);
