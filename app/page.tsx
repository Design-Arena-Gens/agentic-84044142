'use client';

import { useMemo } from 'react';
import { PlayCircle } from 'lucide-react';
import { AgentSummary } from '@/components/AgentSummary';
import { TeamPanel } from '@/components/TeamPanel';
import { TaskPanel } from '@/components/TaskPanel';
import { MeetingPanel } from '@/components/MeetingPanel';
import { ScheduleBoard } from '@/components/ScheduleBoard';
import { NotificationPanel } from '@/components/NotificationPanel';
import { ReportPanel } from '@/components/ReportPanel';
import { useSchedulerStore } from '@/store/useSchedulerStore';

export default function Page() {
  const { runAgent, context, setContext, tasks, employees } = useSchedulerStore((state) => ({
    runAgent: state.runAgent,
    context: state.context,
    setContext: state.setContext,
    tasks: state.tasks,
    employees: state.employees
  }));

  const canRun = useMemo(() => tasks.length > 0 && employees.length > 0, [tasks, employees]);

  return (
    <main className="app-shell">
      <section className="left-column">
        <AgentSummary />
        <section className="panel">
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12
            }}
          >
            <h2>Planner controls</h2>
            <span className="badge">Working day</span>
          </header>
          <div className="form-grid two" style={{ marginBottom: 18 }}>
            <label style={{ display: 'grid', gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
              Date
              <input
                className="input"
                type="date"
                value={context.schedulingDate.slice(0, 10)}
                onChange={(event) =>
                  setContext({
                    schedulingDate: `${event.target.value}T${context.schedulingDate.slice(11)}`
                  })
                }
              />
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
              Buffer (mins)
              <input
                className="input"
                type="number"
                min={0}
                max={60}
                step={5}
                value={context.defaultBufferMinutes}
                onChange={(event) =>
                  setContext({ defaultBufferMinutes: Number(event.target.value || 0) })
                }
              />
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
              Start hour
              <input
                className="input"
                type="number"
                min={0}
                max={23}
                value={context.workdayStartHour}
                onChange={(event) =>
                  setContext({ workdayStartHour: Number(event.target.value || 0) })
                }
              />
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
              End hour
              <input
                className="input"
                type="number"
                min={0}
                max={23}
                value={context.workdayEndHour}
                onChange={(event) =>
                  setContext({ workdayEndHour: Number(event.target.value || 0) })
                }
              />
            </label>
          </div>
          <button
            className="button"
            type="button"
            onClick={() => runAgent()}
            disabled={!canRun}
            style={{
              opacity: canRun ? 1 : 0.5,
              cursor: canRun ? 'pointer' : 'not-allowed'
            }}
          >
            <PlayCircle size={20} />
            Run agent
          </button>
          {!canRun && (
            <p style={{ marginTop: 12, fontSize: '0.75rem', opacity: 0.7 }}>
              Add teammates and tasks to activate the agent.
            </p>
          )}
        </section>
        <NotificationPanel />
      </section>
      <section className="right-column">
        <TeamPanel />
        <TaskPanel />
        <MeetingPanel />
        <ScheduleBoard />
        <ReportPanel />
      </section>
    </main>
  );
}
