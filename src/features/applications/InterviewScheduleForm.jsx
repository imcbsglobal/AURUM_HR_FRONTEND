import { useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import { readSession } from '../../lib/session'

export default function InterviewScheduleForm({ application, onSaved }) {
  const [date, setDate] = useState(application.interview_date || '')
  const [time, setTime] = useState(application.interview_time || '')
  const [note, setNote] = useState(application.interview_note || '')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const save = async (event) => {
    event.preventDefault()
    if (!date || !time) {
      setNotice('Choose both a date and a time.')
      return
    }
    const token = readSession()?.token
    if (!token || busy) return
    setBusy(true)
    setNotice('')
    try {
      const updated = await applicationsApi.updateClinic(token, application.id, {
        interview_date: date,
        interview_time: time,
        interview_note: note,
      })
      onSaved(updated)
      setNotice('Interview saved.')
    } catch (error) {
      setNotice(error.message || 'Could not save the interview.')
    } finally {
      setBusy(false)
    }
  }

  const clear = async () => {
    const token = readSession()?.token
    if (!token || busy) return
    setBusy(true)
    setNotice('')
    try {
      const updated = await applicationsApi.updateClinic(token, application.id, {
        interview_date: '',
        interview_time: '',
        interview_note: '',
      })
      setDate('')
      setTime('')
      setNote('')
      onSaved(updated)
      setNotice('Interview cleared.')
    } catch (error) {
      setNotice(error.message || 'Could not clear the interview.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="app-schedule">
      <div className="app-schedule__head">
        <span className="app-schedule__icon"><Icon name="calendar" size={17} /></span>
        <div>
          <h4>Schedule interview</h4>
          <p>Set a slot for {application.full_name}</p>
        </div>
      </div>
      <form className="app-schedule__form" onSubmit={save}>
        <label>
          <span>Date</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label>
          <span>Time</span>
          <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </label>
        <label className="app-schedule__note">
          <span>Note</span>
          <input
            type="text"
            value={note}
            placeholder="Venue, instructions or documents"
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <div className="app-schedule__actions">
          <button type="submit" className="btn btn--brand btn--sm" disabled={busy}>
            <Icon name="check" size={15} />
            {busy ? 'Saving…' : 'Save interview'}
          </button>
          {application.scheduled && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={clear} disabled={busy}>
              Clear
            </button>
          )}
        </div>
      </form>
      {notice && <p className="app-schedule__notice">{notice}</p>}
    </section>
  )
}
