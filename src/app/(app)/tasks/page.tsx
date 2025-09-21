'use client';

import { useState } from 'react';
import { AddTaskForm } from '@/components/tasks/add-task-form';
import { TaskList } from '@/components/tasks/task-list';
import { Separator } from '@/components/ui/separator';

export default function TasksPage() {
  // This state is used to trigger a refresh of the task list
  const [taskVersion, setTaskVersion] = useState(0);

  const onTaskAdded = () => {
    setTaskVersion((v) => v + 1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Manage Tasks
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Add, edit, and organize your to-do items. The AI Planner will use
          these tasks to build your daily schedule.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <AddTaskForm onTaskAdded={onTaskAdded} />
        </div>
        <div className="lg:col-span-3">
            <h2 className="mb-4 text-xl font-semibold">Your Tasks</h2>
            <Separator className="mb-6"/>
            <TaskList key={taskVersion} />
        </div>
      </div>
    </div>
  );
}
