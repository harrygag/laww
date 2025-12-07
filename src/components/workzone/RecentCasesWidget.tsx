import { Briefcase, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Case } from '../../types';

export const RecentCasesWidget = () => {
  const navigate = useNavigate();
  const [recentCases] = useState<Case[]>([
    {
      id: '1',
      userId: 'user-1',
      name: 'Smith v. Jones',
      caseNumber: 'PI-2024-001',
      type: 'dog_bite',
      status: 'discovery',
      incidentDate: new Date('2024-01-15'),
      solDeadline: new Date('2026-01-15'),
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date(),
      themeColor: '#3b82f6',
    },
    {
      id: '2',
      userId: 'user-1',
      name: 'Johnson Auto Accident',
      caseNumber: 'PI-2024-002',
      type: 'auto_accident',
      status: 'active',
      incidentDate: new Date('2024-02-20'),
      solDeadline: new Date('2026-02-20'),
      createdAt: new Date('2024-02-25'),
      updatedAt: new Date(),
      themeColor: '#10b981',
    },
    {
      id: '3',
      userId: 'user-1',
      name: 'Martinez Slip & Fall',
      caseNumber: 'PI-2024-003',
      type: 'slip_fall',
      status: 'mediation',
      incidentDate: new Date('2024-01-10'),
      solDeadline: new Date('2026-01-10'),
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date(),
      themeColor: '#f59e0b',
    },
  ]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      intake: 'bg-slate-500/10 text-slate-400',
      active: 'bg-green-500/10 text-green-400',
      discovery: 'bg-blue-500/10 text-blue-400',
      mediation: 'bg-yellow-500/10 text-yellow-400',
      trial_prep: 'bg-orange-500/10 text-orange-400',
      trial: 'bg-red-500/10 text-red-400',
      settled: 'bg-emerald-500/10 text-emerald-400',
      closed: 'bg-slate-500/10 text-slate-400',
    };
    return colors[status] || colors.active;
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Briefcase size={20} />
          Recent Cases
        </h2>
        <button
          onClick={() => navigate('/cases')}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          View All
        </button>
      </div>

      <div className="space-y-2">
        {recentCases.map((caseItem) => (
          <button
            key={caseItem.id}
            onClick={() => navigate(`/cases/${caseItem.id}`)}
            className="w-full p-4 bg-slate-800 rounded-lg hover:bg-slate-750 transition-colors text-left group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: caseItem.themeColor }}
                  />
                  <p className="text-white font-medium truncate">{caseItem.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{caseItem.caseNumber}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(caseItem.status)}`}>
                    {caseItem.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <ChevronRight
                className="text-slate-500 group-hover:text-slate-300 transition-colors flex-shrink-0"
                size={20}
              />
            </div>
          </button>
        ))}
      </div>

      {recentCases.length === 0 && (
        <p className="text-center text-slate-500 py-8">No recent cases</p>
      )}
    </div>
  );
};
