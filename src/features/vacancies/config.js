import { SPECIALTIES } from '../auth/config'

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']

export const VACANCY_STATUSES = ['Draft', 'Published', 'Closed']

export const VACANCY_OPTIONS = { SPECIALTIES, EMPLOYMENT_TYPES, VACANCY_STATUSES }

export const EMPTY_VACANCY = {
  title: '',
  specialty: '',
  city: '',
  employment_type: 'Full-time',
  experience_years: 0,
  salary: '',
  description: '',
  status: 'Draft',
}
