import {
  FilePlus,
  Mail,
  FileText,
  Calendar,
  FileSearch,
  Scale
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QuickAction {
  icon: React.ElementType;
  label: string;
  color: string;
  onClick: () => void;
}

export const QuickActionsWidget = () => {
  const navigate = useNavigate();

  const actions: QuickAction[] = [
    {
      icon: FilePlus,
      label: 'New Case',
      color: 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20',
      onClick: () => navigate('/cases/new'),
    },
    {
      icon: Mail,
      label: 'Compose Email',
      color: 'bg-green-500/10 text-green-400 hover:bg-green-500/20',
      onClick: () => console.log('Compose email'),
    },
    {
      icon: FileText,
      label: 'Draft Letter',
      color: 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20',
      onClick: () => console.log('Draft letter'),
    },
    {
      icon: Calendar,
      label: 'Schedule Event',
      color: 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20',
      onClick: () => console.log('Schedule event'),
    },
    {
      icon: FileSearch,
      label: 'Search Docs',
      color: 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20',
      onClick: () => navigate('/documents'),
    },
    {
      icon: Scale,
      label: 'HIPAA Zone',
      color: 'bg-red-500/10 text-red-400 hover:bg-red-500/20',
      onClick: () => navigate('/hipaa-zone'),
    },
  ];

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.onClick}
              className={`p-4 rounded-lg transition-colors ${action.color}`}
            >
              <Icon size={24} className="mx-auto mb-2" />
              <p className="text-xs font-medium text-center">{action.label}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
