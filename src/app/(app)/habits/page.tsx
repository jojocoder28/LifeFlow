// src/app/(app)/habits/page.tsx
'use client';

import { useState } from 'react';
import { AddHabitForm } from '@/components/habits/add-habit-form';
import { HabitList } from '@/components/habits/habit-list';
import { Separator } from '@/components/ui/separator';

export default function HabitsPage() {
  const [habitVersion, setHabitVersion] = useState(0);

  const onHabitAdded = () => {
    setHabitVersion((v) => v + 1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Manage Habits
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Define the recurring activities you want to build. The AI Planner will
          help you incorporate them into your daily schedule.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <AddHabitForm onHabitAdded={onHabitAdded} />
        </div>
        <div className="lg:col-span-3">
            <h2 className="mb-4 text-xl font-semibold">Your Habits</h2>
            <Separator className="mb-6"/>
            <HabitList key={habitVersion} />
        </div>
      </div>
    </div>
  );
}
