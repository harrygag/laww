import { AlertCircle, Clock } from 'lucide-react';
import { useState } from 'react';

interface Deadline {
  id: string;
  title: string;
  caseNumber: string;
  dueDate: Date;
  priority: 'high' | 'medium' | 'low';
}

export const DeadlinesWidget = () => {
  const [deadlines] = useState<Deadline[]>([
    {
      id: '1',
      title: 'Statute of Limitations',
      caseNumber: 'PI-2024-001',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      priority: 'high',
    },
    {
      id: '2',
      title: 'Discovery Response Due',
      caseNumber: 'PI-2024-003',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      priority: 'medium',
    },
    {
      id: '3',
      title: 'Mediation Deadline',
      caseNumber: 'PI-2024-002',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      priority: 'medium',
    },
  ]);

  const getDaysUntil = (date: Date) => {
    const days = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: 'border-red-500 bg-red-500/10',
      medium: 'border-yellow-500 bg-yellow-500/10',
      low: 'border-blue-500 bg-blue-500/10',
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <AlertCircle size={20} className="text-red-400" />
        Upcoming Deadlines
      </h2>

      <div className="space-y-3">
        {deadlines.map((deadline) => (
          <div
            key={deadline.id}
            className={`p-3 rounded-lg border-l-4 ${getPriorityColor(deadline.priority)}`}
          >
            <p className="text-white text-sm font-medium mb-1">{deadline.title}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{deadline.caseNumber}</span>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Clock size={12} />
                <span>{getDaysUntil(deadline.dueDate)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {deadlines.length === 0 && (
        <p className="text-center text-slate-500 py-8">No upcoming deadlines</p>
      )}
    </div>
  );
};
