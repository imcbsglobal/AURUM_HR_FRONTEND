import { SPECIALTIES } from '../auth/config'

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']

export const SALARY_RANGES = [
  '₹10,000 – ₹20,000',
  '₹20,000 – ₹40,000',
  '₹40,000 – ₹60,000',
  '₹60,000 – ₹80,000',
  '₹80,000 – ₹1,00,000',
  '₹1,00,000 – ₹1,50,000',
  '₹1,50,000 – ₹2,00,000',
  '₹2,00,000 – ₹2,50,000',
  '₹2,50,000 – ₹3,00,000',
  '₹3,00,000+',
  'Competitive salary',
]

export const VACANCY_STATUSES = ['Draft', 'Published', 'Closed']

export const VACANCY_OPTIONS = { SPECIALTIES, EMPLOYMENT_TYPES, SALARY_RANGES, VACANCY_STATUSES }

export const EMPTY_VACANCY = {
  title: '',
  specialty: '',
  city: '',
  employment_type: 'Full-time',
  experience_years: 0,
  salary: '',
  description: '',
  status: 'Draft',
  expiry_date: '',
}
