import { CheckCircle2, Circle } from 'lucide-react';
import { useState } from 'react';

interface Task {
  id: string;
  title: string;
  caseNumber: string;
  dueDate: Date;
  completed: boolean;
}

export const TasksWidget = () => {
  const [tasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Review discovery documents',
      caseNumber: 'PI-2024-001',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      completed: false,
    },
    {
      id: '2',
      title: 'Draft settlement demand',
      caseNumber: 'PI-2024-003',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      completed: false,
    },
    {
      id: '3',
      title: 'Client intake call',
      caseNumber: 'New',
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      completed: false,
    },
  ]);

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-white mb-4">Tasks</h2>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex items-start gap-3 p-3 bg-slate-800 rounded-lg hover:bg-slate-750 transition-colors"
          >
            {task.completed ? (
              <CheckCircle2 className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
            ) : (
              <Circle className="text-slate-500 flex-shrink-0 mt-0.5" size={20} />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium">{task.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-400">{task.caseNumber}</span>
                <span className="text-xs text-slate-600">•</span>
                <span className="text-xs text-slate-400">
                  Due {task.dueDate.toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <p className="text-center text-slate-500 py-8">No tasks</p>
      )}
    </div>
  );
};
