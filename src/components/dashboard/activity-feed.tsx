import { cn } from '@/lib/utils';
import { CheckCircle, Clock } from 'lucide-react';

const activities = [
  { time: '09:00 AM', title: 'Morning Standup Meeting', status: 'completed' },
  { time: '10:00 AM', title: 'Focus Work: Project Phoenix', status: 'upcoming' },
  { time: '12:30 PM', title: 'Lunch Break & Walk', status: 'upcoming' },
  { time: '02:00 PM', title: 'Design Review', status: 'upcoming' },
  { time: '04:00 PM', title: 'Hydration Reminder', status: 'upcoming' },
  { time: '05:00 PM', title: 'Wrap up workday', status: 'upcoming' },
];

export function ActivityFeed() {
  return (
    <div className="space-y-6">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-start gap-4">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
              activity.status === 'completed'
                ? 'bg-primary/20 text-primary'
                : 'bg-muted text-muted-foreground'
            )}
          >
            {activity.status === 'completed' ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
          <div className="flex-grow">
            <p className="font-medium">{activity.title}</p>
            <p className="text-sm text-muted-foreground">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
