import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthModalProvider } from './features/auth/components/AuthModal'
import { ToastProvider } from './components/ui/Toast'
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
import './styles/clinic-tables.css'
import './styles/professional-tables.css'
import './styles/mobile-compact.css'
import './styles/dashboard.css'
import './styles/premium.css'
import './styles/colour-override.css'
import './styles/shell.css'
import './styles/table-numbers.css'
import './styles/table-pagination.css'
import './styles/toast.css'
import './styles/landing-chat.css'
import './styles/clinic-details-polish.css'
import './styles/brand-theme.css'
import './styles/minimal-ui.css'
import './styles/qr-mobile.css'
import './styles/licensing.css'
import './styles/auth-mobile.css'
import './styles/candidate-mobile.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthModalProvider>
          <App />
        </AuthModalProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
)
