import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthModalProvider } from './features/auth/components/AuthModal'
import App from './app/App'
import './styles/base.css'
import './styles/sections.css'
import './styles/sections-b.css'
import './styles/auth.css'
import './styles/operations.css'
import './styles/portal-profile.css'
import './styles/candidate-profile-polish.css'
import './styles/candidate-profile-compact.css'
import './styles/vacancies.css'
import './styles/applications.css'
import './styles/mobile-compact.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthModalProvider>
        <App />
      </AuthModalProvider>
    </BrowserRouter>
  </React.StrictMode>
)
