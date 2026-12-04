export const SPECIALTIES = [
  'General dentistry',
  'Orthodontics',
  'Endodontics',
  'Periodontics',
  'Prosthodontics',
  'Paediatric dentistry',
  'Oral & maxillofacial surgery',
  'Other',
]

export const CITIES = [
  'Kochi', 'Ernakulam', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur',
  'Kollam', 'Kannur', 'Alappuzha', 'Palakkad', 'Kottayam', 'Mangaluru',
  'Bengaluru', 'Chennai', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune',
  'Coimbatore', 'Mysuru', 'Vijayawada', 'Visakhapatnam', 'Ahmedabad',
  'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal',
  'Chandigarh', 'Kolkata',
]

export const ROLES = {
  clinic: { label: 'Clinic', icon: 'building' },
  candidate: { label: 'Candidate', icon: 'tooth' },
}

export const DEFAULT_MODES = { clinic: 'signin', candidate: 'signin' }

export const defaultModeFor = (role) => DEFAULT_MODES[role] || 'signin'

export const CHECKS = [
  'Verified clinics and candidate credentials',
  'Applications, interviews and offers in one place',
  'Documentation that keeps every hire compliant',
]

export const FORMS = {
  clinic: {
    signin: {
      sub: 'Manage vacancies, applications and interviews for your practice.',
      cta: 'Sign in',
      fields: [[
        { name: 'email', label: 'Work email', type: 'email', icon: 'mail', placeholder: 'you@clinic.in', autoComplete: 'email' },
      ], [
        { name: 'password', label: 'Password', type: 'password', icon: 'lock', placeholder: 'Your password', autoComplete: 'current-password' },
      ]],
    },
    register: {
      sub: 'Set up your clinic first. AURUM verifies it before vacancies go live.',
      cta: 'Create clinic account',
      fields: [[
        { name: 'clinic_name', label: 'Clinic name', type: 'text', icon: 'building', placeholder: 'e.g. Smile Dental, Kochi', autoComplete: 'organization' },
        { name: 'name', label: 'Your name', type: 'text', icon: 'users', placeholder: 'Full name', autoComplete: 'name' },
      ], [
        { name: 'email', label: 'Work email', type: 'email', icon: 'mail', placeholder: 'you@clinic.in', autoComplete: 'email' },
        { name: 'phone', label: 'Mobile number', type: 'tel', placeholder: '+91 98xxx xxxxx', autoComplete: 'tel' },
      ], [
        { name: 'password', label: 'Create a password', type: 'password', icon: 'lock', placeholder: 'At least 8 characters', autoComplete: 'new-password' },
      ], [
        { name: 'password_confirmation', label: 'Confirm password', type: 'password', icon: 'lock', placeholder: 'Re-enter your password', autoComplete: 'new-password' },
      ]],
    },
  },
  candidate: {
    signin: {
      sub: 'Sign in with Google or use the username and password we created for you.',
      cta: 'Sign in',
      fields: [[
        { name: 'username', label: 'Username or email', type: 'text', icon: 'users', placeholder: 'e.g. sajiththomas231', autoComplete: 'username' },
      ], [
        { name: 'password', label: 'Password', type: 'password', icon: 'lock', placeholder: 'Your password', autoComplete: 'current-password' },
      ]],
    },
    register: {
      sub: 'Create your candidate profile and join the verified dental workforce network.',
      cta: 'Create candidate account',
      fields: [[
        { name: 'name', label: 'Your name', type: 'text', icon: 'users', placeholder: 'Full name', autoComplete: 'name' },
        { name: 'email', label: 'Email address', type: 'email', icon: 'mail', placeholder: 'you@example.com', autoComplete: 'email' },
      ], [
        { name: 'phone', label: 'Mobile number', type: 'tel', icon: 'message-square', placeholder: '+91 98xxx xxxxx', autoComplete: 'tel' },
        { name: 'specialty', label: 'Specialty', type: 'text', icon: 'badge', placeholder: 'e.g. General dentistry', autoComplete: 'organization-title' },
      ], [
        { name: 'password', label: 'Create a password', type: 'password', icon: 'lock', placeholder: 'At least 8 characters', autoComplete: 'new-password' },
      ], [
        { name: 'password_confirmation', label: 'Confirm password', type: 'password', icon: 'lock', placeholder: 'Re-enter your password', autoComplete: 'new-password' },
      ]],
    },
  },
}
