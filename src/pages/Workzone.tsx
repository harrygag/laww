import { PageLayout } from '../components/layout/PageLayout';
import { TasksWidget } from '../components/workzone/TasksWidget';
import { CalendarWidget } from '../components/workzone/CalendarWidget';
import { QuickActionsWidget } from '../components/workzone/QuickActionsWidget';
import { RecentCasesWidget } from '../components/workzone/RecentCasesWidget';
import { InboxWidget } from '../components/workzone/InboxWidget';
import { DeadlinesWidget } from '../components/workzone/DeadlinesWidget';

export const Workzone = () => {
  return (
    <PageLayout>
      <div className="p-8 bg-slate-950">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Workzone</h1>
          <p className="text-slate-400">Your law firm command center</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <QuickActionsWidget />
            <TasksWidget />
            <DeadlinesWidget />
          </div>

          {/* Middle Column */}
          <div className="space-y-6">
            <CalendarWidget />
            <RecentCasesWidget />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <InboxWidget />
          </div>
        </div>
      </div>
    </PageLayout>
  );
};
