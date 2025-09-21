'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, AlertCircle, Save } from 'lucide-react';
import { aiSmartPlanner } from '@/ai/flows/ai-smart-planner';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { saveSchedule } from '@/services/firestore';

export type ScheduleItem = {
  id?: string;
  time: string;
  title: string;
  type: 'event' | 'task' | 'break' | 'habit';
  duration: number; // in minutes
};

// Fallback plan in case the AI fails or the database is empty.
const fallbackPlan: ScheduleItem[] = [
    { time: "09:00", title: "Review Today's Plan", type: "task", duration: 15 },
    { time: "09:15", title: "Focus Work Session 1", type: "task", duration: 90 },
    { time: "10:45", title: "Hydration & Stretch Break", type: "break", duration: 15 },
    { time: "11:00", title: "Check Emails & Messages", type: "task", duration: 30 },
    { time: "11:30", title: "Focus Work Session 2", type: "task", duration: 60 },
    { time: "12:30", title: "Lunch Break", type: "break", duration: 60 },
    { time: "13:30", title: "Team Meeting", type: "event", duration: 45 },
    { time: "14:15", title: "Afternoon Walk", type: "habit", duration: 15 },
    { time: "14:30", title: "Focus Work Session 3", type: "task", duration: 90 },
    { time: "16:00", title: "Plan for tomorrow", type: "task", duration: 30 },
    { time: "16:30", title: "Wrap up and sign off", type: "task", duration: 30 },
];

export function DailySchedule() {
  const [plan, setPlan] = useState<ScheduleItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const generatePlan = async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await aiSmartPlanner({ userId: user.uid });
      
      let parsedResult;
      try {
        parsedResult = JSON.parse(result.dailyPlan);
      } catch (jsonError) {
        console.error("Failed to parse AI response:", jsonError);
        console.error("Invalid JSON string:", result.dailyPlan);
        throw new Error("AI returned an invalid plan format.");
      }

      const scheduleArray = Array.isArray(parsedResult?.dailyPlan) ? parsedResult.dailyPlan : parsedResult;

      if (!scheduleArray || !Array.isArray(scheduleArray) || scheduleArray.length === 0) {
        setPlan(fallbackPlan);
        toast({
            variant: 'default',
            title: 'Empty Plan',
            description: 'AI returned an empty plan. Displaying a sample schedule. Add some tasks or events!',
        });
      } else {
        setPlan(scheduleArray);
        toast({
            title: 'Plan Generated!',
            description: 'Your new daily schedule is ready.',
        });
      }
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
    if(user) {
      generatePlan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSaveSchedule = async () => {
    if (!user || !plan) return;
    setIsSaving(true);
    try {
      await saveSchedule(user.uid, plan);
      toast({
        title: 'Schedule Saved!',
        description: 'Your AI-generated schedule has been added to your tasks and calendar.',
      });
    } catch (error) {
      console.error('Failed to save schedule:', error);
      toast({
        variant: 'destructive',
        title: 'Error Saving Schedule',
        description: 'Could not save the schedule to your database.',
      });
    } finally {
      setIsSaving(false);
    }
  };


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
          {[...Array(7)].map((_, i) => (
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
          <CardDescription>A timeline of your day, powered by your data.</CardDescription>
        </div>
        <div className="flex gap-2">
            <Button onClick={handleSaveSchedule} disabled={isLoading || isSaving || !user || !plan}>
                {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Save className="mr-2 h-4 w-4" />
                )}
                Save Schedule
            </Button>
            <Button onClick={generatePlan} disabled={isLoading || isSaving || !user} variant="outline">
            {isLoading && !isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Wand2 className="mr-2 h-4 w-4" />
            )}
            Regenerate
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && <p className="mb-4 rounded-md bg-yellow-100 p-3 text-center text-sm text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200">{error}</p>}
        {renderPlan()}
      </CardContent>
    </Card>
  );
}
