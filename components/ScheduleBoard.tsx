'use client';

import { differenceInMinutes, parseISO } from 'date-fns';
import { CalendarRange, Clock3 } from 'lucide-react';
import type { AgentRun, Employee, Meeting, Task } from '@/lib/types';
import { useSchedulerStore } from '@/store/useSchedulerStore';

export function ScheduleBoard() {
  const { employees, tasks, agentRuns, meetings, context } = useSchedulerStore((state) => ({
    employees: state.employees,
    tasks: state.tasks,
    agentRuns: state.agentRuns,
    meetings: state.meetings,
    context: state.context
  }));

  const latestRun = agentRuns.at(-1);

  return (
    <section className="panel" aria-labelledby="schedule-board">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 id="schedule-board">Timeline intelligence</h2>
        <span className="badge">
          <CalendarRange size={16} />
          {new Date(context.schedulingDate).toLocaleDateString()}
        </span>
      </header>

      <div className="schedule-grid">
        {employees.map((employee) => (
          <ScheduleRow
            key={employee.id}
            employee={employee}
            tasks={tasks}
            meetings={meetings}
            agentRun={latestRun ?? null}
            workdayStart={context.workdayStartHour}
            workdayEnd={context.workdayEndHour}
          />
        ))}
        {employees.length === 0 && (
          <div
            style={{
              border: '1px dashed rgba(148, 163, 184, 0.35)',
              borderRadius: 12,
              padding: 16,
              textAlign: 'center',
              fontSize: '0.82rem',
              opacity: 0.75
            }}
          >
            Add teammates to populate the AI timeline.
          </div>
        )}
      </div>
    </section>
  );
}

interface ScheduleRowProps {
  employee: Employee;
  tasks: Task[];
  meetings: Meeting[];
  agentRun: AgentRun | null;
  workdayStart: number;
  workdayEnd: number;
}

function ScheduleRow({
  employee,
  tasks,
  meetings,
  agentRun,
  workdayStart,
  workdayEnd
}: ScheduleRowProps) {
  const daySpan = workdayEnd - workdayStart;
  const buildBlock = (
    startIso: string,
    endIso: string,
    type: 'task' | 'meeting' | 'rescheduled',
    label: string
  ) => {
    const start = parseISO(startIso);
    const end = parseISO(endIso);
    const startHours = start.getHours() + start.getMinutes() / 60;
    const endHours = end.getHours() + end.getMinutes() / 60;
    const offset = ((startHours - workdayStart) / daySpan) * 100;
    const width = ((endHours - startHours) / daySpan) * 100;
    return (
      <div
        key={`${label}-${startIso}`}
        className={`timeline-block ${type}`}
        style={{ left: `${offset}%`, width: `${width}%` }}
      >
        {label}
      </div>
    );
  };

  const decisions = agentRun?.decisions.filter((decision) => decision.employeeId === employee.id);
  const reschedules = agentRun?.rescheduledTasks.filter(
    (decision) => decision.employeeId === employee.id
  );
  const meetingBlocks = meetings
    .filter((meeting) => meeting.participants.includes(employee.id))
    .map((meeting) => buildBlock(meeting.start, meeting.end, 'meeting', meeting.title));

  return (
    <article className="schedule-grid-row">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'grid', gap: 2 }}>
          <strong>{employee.name}</strong>
          <span style={{ fontSize: '0.75rem', opacity: 0.72 }}>
            {employee.role || 'Generalist'} • {employee.dailyCapacityHours}h capacity
          </span>
        </div>
        <span className="badge" style={{ fontSize: '0.72rem' }}>
          <Clock3 size={16} />
          {employee.notifyChannels.join(', ')}
        </span>
      </header>
      <div className="timeline">
        <div className="timeline-track">
          {meetingBlocks}
          {decisions?.map((decision) => {
            const task = tasks.find((item) => item.id === decision.taskId);
            return buildBlock(
              decision.plannedStart,
              decision.plannedEnd,
              'task',
              task?.title ?? 'Task'
            );
          })}
          {reschedules?.map((decision) => {
            const task = tasks.find((item) => item.id === decision.taskId);
            return buildBlock(
              decision.plannedStart,
              decision.plannedEnd,
              'rescheduled',
              `${task?.title ?? 'Task'} (new slot)`
            );
          })}
        </div>
        <div className="timeline-scale">
          {Array.from({ length: daySpan + 1 }, (_, index) => (
            <span key={index}>{`${workdayStart + index}:00`}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
