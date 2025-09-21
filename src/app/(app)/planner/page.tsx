import { DailySchedule } from '@/components/planner/daily-schedule';

export default function PlannerPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          AI Smart Planner
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Your day, optimized. LifeFlow analyzes your calendar, tasks, and
          habits to create a balanced and productive schedule. You can edit or
          regenerate it at any time.
        </p>
      </div>
      <DailySchedule />
    </div>
  );
}
