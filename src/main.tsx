import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { createMissingUserProfile } from './utils/migrateUser'

// Make migration utility available in console for debugging
if (import.meta.env.DEV) {
  (window as any).createMissingUserProfile = createMissingUserProfile;
  console.log('💡 Migration utility loaded. Run createMissingUserProfile() if you see auth errors.');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
