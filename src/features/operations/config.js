export const MENUS = [
  {
    label: 'Workspace',
    items: [
      { to: '/operations/overview', label: 'Overview', icon: 'chart', end: true },
      { to: '/operations/clinics', label: 'Clinics', icon: 'building' },
      { to: '/operations/candidates', label: 'Candidates', icon: 'users' },
    ],
  },
  {
    label: 'Hiring',
    items: [
      { to: '/operations/vacancies', label: 'Vacancies', icon: 'briefcase' },
      { to: '/operations/applications', label: 'Applications', icon: 'file' },
    ],
  },
]

export const CLINICS = [
  { id: 1, name: 'Smile Dental', city: 'Kochi', contact: 'Dr. Ravi Menon', status: 'Verified', doctors: 8, joined: '12 Nov 2026' },
  { id: 2, name: 'Bright Care Clinic', city: 'Thiruvananthapuram', contact: 'Dr. Anu Joseph', status: 'Pending', doctors: 4, joined: '21 Nov 2026' },
  { id: 3, name: 'Kerala Dental Studio', city: 'Kozhikode', contact: 'Dr. Faizal K.', status: 'Pending', doctors: 6, joined: '23 Nov 2026' },
  { id: 4, name: 'White Spark Dental', city: 'Kollam', contact: 'Dr. Neethu S.', status: 'Verified', doctors: 3, joined: '02 Nov 2026' },
  { id: 5, name: 'Palm Grove Clinic', city: 'Kannur', contact: 'Dr. Midhun P.', status: 'Rejected', doctors: 2, joined: '28 Oct 2026' },
]

export const ACTIVITY = [
  { icon: 'building', title: 'Bright Care Clinic requested verification', detail: 'Thiruvananthapuram · 4 doctors', time: '18 min ago' },
  { icon: 'badge', title: 'Dr. Arjun Nair uploaded a credential', detail: 'Endodontics · KDC 13207', time: '1 hr ago' },
  { icon: 'briefcase', title: 'New vacancy waiting for review', detail: 'Endodontist · Bright Care Clinic', time: '3 hrs ago' },
  { icon: 'check', title: 'Smile Dental was verified', detail: 'Kochi · 8 doctors', time: 'Yesterday' },
]

export const GROWTH = [
  { label: 'Jun', value: 38 },
  { label: 'Jul', value: 46 },
  { label: 'Aug', value: 41 },
  { label: 'Sep', value: 58 },
  { label: 'Oct', value: 67 },
  { label: 'Nov', value: 82 },
]
