'use client';

import { CalendarCheck, CalendarDays, RefreshCcw, Sparkles } from 'lucide-react';
import { useSchedulerStore } from '@/store/useSchedulerStore';

export function AgentSummary() {
  const { agentRuns, lastNarrative, employees, tasks, context } = useSchedulerStore(
    (state) => ({
      agentRuns: state.agentRuns,
      lastNarrative: state.lastNarrative,
      employees: state.employees,
      tasks: state.tasks,
      context: state.context
    })
  );

  const latestRun = agentRuns.at(-1);

  return (
    <section className="panel" aria-labelledby="agent-summary">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="badge" style={{ background: 'rgba(56, 189, 248, 0.18)' }}>
            <Sparkles size={16} /> Agent Online
          </span>
          <h2 id="agent-summary" style={{ margin: 0 }}>
            Daily Orchestration
          </h2>
        </div>
        <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
          {new Date(context.schedulingDate).toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          })}
        </span>
      </header>

      <div style={{ display: 'grid', gap: 16, marginTop: 18 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 12
          }}
        >
          <SummaryTile
            icon={<CalendarDays size={18} />}
            label="Assignments"
            value={latestRun?.decisions.length ?? 0}
            tone="accent"
          />
          <SummaryTile
            icon={<RefreshCcw size={18} />}
            label="Rescheduled"
            value={latestRun?.rescheduledTasks.length ?? 0}
            tone="warning"
          />
          <SummaryTile
            icon={<CalendarCheck size={18} />}
            label="Team Load"
            value={`${tasks.filter((task) => task.status !== 'completed').length} tasks`}
            tone="subtle"
          />
        </div>
        <div
          style={{
            borderRadius: 12,
            border: '1px solid rgba(148, 163, 184, 0.3)',
            background: 'rgba(15,23,42,0.45)',
            padding: 16,
            display: 'grid',
            gap: 10
          }}
        >
          <header
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <strong style={{ fontSize: '0.95rem' }}>Narrative</strong>
            <span style={{ fontSize: '0.75rem', opacity: 0.65 }}>
              {latestRun
                ? `Updated ${new Date(latestRun.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`
                : 'Awaiting first plan'}
            </span>
          </header>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.6, whiteSpace: 'pre-wrap', opacity: 0.86 }}>
            {lastNarrative ??
              `Provide tasks and team members, then hit "Run agent" to generate a coordinated plan that balances capacity, priorities, and deadlines.`}
          </p>
        </div>
        <footer style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.78rem' }}>
          <span className="badge">
            {employees.length} teammates onboarded
          </span>
          <span className="badge">
            {agentRuns.length} agent runs today
          </span>
        </footer>
      </div>
    </section>
  );
}

interface SummaryTileProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: 'accent' | 'warning' | 'subtle';
}

function SummaryTile({ icon, label, value, tone }: SummaryTileProps) {
  const palette: Record<SummaryTileProps['tone'], { bg: string; fg: string }> = {
    accent: { bg: 'rgba(56, 189, 248, 0.12)', fg: '#bae6fd' },
    warning: { bg: 'rgba(250, 204, 21, 0.12)', fg: '#fef08a' },
    subtle: { bg: 'rgba(148, 163, 184, 0.12)', fg: '#cbd5f5' }
  };
  return (
    <article
      style={{
        display: 'grid',
        gap: 6,
        padding: 14,
        borderRadius: 10,
        background: palette[tone].bg,
        border: '1px solid rgba(148, 163, 184, 0.22)'
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: 0.75 }}>
        {icon}
        <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </span>
      <strong style={{ fontSize: '1.2rem', color: palette[tone].fg }}>{value}</strong>
    </article>
  );
}
