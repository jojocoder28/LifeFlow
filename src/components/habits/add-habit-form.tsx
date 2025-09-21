// src/components/habits/add-habit-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createHabit } from '@/services/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../ui/card';
import { useAuth } from '@/hooks/use-auth';

const formSchema = z.object({
  name: z.string().min(3, {
    message: 'Habit name must be at least 3 characters.',
  }),
  frequency: z.enum(['daily', 'weekly', 'hourly']),
});

type AddHabitFormProps = {
    onHabitAdded: () => void;
}

export function AddHabitForm({ onHabitAdded }: AddHabitFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      frequency: 'daily',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Not authenticated',
            description: 'You must be logged in to create a habit.',
        });
        return;
    }
    try {
        await createHabit(user.uid, values);
        toast({
            title: 'Habit Added!',
            description: `"${values.name}" has been added to your habits.`,
        });
        form.reset();
        onHabitAdded(); // Trigger refresh
    } catch (error) {
        console.error('Failed to create habit:', error);
        toast({
            variant: 'destructive',
            title: 'Failed to add habit',
            description: 'There was an error saving your habit. Please try again.',
        })
    }
  }

  return (
    <Card>
    <CardHeader>
        <CardTitle>Add a New Habit</CardTitle>
    </CardHeader>
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Habit Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Meditate for 10 minutes" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="frequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
        <CardFooter>
            <Button type="submit" disabled={form.formState.isSubmitting || !user}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 animate-spin" />}
                Add Habit
            </Button>
        </CardFooter>
      </form>
    </Form>
    </Card>
  );
}
