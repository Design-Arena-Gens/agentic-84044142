'use client';

import { FormEvent, useState } from 'react';
import { Bell, Mail, Phone, UserPlus } from 'lucide-react';
import { NotificationChannel } from '@/lib/types';
import { titleCase } from '@/lib/utils';
import { useSchedulerStore } from '@/store/useSchedulerStore';

const channelOptions: { value: NotificationChannel; label: string; icon: React.ReactNode }[] = [
  { value: 'email', label: 'Email', icon: <Mail size={16} /> },
  { value: 'sms', label: 'SMS', icon: <Phone size={16} /> },
  { value: 'whatsapp', label: 'WhatsApp', icon: <Phone size={16} /> },
  { value: 'slack', label: 'Slack', icon: <Bell size={16} /> },
  { value: 'alarm', label: 'Alarm', icon: <Bell size={16} /> }
];

export function TeamPanel() {
  const { employees, addEmployee, removeEmployee } = useSchedulerStore((state) => ({
    employees: state.employees,
    addEmployee: state.addEmployee,
    removeEmployee: state.removeEmployee
  }));
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dailyCapacityHours: 7,
    notifyChannels: ['email', 'whatsapp'] as NotificationChannel[]
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    addEmployee(form);
    setForm((prev) => ({ ...prev, name: '', email: '', phone: '', role: '' }));
  };

  const toggleChannel = (channel: NotificationChannel) => {
    setForm((prev) => {
      const exists = prev.notifyChannels.includes(channel);
      return {
        ...prev,
        notifyChannels: exists
          ? prev.notifyChannels.filter((item) => item !== channel)
          : [...prev.notifyChannels, channel]
      };
    });
  };

  return (
    <section className="panel" aria-labelledby="team-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 id="team-panel">Team roster</h2>
        <span className="badge">{employees.length} aligned</span>
      </header>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-grid two">
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
          <input
            className="input"
            placeholder="Role"
            value={form.role}
            onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
          />
        </div>
        <div className="form-grid two">
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          />
          <input
            className="input"
            placeholder="Phone"
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
          />
        </div>
        <div className="form-grid two">
          <input
            className="input"
            placeholder="Timezone"
            value={form.timezone}
            onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))}
          />
          <label style={{ display: 'grid', gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
            Daily capacity (hours)
            <input
              className="input"
              type="number"
              min={1}
              max={12}
              step={0.5}
              value={form.dailyCapacityHours}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  dailyCapacityHours: Number(event.target.value || 0)
                }))
              }
            />
          </label>
        </div>

        <fieldset style={{ border: 'none', display: 'grid', gap: 8 }}>
          <legend style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: 4 }}>
            Reminder channels
          </legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {channelOptions.map((option) => {
              const active = form.notifyChannels.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => toggleChannel(option.value)}
                  className="button button-outline"
                  style={{
                    padding: '6px 12px',
                    background: active ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                    borderColor: active ? 'rgba(56, 189, 248, 0.6)' : undefined,
                    color: 'inherit'
                  }}
                >
                  {option.icon}
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <button className="button" type="submit">
          <UserPlus size={18} />
          Add teammate
        </button>
      </form>

      <div className="list">
        {employees.map((employee) => (
          <article className="list-item" key={employee.id}>
            <header className="list-item-header">
              <div style={{ display: 'grid', gap: 2 }}>
                <strong>{employee.name}</strong>
                <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                  {employee.role || 'Unspecified role'} • {employee.timezone}
                </span>
              </div>
              <button
                className="button button-outline"
                type="button"
                onClick={() => removeEmployee(employee.id)}
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
              >
                Remove
              </button>
            </header>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.75rem' }}>
              {employee.email && <span className="tag">{employee.email}</span>}
              {employee.phone && <span className="tag">{employee.phone}</span>}
              <span className="tag">{employee.dailyCapacityHours}h capacity</span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {employee.notifyChannels.map((channel) => (
                <span className="badge" key={channel}>
                  {titleCase(channel)}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
