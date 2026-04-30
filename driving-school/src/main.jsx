import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import "./i18n.js"
import { AuthProvider } from "./providers/AuthProvider.jsx"
import { applyTheme, getInitialTheme } from "./theme.js"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Bootstrap />
  </StrictMode>,
)

function Bootstrap() {
  applyTheme(getInitialTheme());
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
