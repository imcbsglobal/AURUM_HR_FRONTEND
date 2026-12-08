import { useState } from 'react'
import { applicationsApi } from '../../api'
import Icon from '../../components/ui/Icon'
import DatePicker from '../../components/ui/DatePicker'
import { readSession } from '../../lib/session'
import { useToast } from '../../components/ui/Toast'

export default function InterviewScheduleForm({ application, onSaved }) {
  const { pushToast } = useToast()
  const [date, setDate] = useState(application.interview_date || '')
  const [time, setTime] = useState(application.interview_time || '')
  const [note, setNote] = useState(application.interview_note || '')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const save = async (event) => {
    event.preventDefault()
    if (!date || !time) {
      setNotice('Choose both a date and a time.')
      pushToast('Choose both an interview date and time.', 'warning')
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
      const message = application.scheduled ? 'Interview schedule updated.' : 'Interview scheduled.'
      setNotice(message)
      pushToast(message, application.scheduled ? 'info' : 'success')
    } catch (error) {
      const message = error.message || 'Could not save the interview.'
      setNotice(message)
      pushToast(message, 'error')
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
      pushToast('Interview schedule cleared.', 'warning')
    } catch (error) {
      const message = error.message || 'Could not clear the interview.'
      setNotice(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="app-schedule">
      <div className="app-schedule__head">
        <span className="app-schedule__icon"><Icon name="calendar" size={17} /></span>
        <div>
          <h4>{application.scheduled ? 'Reschedule interview' : 'Schedule interview'}</h4>
          <p>Set a slot for {application.full_name}</p>
        </div>
        {application.scheduled && <span className="app-schedule__badge">Scheduled</span>}
      </div>
      <form className="app-schedule__form" onSubmit={save}>
        <div className="app-schedule__field app-schedule__field--date">
          <span className="app-schedule__label">Date</span>
          <DatePicker
            value={date}
            onChange={setDate}
            placeholder="Choose interview date"
            hint="Pick a day that works for the clinic"
            eyebrow="INTERVIEW DATE"
            footerText="The interview will be set for this day"
          />
        </div>
        <label className="app-schedule__field app-schedule__field--time">
          <span className="app-schedule__label">Time</span>
          <span className="app-schedule__time">
            <span className="app-schedule__time-icon"><Icon name="clock" size={16} /></span>
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </span>
        </label>
        <label className="app-schedule__note">
          <span className="app-schedule__label">Note</span>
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
