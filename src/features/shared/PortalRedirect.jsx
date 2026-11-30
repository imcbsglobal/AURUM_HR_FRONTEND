import { Navigate } from 'react-router-dom'
import { readSession } from '../../lib/session'

export default function PortalRedirect() {
  const role = readSession()?.user?.role
  if (!role) {
    return <Navigate to="/login" replace />
  }
  return <Navigate to={role === 'clinic' ? '/portal/clinic' : '/portal/candidate'} replace />
}
