'use client';

import { cn } from '@/lib/utils';
import { CheckCircle, Clock, Calendar, AlertCircle } from 'lucide-react';
import { getTasksForUser, getCalendarEventsForUser } from '@/services/firestore';
import { useState, useEffect } from 'react';
import type { Task, CalendarEvent } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';

type Activity = (Task | CalendarEvent) & { type: 'task' | 'event' };

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchActivities() {
      if (!user) return;
      try {
        setIsLoading(true);
        const tasks = await getTasksForUser(user.uid);
        const events = await getCalendarEventsForUser(user.uid);
        
        const combined: Activity[] = [
          ...tasks.map(t => ({ ...t, type: 'task' as const })),
          ...events.map(e => ({ ...e, type: 'event' as const })),
        ];

        combined.sort((a, b) => {
          const timeA = a.type === 'task' ? a.dueDate : a.startTime;
          const timeB = b.type === 'task' ? b.dueDate : b.startTime;
          return new Date(timeA).getTime() - new Date(timeB).getTime();
        });

        setActivities(combined);
      } catch (e) {
        console.error("Failed to fetch activities:", e);
        setError("Could not load your activities. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchActivities();
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (error) {
     return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h3 className="mt-4 text-lg font-semibold">Oops! Something went wrong.</h3>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      );
  }

  if (activities.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No activities for today.</h3>
          <p className="mt-2 text-sm text-muted-foreground">Add some tasks or events to get started!</p>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      {activities.map((activity) => {
        const isCompleted = 'completed' in activity && activity.completed;
        const Icon = activity.type === 'task' ? (isCompleted ? CheckCircle : Clock) : Calendar;
        const time = 'startTime' in activity ? format(new Date(activity.startTime), 'p') : format(new Date(activity.dueDate), 'p');

        return (
          <div key={activity.id} className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                isCompleted
                  ? 'bg-primary/20 text-primary'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-grow">
              <p className={cn("font-medium", isCompleted && "line-through text-muted-foreground")}>{activity.title}</p>
              <p className="text-sm text-muted-foreground">{time}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
