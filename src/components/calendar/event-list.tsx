'use client';

import { useState, useEffect } from 'react';
import { getCalendarEventsForUser } from '@/services/firestore';
import type { CalendarEvent } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';

export function EventList() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchEvents() {
      if (!user) {
        setIsLoading(false);
        return;
      };
      try {
        setIsLoading(true);
        setError(null);
        const userEvents = await getCalendarEventsForUser(user.uid);
        
        userEvents.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

        setEvents(userEvents);
      } catch (e) {
        console.error('Failed to fetch events:', e);
        setError('Could not load your events. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvents();
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h3 className="mt-4 text-lg font-semibold">
          Oops! Something went wrong.
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }
  
  if (!user) {
     return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Please log in.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You need to be logged in to view your events.
        </p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No events yet.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Add your first event using the form.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <Card key={event.id} className="transition-shadow hover:shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span>{event.title}</span>
            </CardTitle>
            <CardDescription>
                {format(new Date(event.startTime), 'PPP')}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-between text-sm text-muted-foreground">
             <p>
                {format(new Date(event.startTime), 'p')} - {format(new Date(event.endTime), 'p')}
            </p>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
