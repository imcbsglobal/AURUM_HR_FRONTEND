import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { operationsApi } from '../../api'
import { readSession } from '../../lib/session'

const OperationsContext = createContext(null)

export function OperationsProvider({ children }) {
  const [clinics, setClinics] = useState([])
  const [candidates, setCandidates] = useState([])
  const [vacancies, setVacancies] = useState([])
  const [clinicLoading, setClinicLoading] = useState(true)
  const [clinicError, setClinicError] = useState('')
  const [candidateLoading, setCandidateLoading] = useState(true)
  const [candidateError, setCandidateError] = useState('')
  const [vacancyLoading, setVacancyLoading] = useState(true)
  const [vacancyError, setVacancyError] = useState('')

  const refreshClinics = useCallback(async () => {
    const session = readSession()
    if (!session?.token) {
      setClinics([])
      setClinicLoading(false)
      return
    }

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
    if (!session?.token) {
      setCandidates([])
      setCandidateLoading(false)
      return
    }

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
    if (!session?.token) {
      setVacancies([])
      setVacancyLoading(false)
      return
    }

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

  useEffect(() => {
    refreshClinics()
    refreshCandidates()
    refreshVacancies()
  }, [refreshClinics, refreshCandidates, refreshVacancies])

  const value = useMemo(
    () => ({
      clinics,
      candidates,
      vacancies,
      clinicLoading,
      clinicError,
      candidateLoading,
      candidateError,
      vacancyLoading,
      vacancyError,
      refreshClinics,
      refreshCandidates,
      refreshVacancies,
      pendingCount:
        clinics.filter((item) => item.status === 'Pending').length +
        candidates.filter((item) => item.status === 'Pending').length,
    }),
    [
      clinics, candidates, vacancies,
      clinicLoading, clinicError,
      candidateLoading, candidateError,
      vacancyLoading, vacancyError,
      refreshClinics, refreshCandidates, refreshVacancies,
    ]
  )

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>
}

export function useOperations() {
  const value = useContext(OperationsContext)
  if (!value) throw new Error('useOperations must be used inside OperationsProvider')
  return value
}
