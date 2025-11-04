import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AgentRun,
  Employee,
  Meeting,
  ReminderRequest,
  ScheduleContext,
  Task
} from '@/lib/types';
import {
  computeReminderRequests,
  describeAgentRun,
  generateAgentRun,
  insertUrgentMeeting
} from '@/lib/scheduler';
import { createId } from '@/lib/utils';

interface SchedulerState {
  employees: Employee[];
  tasks: Task[];
  meetings: Meeting[];
  agentRuns: AgentRun[];
  reminders: ReminderRequest[];
  context: ScheduleContext;
  lastNarrative?: string;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, update: Partial<Employee>) => void;
  removeEmployee: (id: string) => void;
  setContext: (context: Partial<ScheduleContext>) => void;
  addTask: (task: Omit<Task, 'id' | 'status'>) => void;
  updateTask: (id: string, update: Partial<Task>) => void;
  removeTask: (id: string) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;
  addMeeting: (meeting: Omit<Meeting, 'id'>, urgent?: boolean) => void;
  runAgent: () => void;
}

const defaultState = (): SchedulerState => ({
  employees: [],
  tasks: [],
  meetings: [],
  agentRuns: [],
  reminders: [],
  context: {
    schedulingDate: new Date().toISOString(),
    workdayStartHour: 9,
    workdayEndHour: 18,
    defaultBufferMinutes: 15
  },
  addEmployee: () => void 0,
  updateEmployee: () => void 0,
  removeEmployee: () => void 0,
  setContext: () => void 0,
  addTask: () => void 0,
  updateTask: () => void 0,
  removeTask: () => void 0,
  updateTaskStatus: () => void 0,
  addMeeting: () => void 0,
  runAgent: () => void 0
});

export const useSchedulerStore = create<SchedulerState>()(
  persist(
    (set, get) => ({
      ...defaultState(),
      addEmployee: (employee) =>
        set((state) => ({
          employees: [...state.employees, { ...employee, id: createId() }]
        })),
      updateEmployee: (id, update) =>
        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id ? { ...employee, ...update } : employee
          )
        })),
      removeEmployee: (id) =>
        set((state) => ({
          employees: state.employees.filter((employee) => employee.id !== id)
        })),
      setContext: (context) =>
        set((state) => ({
          context: { ...state.context, ...context }
        })),
      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...task,
              id: createId(),
              status: 'pending'
            }
          ]
        })),
      updateTask: (id, update) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id ? { ...task, ...update } : task))
        })),
      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id)
        })),
      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id ? { ...task, status } : task))
        })),
      addMeeting: (meeting, urgent = false) => {
        const newMeeting: Meeting = { ...meeting, id: createId() };
        const state = get();
        const updatedMeetings = [...state.meetings, newMeeting];
        if (urgent && state.agentRuns.length > 0) {
          const context = state.context;
          const lastRun = state.agentRuns[state.agentRuns.length - 1];
          // Build timelines from last known assignments
          const timelines = state.employees.map((employee) => ({
            employee,
            entries: [
              ...lastRun.decisions
                .filter((decision) => decision.employeeId === employee.id)
                .map((decision) => ({
                  kind: 'task' as const,
                  taskId: decision.taskId,
                  start: decision.plannedStart,
                  end: decision.plannedEnd
                }))
            ]
          }));
          insertUrgentMeeting(
            newMeeting,
            lastRun,
            timelines,
            state.tasks,
            context
          );
          const reminders = computeReminderRequests(lastRun, state.employees, state.tasks);
          const narrative = describeAgentRun(lastRun, state.tasks, state.employees);
          set({
            meetings: updatedMeetings,
            agentRuns: [...state.agentRuns.slice(0, -1), lastRun],
            reminders,
            lastNarrative: narrative
          });
        } else {
          set((state) => ({
            meetings: updatedMeetings
          }));
        }
      },
      runAgent: () => {
        const state = get();
        const agentRun = generateAgentRun(
          state.tasks,
          state.employees,
          state.meetings,
          state.context
        );
        const reminders = computeReminderRequests(agentRun, state.employees, state.tasks);
        const narrative = describeAgentRun(agentRun, state.tasks, state.employees);
        set({
          agentRuns: [...state.agentRuns, agentRun],
          reminders,
          lastNarrative: narrative
        });
      }
    }),
    {
      name: 'agentic-scheduler-state'
    }
  )
);
