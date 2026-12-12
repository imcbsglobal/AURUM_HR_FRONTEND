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
  {
    label: 'System',
    items: [
      { to: '/operations/settings', label: 'Settings', icon: 'settings' },
    ],
  },
]

// All demo/static data removed — dashboard uses only live API data from the store.
