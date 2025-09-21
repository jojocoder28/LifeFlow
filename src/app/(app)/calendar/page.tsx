'use client';

import { useState } from 'react';
import { AddEventForm } from '@/components/calendar/add-event-form';
import { EventList } from '@/components/calendar/event-list';
import { Separator } from '@/components/ui/separator';

export default function CalendarPage() {
  // This state is used to trigger a refresh of the event list
  const [eventVersion, setEventVersion] = useState(0);

  const onEventAdded = () => {
    setEventVersion((v) => v + 1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Manage Calendar Events
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Add, edit, and organize your events. The AI Planner will use
          these to build your daily schedule.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <AddEventForm onEventAdded={onEventAdded} />
        </div>
        <div className="lg:col-span-3">
            <h2 className="mb-4 text-xl font-semibold">Your Events</h2>
            <Separator className="mb-6"/>
            <EventList key={eventVersion} />
        </div>
      </div>
    </div>
  );
}
