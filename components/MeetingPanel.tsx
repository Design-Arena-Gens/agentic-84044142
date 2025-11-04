'use client';

import { FormEvent, useState } from 'react';
import { AlertTriangle, PlusCircle } from 'lucide-react';
import { Meeting } from '@/lib/types';
import { useSchedulerStore } from '@/store/useSchedulerStore';

export function MeetingPanel() {
  const { employees, meetings, addMeeting } = useSchedulerStore((state) => ({
    employees: state.employees,
    meetings: state.meetings,
    addMeeting: state.addMeeting
  }));

  const [form, setForm] = useState({
    title: '',
    agenda: '',
    organizer: '',
    participants: [] as string[],
    start: new Date().toISOString().slice(0, 16),
    end: new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16),
    priority: 'high' as Meeting['priority'],
    urgent: true
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    addMeeting(
      {
        title: form.title,
        agenda: form.agenda,
        organizer: form.organizer || form.participants[0] || employees[0]?.id || '',
        participants: form.participants.length ? form.participants : employees.map((e) => e.id),
        start: form.start,
        end: form.end,
        priority: form.priority
      },
      form.urgent
    );
    setForm((prev) => ({ ...prev, title: '', agenda: '', urgent: true }));
  };

  const toggleParticipant = (id: string) => {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((participant) => participant !== id)
        : [...prev.participants, id]
    }));
  };

  return (
    <section className="panel" aria-labelledby="meeting-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 id="meeting-panel">Urgent meetings</h2>
        <span className="badge">{meetings.length} scheduled</span>
      </header>

      <form onSubmit={handleSubmit} className="form-grid" style={{ marginBottom: 16 }}>
        <input
          className="input"
          placeholder="Meeting title"
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          required
        />
        <textarea
          className="input"
          placeholder="Agenda"
          rows={2}
          value={form.agenda}
          onChange={(event) => setForm((prev) => ({ ...prev, agenda: event.target.value }))}
        />
        <div className="form-grid two">
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            Start
            <input
              className="input"
              type="datetime-local"
              value={form.start}
              onChange={(event) => setForm((prev) => ({ ...prev, start: event.target.value }))}
            />
          </label>
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            End
            <input
              className="input"
              type="datetime-local"
              value={form.end}
              onChange={(event) => setForm((prev) => ({ ...prev, end: event.target.value }))}
            />
          </label>
        </div>
        <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
          Priority
          <select
            className="input"
            value={form.priority}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, priority: event.target.value as Meeting['priority'] }))
            }
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>

        <fieldset style={{ border: 'none', display: 'grid', gap: 8 }}>
          <legend style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: 4 }}>
            Participants
          </legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {employees.map((employee) => {
              const active = form.participants.includes(employee.id);
              return (
                <button
                  key={employee.id}
                  type="button"
                  className="button button-outline"
                  style={{
                    padding: '6px 12px',
                    background: active ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                    borderColor: active ? 'rgba(56, 189, 248, 0.6)' : undefined
                  }}
                  onClick={() => toggleParticipant(employee.id)}
                >
                  {employee.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.78rem',
            opacity: 0.85
          }}
        >
          <input
            type="checkbox"
            checked={form.urgent}
            onChange={(event) => setForm((prev) => ({ ...prev, urgent: event.target.checked }))}
          />
          Treat as urgent (agent reschedules conflicts automatically)
        </label>

        <button className="button" type="submit">
          <PlusCircle size={18} />
          Add meeting
        </button>
      </form>

      <div className="list">
        {meetings.map((meeting) => (
          <article className="list-item" key={meeting.id}>
            <header className="list-item-header">
              <div style={{ display: 'grid', gap: 3 }}>
                <strong>{meeting.title}</strong>
                <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                  {new Date(meeting.start).toLocaleString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    month: 'short',
                    day: 'numeric'
                  })}{' '}
                  to{' '}
                  {new Date(meeting.end).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <span className="badge priority-high">{meeting.priority}</span>
            </header>
            <p style={{ fontSize: '0.82rem', opacity: 0.75 }}>{meeting.agenda || 'No agenda'}</p>
            <footer style={{ fontSize: '0.75rem', opacity: 0.75 }}>
              Participants: {meeting.participants.length}
            </footer>
          </article>
        ))}
        {meetings.length === 0 && (
          <div
            style={{
              border: '1px dashed rgba(248, 113, 113, 0.42)',
              borderRadius: 12,
              padding: 16,
              textAlign: 'center',
              fontSize: '0.82rem',
              display: 'grid',
              gap: 10
            }}
          >
            <AlertTriangle size={24} style={{ justifySelf: 'center', color: '#f87171' }} />
            <span>
              When urgent meetings drop in, the agent will defend focus by rescheduling conflicting
              tasks and adjusting reminders.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
