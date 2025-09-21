'use client';

import { useState, useEffect } from 'react';
import { getTasksForUser } from '@/services/firestore';
import type { Task } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, ClipboardList, Flag, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchTasks() {
      if (!user) {
        setIsLoading(false);
        return;
      };
      try {
        setIsLoading(true);
        setError(null);
        const userTasks = await getTasksForUser(user.uid);
        
        // Sort tasks by due date
        userTasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

        setTasks(userTasks);
      } catch (e) {
        console.error('Failed to fetch tasks:', e);
        setError('Could not load your tasks. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchTasks();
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
        <ClipboardList className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Please log in.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You need to be logged in to view your tasks.
        </p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <ClipboardList className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No tasks yet.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Add your first task using the form.
        </p>
      </div>
    );
  }
  
  const priorityStyles = {
    low: 'border-blue-300 bg-blue-50 dark:bg-blue-900/50',
    medium: 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/50',
    high: 'border-red-300 bg-red-50 dark:bg-red-900/50',
  }
  
  const priorityBadgeStyles = {
    low: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-800',
    high: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-800',
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <Card key={task.id} className={cn("transition-shadow hover:shadow-md", priorityStyles[task.priority])}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span className={cn(task.completed && "line-through text-muted-foreground")}>
                {task.title}
              </span>
               {/* In a future step, we can add a checkbox to mark as complete */}
            </CardTitle>
            <CardDescription>
                Due: {format(new Date(task.dueDate), 'PPP')}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-between text-sm text-muted-foreground">
             <Badge variant="outline" className={cn(priorityBadgeStyles[task.priority])}>
                <Flag className="mr-1 h-3 w-3" /> {task.priority}
            </Badge>
            <div className="flex items-center">
              <Clock className="mr-1 h-3 w-3" />
              <span>{task.estimatedTime} min</span>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
