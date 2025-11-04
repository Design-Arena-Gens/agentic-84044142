'use client';

import { FormEvent, useMemo, useState } from 'react';
import { CalendarDays, ChevronRight, ClipboardList, Clock, Trash } from 'lucide-react';
import type { Employee, Task } from '@/lib/types';
import { titleCase } from '@/lib/utils';
import { useSchedulerStore } from '@/store/useSchedulerStore';

const priorityPalette: Record<Task['priority'], string> = {
  critical: 'priority-critical',
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low'
};

export function TaskPanel() {
  const { tasks, employees, addTask, removeTask, updateTaskStatus } = useSchedulerStore(
    (state) => ({
      tasks: state.tasks,
      employees: state.employees,
      addTask: state.addTask,
      removeTask: state.removeTask,
      updateTaskStatus: state.updateTaskStatus
    })
  );

  const [form, setForm] = useState({
    title: '',
    description: '',
    estimatedHours: 1.5,
    dueDate: new Date().toISOString().slice(0, 16),
    priority: 'medium' as Task['priority'],
    tags: ''
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) return;

    addTask({
      title: form.title,
      description: form.description,
      estimatedHours: Number(form.estimatedHours),
      dueDate: form.dueDate,
      priority: form.priority,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    });

    setForm((prev) => ({
      ...prev,
      title: '',
      description: '',
      tags: '',
      estimatedHours: 1.5
    }));
  };

  const groupedTasks = useMemo(() => {
    const groups: Record<Task['status'], Task[]> = {
      pending: [],
      in_progress: [],
      completed: []
    };
    tasks.forEach((task) => groups[task.status].push(task));
    return groups;
  }, [tasks]);

  return (
    <section className="panel" aria-labelledby="task-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2 id="task-panel">Daily workload</h2>
        <span className="badge">{tasks.length} tasks tracked</span>
      </header>

      <form onSubmit={handleSubmit} className="form-grid" style={{ marginBottom: 16 }}>
        <input
          className="input"
          placeholder="Task title"
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          required
        />
        <textarea
          className="input"
          placeholder="Context or instructions for the agent"
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          rows={3}
        />
        <div className="form-grid two">
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            Estimate (hours)
            <input
              className="input"
              type="number"
              min={0.25}
              step={0.25}
              value={form.estimatedHours}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, estimatedHours: Number(event.target.value || 0) }))
              }
            />
          </label>
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            Due
            <input
              className="input"
              type="datetime-local"
              value={form.dueDate}
              onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))}
            />
          </label>
        </div>
        <div className="form-grid two">
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            Priority
            <select
              className="input"
              value={form.priority}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, priority: event.target.value as Task['priority'] }))
              }
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label style={{ fontSize: '0.78rem', opacity: 0.85 }}>
            Tags (comma separated)
            <input
              className="input"
              placeholder="Clients, projects, squads..."
              value={form.tags}
              onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
            />
          </label>
        </div>
        <button className="button" type="submit">
          <ClipboardList size={18} />
          Add task
        </button>
      </form>

      <div style={{ display: 'grid', gap: 16 }}>
        {(['pending', 'in_progress', 'completed'] as Task['status'][]).map((status) => (
          <TaskColumn
            key={status}
            status={status}
            tasks={groupedTasks[status]}
            employees={employees}
            onStatusChange={updateTaskStatus}
            onRemove={removeTask}
          />
        ))}
      </div>
    </section>
  );
}

interface TaskColumnProps {
  status: Task['status'];
  tasks: Task[];
  employees: Employee[];
  onStatusChange: (id: string, status: Task['status']) => void;
  onRemove: (id: string) => void;
}

function TaskColumn({ status, tasks, employees, onStatusChange, onRemove }: TaskColumnProps) {
  const titleMap: Record<Task['status'], string> = {
    pending: 'Backlog',
    in_progress: 'In motion',
    completed: 'Completed'
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: '0.9rem' }}>{titleMap[status]}</strong>
        <span className="badge">{tasks.length}</span>
      </header>
      <div className="list">
        {tasks.map((task) => (
          <article className="list-item" key={task.id}>
            <header className="list-item-header">
              <div style={{ display: 'grid', gap: 4 }}>
                <strong>{task.title}</strong>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: '0.75rem' }}>
                  <span className={`badge ${priorityPalette[task.priority]}`}>
                    {titleCase(task.priority)}
                  </span>
                  <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                    <Clock size={14} /> {task.estimatedHours}h
                  </span>
                  <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                    <CalendarDays size={14} />{' '}
                    {new Date(task.dueDate).toLocaleString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
              <button
                className="button button-outline"
                type="button"
                onClick={() => onRemove(task.id)}
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
              >
                <Trash size={16} />
              </button>
            </header>
            {task.description && (
              <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>{task.description}</p>
            )}
            <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {task.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
                {task.assignedTo && (
                  <span className="tag">
                    {employees.find((employee) => employee.id === task.assignedTo)?.name ??
                      'Unassigned'}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {status !== 'pending' && (
                  <button
                    className="button button-outline"
                    type="button"
                    onClick={() => onStatusChange(task.id, 'pending')}
                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  >
                    Move back
                  </button>
                )}
                {status === 'pending' && (
                  <button
                    className="button button-outline"
                    type="button"
                    onClick={() => onStatusChange(task.id, 'in_progress')}
                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  >
                    Start
                  </button>
                )}
                {status === 'in_progress' && (
                  <button
                    className="button"
                    type="button"
                    onClick={() => onStatusChange(task.id, 'completed')}
                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  >
                    <ChevronRight size={16} />
                    Complete
                  </button>
                )}
              </div>
            </footer>
          </article>
        ))}
        {tasks.length === 0 && (
          <div
            style={{
              border: '1px dashed rgba(148, 163, 184, 0.35)',
              borderRadius: 12,
              padding: 16,
              textAlign: 'center',
              fontSize: '0.82rem',
              opacity: 0.7
            }}
          >
            Nothing here yet. Tasks in this column will show up as the agent assigns them.
          </div>
        )}
      </div>
    </div>
  );
}
