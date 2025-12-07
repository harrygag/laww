import { Calendar, Clock } from 'lucide-react';
import { useState } from 'react';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
}

export const CalendarWidget = () => {
  const [events] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Deposition - Smith v. Jones',
      start: new Date(Date.now() + 3 * 60 * 60 * 1000),
      end: new Date(Date.now() + 5 * 60 * 60 * 1000),
      location: 'Conference Room A',
    },
    {
      id: '2',
      title: 'Client Meeting',
      start: new Date(Date.now() + 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000),
      end: new Date(Date.now() + 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000),
      location: 'Office',
    },
  ]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Calendar size={20} />
          Calendar
        </h2>
        <button className="text-sm text-blue-400 hover:text-blue-300">
          View All
        </button>
      </div>

      <div className="space-y-3">
        {events.map((event) => (
          <div
            key={event.id}
            className="p-4 bg-slate-800 rounded-lg border-l-4 border-blue-500"
          >
            <p className="text-white font-medium mb-2">{event.title}</p>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock size={14} />
              <span>{formatTime(event.start)} - {formatTime(event.end)}</span>
            </div>
            {event.location && (
              <p className="text-xs text-slate-500 mt-1">{event.location}</p>
            )}
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <p className="text-center text-slate-500 py-8">No upcoming events</p>
      )}
    </div>
  );
};
