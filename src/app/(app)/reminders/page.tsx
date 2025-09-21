import { ReminderCard } from '@/components/reminders/reminder-card';

export default function RemindersPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Contextual Reminders
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          LifeFlow's AI detects when you might need a nudge. Instead of fixed
          alarms, you get smart reminders based on your habits and activities.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:max-w-4xl">
        <ReminderCard />
        <ReminderCard isBreakReminder />
      </div>
    </div>
  );
}
