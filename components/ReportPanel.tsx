'use client';

import { format } from 'date-fns';
import { Download, NotebookPen } from 'lucide-react';
import { useMemo } from 'react';
import type { AgentRun, Task } from '@/lib/types';
import { useSchedulerStore } from '@/store/useSchedulerStore';

export function ReportPanel() {
  const { agentRuns, tasks } = useSchedulerStore((state) => ({
    agentRuns: state.agentRuns,
    tasks: state.tasks
  }));

  const report = useMemo(() => buildReport(agentRuns.at(-1) ?? null, tasks), [agentRuns, tasks]);

  const downloadReport = () => {
    const blob = new Blob([report.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agent-report-${format(new Date(), 'yyyyMMdd-HHmm')}.txt`;
    document.body.appendChild(link);
    link.click();
    URL.revokeObjectURL(url);
    link.remove();
  };

  return (
    <section className="panel" aria-labelledby="report-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <NotebookPen size={18} />
          <h2 id="report-panel" style={{ margin: 0 }}>
            Daily wrap-up
          </h2>
        </div>
        <button className="button button-outline" type="button" onClick={downloadReport}>
          <Download size={16} />
          Export
        </button>
      </header>
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.45)',
          borderRadius: 12,
          border: '1px solid rgba(148, 163, 184, 0.3)',
          padding: 16,
          fontSize: '0.82rem',
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          minHeight: 160
        }}
      >
        {report.text}
      </div>
    </section>
  );
}

const buildReport = (agentRun: AgentRun | null, tasks: Task[]) => {
  if (!agentRun) {
    return {
      text: 'The agent has not generated a plan yet. Capture tasks, run the agent, and this space will summarize accomplishments, delays, and risks for the day.'
    };
  }

  const completed = tasks.filter((task) => task.status === 'completed');
  const inProgress = tasks.filter((task) => task.status === 'in_progress');
  const pending = tasks.filter((task) => task.status === 'pending');

  const lines = [
    `Report generated ${format(new Date(agentRun.timestamp), 'PPpp')}`,
    '',
    `Assignments executed: ${agentRun.decisions.length}`,
    `Reschedules: ${agentRun.rescheduledTasks.length}`,
    `Outstanding alerts: ${agentRun.alerts.length}`,
    '',
    'Task status:',
    `• Completed (${completed.length}): ${completed.slice(0, 5).map((task) => task.title).join(', ')}`,
    `• In progress (${inProgress.length}): ${inProgress
      .slice(0, 5)
      .map((task) => task.title)
      .join(', ')}`,
    `• Pending (${pending.length}): ${pending.slice(0, 5).map((task) => task.title).join(', ')}`,
    '',
    'Alerts:',
    agentRun.alerts.length
      ? agentRun.alerts.map((alert) => `• ${alert}`).join('\n')
      : '• None',
    '',
    'Next actions:',
    '• Review pending tasks above and adjust priorities for tomorrow',
    '• Confirm reminder channels are aligned with individual preferences',
    '• Close the loop on any alerts before day-end'
  ];

  return { text: lines.join('\n') };
};
