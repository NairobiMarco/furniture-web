import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { formatDateTime } from '@/utils/format';
import { Button, EmptyState, PageHeader, Panel, SegmentedTabs } from '@/components/ui/Primitives';

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadNotificationCount } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Operational alerts covering low stock, high-value orders, refunds, payment webhooks, and review moderation."
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={unreadNotificationCount === 0}
            onClick={markAllNotificationsRead}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Read
          </Button>
        }
      />

      <SegmentedTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All Alerts', count: notifications.length },
          { value: 'unread', label: 'Unread', count: unreadNotificationCount },
        ]}
      />

      <Panel className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title="No unread alerts" description="You have reviewed all current operational notifications." />
        ) : (
          <ul className="divide-y divide-[#EFECE6]">
            {items.map((n) => (
              <li
                key={n.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.read ? 'bg-white' : 'bg-[#FAF9F6]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-[#78736B]">
                    <span className="font-medium text-[#5C402C]">{n.category}</span>
                    <span>·</span>
                    <span className="font-mono-num">{formatDateTime(n.createdAt)}</span>
                    {!n.read && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-[#1F1E1C]">Unread</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#1F1E1C]">{n.title}</p>
                  <p className="mt-0.5 text-xs text-[#59554F]">{n.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.actionPath && (
                    <Link
                      to={n.actionPath}
                      onClick={() => markNotificationRead(n.id)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D0C8BC] bg-white hover:bg-[#FAF9F6] text-[#1F1E1C] whitespace-nowrap"
                    >
                      Open
                    </Link>
                  )}
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>
                      Mark read
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
