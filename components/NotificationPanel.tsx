'use client';

import { format } from 'date-fns';
import { AlarmClock, BellRing, Mail, MessageSquare, SendHorizonal } from 'lucide-react';
import type { NotificationChannel } from '@/lib/types';
import { useSchedulerStore } from '@/store/useSchedulerStore';

const channelIcon: Record<NotificationChannel, React.ReactNode> = {
  email: <Mail size={16} />,
  sms: <SendHorizonal size={16} />,
  whatsapp: <MessageSquare size={16} />,
  slack: <BellRing size={16} />,
  alarm: <AlarmClock size={16} />
};

export function NotificationPanel() {
  const { reminders, employees } = useSchedulerStore((state) => ({
    reminders: state.reminders,
    employees: state.employees
  }));

  return (
    <section className="panel" aria-labelledby="reminder-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 id="reminder-panel">Reminder queue</h2>
        <span className="badge">{reminders.length} scheduled</span>
      </header>

      <div className="list">
        {reminders.map((reminder) => {
          const employee = employees.find((member) => member.id === reminder.employeeId);
          return (
            <article className="list-item" key={reminder.id}>
              <header className="list-item-header">
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge">{channelIcon[reminder.channel]}</span>
                  <strong style={{ fontSize: '0.9rem' }}>{employee?.name ?? reminder.employeeId}</strong>
                </div>
                <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                  {format(new Date(reminder.sendAt), 'HH:mm')}
                </span>
              </header>
              <p style={{ fontSize: '0.82rem', opacity: 0.8 }}>{reminder.message}</p>
              <footer style={{ fontSize: '0.72rem', opacity: 0.65 }}>
                Delivery via {reminder.channel.toUpperCase()}
              </footer>
            </article>
          );
        })}
        {reminders.length === 0 && (
          <div
            style={{
              border: '1px dashed rgba(56, 189, 248, 0.4)',
              borderRadius: 12,
              padding: 16,
              textAlign: 'center',
              fontSize: '0.82rem',
              opacity: 0.7
            }}
          >
            Once the agent runs, reminders for tasks, WhatsApp nudges, and email digests appear
            here.
          </div>
        )}
      </div>
    </section>
  );
}
