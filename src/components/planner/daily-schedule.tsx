'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, AlertCircle } from 'lucide-react';
import { aiSmartPlanner, AISmartPlannerInput } from '@/ai/flows/ai-smart-planner';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type ScheduleItem = {
  time: string;
  title: string;
  type: 'event' | 'task' | 'break' | 'habit';
  duration: number; // in minutes
};

const mockInput: AISmartPlannerInput = {
  calendarEvents: JSON.stringify([
    { id: '1', title: 'Team Standup', startTime: '2023-10-27T09:00:00', endTime: '2023-10-27T09:30:00' },
    { id: '2', title: 'Design Sync', startTime: '2023-10-27T14:00:00', endTime: '2023-10-27T15:00:00' },
  ]),
  tasks: JSON.stringify([
    { id: 't1', title: 'Finish Q3 report', estimatedTime: 120, priority: 'high' },
    { id: 't2', title: 'Review PRs', estimatedTime: 45, priority: 'medium' },
    { id: 't3', title: 'Draft project proposal', estimatedTime: 90, priority: 'high' },
  ]),
  habits: JSON.stringify([
    { id: 'h1', name: 'Hydrate', frequency: 'hourly' },
    { id: 'h2', name: 'Short walk', frequency: 'every 2 hours' },
  ]),
  userPreferences: JSON.stringify({
    workHours: { start: '09:00', end: '17:30' },
    lunchBreak: '12:30',
  }),
};

const fallbackPlan: ScheduleItem[] = [
    { time: "09:00", title: "Team Standup", type: "event", duration: 30 },
    { time: "09:30", title: "Focus Work: Finish Q3 report", type: "task", duration: 90 },
    { time: "11:00", title: "Hydration & Stretch Break", type: "break", duration: 10 },
    { time: "11:10", title: "Focus Work: Draft project proposal", type: "task", duration: 80 },
    { time: "12:30", title: "Lunch Break", type: "break", duration: 60 },
    { time: "13:30", title: "Review PRs", type: "task", duration: 30 },
    { time: "14:00", title: "Design Sync", type: "event", duration: 60 },
    { time: "15:00", title: "Afternoon Walk", type: "habit", duration: 15 },
    { time: "15:15", title: "Plan for tomorrow", type: "task", duration: 45 },
    { time: "17:00", title: "Wrap up and sign off", type: "task", duration: 30 },
];

export function DailySchedule() {
  const [plan, setPlan] = useState<ScheduleItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const generatePlan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await aiSmartPlanner(mockInput);
      const parsedPlan = JSON.parse(result.dailyPlan);
      setPlan(parsedPlan);
      toast({
        title: 'Plan Generated!',
        description: 'Your new daily schedule is ready.',
      });
    } catch (e) {
      console.error('Failed to generate plan:', e);
      setError('The AI failed to generate a plan. Displaying a sample schedule.');
      setPlan(fallbackPlan);
      toast({
        variant: 'destructive',
        title: 'Error Generating Plan',
        description: 'There was an issue with the AI. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generatePlan();
  }, []);

  const typeToColor: Record<ScheduleItem['type'], string> = {
    event: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:border-purple-800',
    task: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800',
    break: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-800',
    habit: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-800',
  };

  const renderPlan = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      );
    }

    if (error && !plan) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h3 className="mt-4 text-lg font-semibold">Oops! Something went wrong.</h3>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      );
    }
    
    if (!plan) return null;

    return (
      <div className="space-y-1">
        {plan.map((item, index) => (
          <div key={index} className="flex items-stretch gap-4">
            <div className="flex w-20 flex-col items-end pt-1">
                <p className="text-sm font-semibold">{item.time}</p>
            </div>
            <div className="relative">
                <div className="h-full w-px bg-border"></div>
                <div className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-background bg-primary"></div>
            </div>
            <div className="flex-1 pb-6">
                <p className="font-semibold">{item.title}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{item.duration} min</span>
                  <Separator orientation="vertical" className="h-4"/>
                  <Badge variant="outline" className={typeToColor[item.type]}>
                    {item.type}
                  </Badge>
                </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Today's Schedule</CardTitle>
          <CardDescription>A timeline of your day.</CardDescription>
        </div>
        <Button onClick={generatePlan} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Regenerate
        </Button>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 rounded-md bg-yellow-100 p-3 text-center text-sm text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200">{error}</p>}
        {renderPlan()}
      </CardContent>
    </Card>
  );
}
