import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { operationsApi } from '../../api'
import { readSession } from '../../lib/session'

const OperationsContext = createContext(null)

export function OperationsProvider({ children }) {
  const [clinics, setClinics] = useState([])
  const [candidates, setCandidates] = useState([])
  const [vacancies, setVacancies] = useState([])
  const [applications, setApplications] = useState([])
  const [verificationSettings, setVerificationSettings] = useState({
    clinic_verification: 'manual',
    candidate_verification: 'manual',
  })

  const [clinicLoading, setClinicLoading] = useState(true)
  const [clinicError, setClinicError] = useState('')
  const [candidateLoading, setCandidateLoading] = useState(true)
  const [candidateError, setCandidateError] = useState('')
  const [vacancyLoading, setVacancyLoading] = useState(true)
  const [vacancyError, setVacancyError] = useState('')
  const [appLoading, setAppLoading] = useState(true)
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsError, setSettingsError] = useState('')

  const refreshVerificationSettings = useCallback(async () => {
    const session = readSession()
    if (!session?.token) { setSettingsLoading(false); return }
    setSettingsLoading(true)
    setSettingsError('')
    try {
      setVerificationSettings(await operationsApi.getVerificationSettings(session.token))
    } catch (error) {
      setSettingsError(error.message || 'Could not load verification settings.')
    } finally {
      setSettingsLoading(false)
    }
  }, [])

  const updateVerificationSettings = useCallback(async (settings) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const previous = verificationSettings
    const optimistic = { ...previous, ...settings }
    setVerificationSettings(optimistic)
    try {
      const updated = await operationsApi.updateVerificationSettings(session.token, settings)
      setVerificationSettings(updated)
      return updated
    } catch (error) {
      setVerificationSettings(previous)
      throw error
    }
  }, [verificationSettings])

  const refreshClinics = useCallback(async () => {
    const session = readSession()
    if (!session?.token) { setClinics([]); setClinicLoading(false); return }
    setClinicLoading(true)
    setClinicError('')
    try {
      setClinics(await operationsApi.listClinics(session.token))
    } catch (error) {
      setClinicError(error.message || 'Could not load registered clinics.')
      setClinics([])
    } finally {
      setClinicLoading(false)
    }
  }, [])

  const refreshCandidates = useCallback(async () => {
    const session = readSession()
    if (!session?.token) { setCandidates([]); setCandidateLoading(false); return }
    setCandidateLoading(true)
    setCandidateError('')
    try {
      setCandidates(await operationsApi.listCandidates(session.token))
    } catch (error) {
      setCandidateError(error.message || 'Could not load registered candidates.')
      setCandidates([])
    } finally {
      setCandidateLoading(false)
    }
  }, [])

  const refreshVacancies = useCallback(async () => {
    const session = readSession()
    if (!session?.token) { setVacancies([]); setVacancyLoading(false); return }
    setVacancyLoading(true)
    setVacancyError('')
    try {
      setVacancies(await operationsApi.listVacancies(session.token))
    } catch (error) {
      setVacancyError(error.message || 'Could not load vacancies.')
      setVacancies([])
    } finally {
      setVacancyLoading(false)
    }
  }, [])

  const refreshApplications = useCallback(async () => {
    const session = readSession()
    if (!session?.token) { setApplications([]); setAppLoading(false); return }
    setAppLoading(true)
    try {
      setApplications(await operationsApi.listApplications(session.token))
    } catch {
      setApplications([])
    } finally {
      setAppLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshClinics()
    refreshCandidates()
    refreshVacancies()
    refreshApplications()
    refreshVerificationSettings()
  }, [refreshClinics, refreshCandidates, refreshVacancies, refreshApplications, refreshVerificationSettings])

  const verifyClinic = useCallback(async (userId, status, rejectionReason = '') => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const updated = await operationsApi.updateClinicVerification(session.token, userId, status, rejectionReason)
    setClinics((prev) => prev.map((c) => (c.id === userId ? updated : c)))
    return updated
  }, [])

  const verifyCandidate = useCallback(async (userId, status) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const updated = await operationsApi.updateCandidateVerification(session.token, userId, status)
    setCandidates((prev) => prev.map((candidate) => (candidate.id === userId ? updated : candidate)))
    return updated
  }, [])

  const createClinic = useCallback(async (clinic) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const created = await operationsApi.createClinic(session.token, clinic)
    setClinics((prev) => [...prev, created].sort((a, b) => (a.name || '').localeCompare(b.name || '')))
    return created
  }, [])

  const createCandidate = useCallback(async (candidate) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const created = await operationsApi.createCandidate(session.token, candidate)
    setCandidates((prev) => [...prev, created].sort((a, b) => (a.name || '').localeCompare(b.name || '')))
    return created
  }, [])

  const updateCandidate = useCallback(async (userId, candidate) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const updated = await operationsApi.updateCandidate(session.token, userId, candidate)
    setCandidates((prev) => prev.map((item) => (item.id === userId ? updated : item)))
    return updated
  }, [])

  const deleteCandidate = useCallback(async (userId) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    await operationsApi.deleteCandidate(session.token, userId)
    setCandidates((prev) => prev.filter((candidate) => candidate.id !== userId))
  }, [])

  const deleteClinic = useCallback(async (userId) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    await operationsApi.deleteClinic(session.token, userId)
    setClinics((prev) => prev.filter((clinic) => clinic.id !== userId))
  }, [])

  const updateClinic = useCallback(async (userId, clinic) => {
    const session = readSession()
    if (!session?.token) throw new Error('Not authenticated.')
    const updated = await operationsApi.updateClinic(session.token, userId, clinic)
    setClinics((prev) => prev.map((item) => (item.id === userId ? updated : item)))
    return updated
  }, [])

  const value = useMemo(() => ({
    clinics,
    candidates,
    vacancies,
    applications,
    verificationSettings,
    clinicLoading,
    clinicError,
    candidateLoading,
    candidateError,
    vacancyLoading,
    vacancyError,
    appLoading,
    settingsLoading,
    settingsError,
    refreshClinics,
    refreshCandidates,
    refreshVacancies,
    refreshApplications,
    refreshVerificationSettings,
    updateVerificationSettings,
    verifyClinic,
    verifyCandidate,
    createClinic,
    createCandidate,
    updateCandidate,
    deleteCandidate,
    deleteClinic,
    updateClinic,
    pendingCount:
      clinics.filter((item) => item.status === 'Pending').length +
      candidates.filter((item) => item.status === 'Pending').length,
  }), [
    clinics, candidates, vacancies, applications,
    clinicLoading, clinicError,
    candidateLoading, candidateError,
    vacancyLoading, vacancyError, appLoading,
    settingsLoading, settingsError,
    refreshClinics, refreshCandidates, refreshVacancies, refreshApplications, refreshVerificationSettings,
    updateVerificationSettings,
    verifyClinic, verifyCandidate, createClinic, createCandidate, updateCandidate, deleteCandidate, deleteClinic, updateClinic,
  ])

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>
}

export function useOperations() {
  const value = useContext(OperationsContext)
  if (!value) throw new Error('useOperations must be used inside OperationsProvider')
  return value
}
