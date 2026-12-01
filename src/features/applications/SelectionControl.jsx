import { useState } from 'react'
import { applicationsApi } from '../../api'
import { readSession } from '../../lib/session'
import { statusTone } from './utils'
import { useToast } from '../../components/ui/Toast'

const OPTIONS = ['Selected', 'Not selected', 'Pending']

export default function SelectionControl({ application, onChanged }) {
  const { pushToast } = useToast()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const change = async (status) => {
    const token = readSession()?.token
    if (!token || busy || status === application.selection_status) return
    setBusy(true)
    setNotice('')
    try {
      const updated = await applicationsApi.updateClinic(token, application.id, {
        selection_status: status,
      })
      onChanged(updated)
      setNotice(`Marked as ${status.toLowerCase()}.`)
      pushToast(`Candidate marked as ${status.toLowerCase()}.`, status === 'Selected' ? 'success' : status === 'Not selected' ? 'warning' : 'info')
    } catch (error) {
      const message = error.message || 'Could not update selection.'
      setNotice(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="app-selection">
      <div className="app-selection__head">
        <div>
          <h4>Selection</h4>
          <p>Record the outcome for your team</p>
        </div>
        <span className={`app-status app-status--${statusTone(application.selection_status)}`}>
          {application.selection_status}
        </span>
      </div>
      <div className="app-selection__actions">
        {OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            className={application.selection_status === status ? 'is-active' : ''}
            onClick={() => change(status)}
            disabled={busy}
          >
            {status === 'Pending' ? 'Reset' : status}
          </button>
        ))}
      </div>
      {notice && <p className="app-schedule__notice">{notice}</p>}
    </section>
  )
}
