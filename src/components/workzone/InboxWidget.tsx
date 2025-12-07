import { Mail, Inbox } from 'lucide-react';
import { useState, useEffect } from 'react';
import { gumloop } from '../../services/gumloop';
import { GumloopEmail } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';

export const InboxWidget = () => {
  const [emails, setEmails] = useState<GumloopEmail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadEmails();
  }, []);

  const loadEmails = async () => {
    try {
      setIsLoading(true);
      const inbox = await gumloop.getInbox(5);
      setEmails(inbox);
    } catch (err) {
      setError('Failed to load emails');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Mail size={20} />
          Inbox
        </h2>
        <button
          onClick={loadEmails}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          Refresh
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="sm" text="Loading emails..." />
      ) : error ? (
        <div className="text-center py-8">
          <p className="text-red-400 mb-2">{error}</p>
          <button
            onClick={loadEmails}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Try Again
          </button>
        </div>
      ) : emails.length === 0 ? (
        <div className="text-center py-8">
          <Inbox className="mx-auto text-slate-600 mb-2" size={48} />
          <p className="text-slate-500">No emails</p>
        </div>
      ) : (
        <div className="space-y-2">
          {emails.map((email) => (
            <div
              key={email.id}
              className={`p-3 rounded-lg hover:bg-slate-750 transition-colors cursor-pointer ${
                email.isRead ? 'bg-slate-800' : 'bg-slate-800/50 border-l-2 border-blue-500'
              }`}
            >
              <div className="flex items-start justify-between mb-1">
                <p className={`text-sm flex-1 truncate ${email.isRead ? 'text-slate-400' : 'text-white font-medium'}`}>
                  {email.from}
                </p>
                <span className="text-xs text-slate-500 flex-shrink-0 ml-2">
                  {getTimeAgo(email.receivedAt)}
                </span>
              </div>
              <p className={`text-sm truncate ${email.isRead ? 'text-slate-500' : 'text-slate-300'}`}>
                {email.subject}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
