import ClinicApplicationsEnhanced from './ClinicApplicationsEnhanced'
import ClinicInterviewsEnhanced from './ClinicInterviewsEnhanced'

export default function ClinicDemo() {
  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ 
        fontSize: '2rem', 
        color: 'var(--ink)', 
        marginBottom: '30px',
        borderBottom: '2px solid var(--line)',
        paddingBottom: '10px'
      }}>
        Clinic Section - Enhanced Table Format
      </h1>
      
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          color: 'var(--ink-2)', 
          marginBottom: '20px'
        }}>
          Applicants Dashboard
        </h2>
        <p style={{ 
          color: 'var(--ink-3)', 
          marginBottom: '20px',
          fontSize: '0.95rem'
        }}>
          Professional table layout with sorting, filtering, and detailed views.
        </p>
        <ClinicApplicationsEnhanced />
      </div>
      
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          color: 'var(--ink-2)', 
          marginBottom: '20px'
        }}>
          Interviews Management
        </h2>
        <p style={{ 
          color: 'var(--ink-3)', 
          marginBottom: '20px',
          fontSize: '0.95rem'
        }}>
          Enhanced interview scheduling with status tracking and filters.
        </p>
        <ClinicInterviewsEnhanced />
      </div>
      
      <div style={{ 
        backgroundColor: 'var(--paper)', 
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid var(--line)',
        marginTop: '40px'
      }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--ink)', marginBottom: '10px' }}>
          Features Implemented
        </h3>
        <ul style={{ 
          color: 'var(--ink-2)', 
          lineHeight: '1.6',
          paddingLeft: '20px'
        }}>
          <li>Professional table layout with proper headers and columns</li>
          <li>Sorting functionality on all relevant columns</li>
          <li>Advanced search with clear indicators</li>
          <li>Interactive filtering systems</li>
          <li>Status badges with color coding</li>
          <li>Detailed drawer views for applicant/interview details</li>
          <li>Responsive design for all screen sizes</li>
          <li>Professional color scheme using Aurum brand colors</li>
          <li>Interactive elements with hover effects</li>
          <li>Bulk action capabilities</li>
        </ul>
      </div>
    </div>
  )
}