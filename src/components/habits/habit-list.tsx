// src/components/habits/habit-list.tsx
'use client';

import { useState, useEffect } from 'react';
import { getHabitsForUser } from '@/services/firestore';
import type { Habit } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Repeat, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';

export function HabitList() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchHabits() {
      if (!user) {
        setIsLoading(false);
        return;
      };
      try {
        setIsLoading(true);
        setError(null);
        const userHabits = await getHabitsForUser(user.uid);
        setHabits(userHabits);
      } catch (e) {
        console.error('Failed to fetch habits:', e);
        setError('Could not load your habits. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchHabits();
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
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
        <Repeat className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Please log in.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You need to be logged in to view your habits.
        </p>
      </div>
    );
  }

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <Repeat className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No habits yet.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Add your first habit using the form.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {habits.map((habit) => (
        <Card key={habit.id} className="transition-shadow hover:shadow-md">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-lg">
              {habit.name}
            </CardTitle>
             <Badge variant="outline" className="capitalize">
                <History className="mr-1 h-3 w-3" /> {habit.frequency}
            </Badge>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
