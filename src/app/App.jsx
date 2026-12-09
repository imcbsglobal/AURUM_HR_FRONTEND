import { Navigate, Route, Routes } from 'react-router-dom'
import RouteEffects from '../components/ui/RouteEffects'
import Landing from '../features/landing/Landing'
import AuthHub from '../features/auth/AuthHub'
import SuperuserLogin from '../features/auth/SuperuserLogin'
import CandidatePortal from '../features/candidates/CandidatePortal'
import ClinicPortal from '../features/clinics/ClinicPortal'
import PortalRedirect from '../features/shared/PortalRedirect'
import OperationsLayout from '../features/operations/OperationsLayout'
import Dashboard from '../features/operations/Dashboard'
import Directory from '../features/operations/Directory'
import Planner from '../features/operations/Planner'
import OperationsApplications from '../features/applications/OperationsApplications'
import PublicApply from '../features/public/PublicApply'
import { OperationsProvider } from '../features/operations/store'
import LicenseGate from '../features/licensing/LicenseGate'

function OperationsArea() {
  return (
    <OperationsProvider>
      <OperationsLayout />
    </OperationsProvider>
  )
}

export default function App() {
  return (
    <LicenseGate>
      <RouteEffects />

      <Routes>
        <Route path="/" element={<Landing />} />

        {/* clinic & candidate access — clean URLs, no hash */}
        <Route path="/login" element={<AuthHub />} />
        <Route path="/login/clinic" element={<AuthHub />} />
        <Route path="/login/candidate" element={<AuthHub />} />
        <Route path="/login/doctor" element={<Navigate to="/login/candidate" replace />} />

        {/* AURUM staff (superuser) console */}
        <Route path="/login/suser" element={<SuperuserLogin />} />
        <Route path="/login/superuser" element={<SuperuserLogin />} />

        <Route path="/portal" element={<PortalRedirect />} />
        <Route path="/portal/candidate" element={<CandidatePortal />} />
        <Route path="/portal/clinic" element={<ClinicPortal />} />

        <Route path="/operations" element={<OperationsArea />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<Dashboard />} />
          <Route path="clinics" element={<Directory type="clinic" />} />
          <Route path="candidates" element={<Directory type="candidate" />} />
          <Route path="vacancies" element={<Planner />} />
          <Route path="applications" element={<OperationsApplications />} />
        </Route>

        {/* Public apply page (no auth required) - accessed via QR code */}
        <Route path="/apply/clinic/:clinicId" element={<PublicApply />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LicenseGate>
  )
}
