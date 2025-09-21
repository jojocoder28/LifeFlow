'use client';

import { useState } from 'react';
import { Droplets, Coffee } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getContextAwareReminder, ContextAwareReminderInput } from '@/ai/flows/context-aware-reminders';

type ReminderCardProps = {
  isBreakReminder?: boolean;
};

export function ReminderCard({ isBreakReminder = false }: ReminderCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const title = isBreakReminder ? 'Take a Break' : 'Hydration Reminder';
  const description = isBreakReminder
    ? 'AI will suggest when to step away.'
    : 'Get smart reminders to drink water.';
  const Icon = isBreakReminder ? Coffee : Droplets;
  const buttonText = isBreakReminder ? 'Should I take a break?' : 'Am I hydrated?';

  const handleReminderCheck = async () => {
    setIsLoading(true);
    try {
      const input: ContextAwareReminderInput = {
        lastHydrationTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // Mock: 3 hours ago
        currentTime: new Date().toISOString(),
        userPreferences: {
          hydrationReminderFrequency: 'every 2 hours',
        },
      };

      const result = await getContextAwareReminder(input);

      let message = result.reminderMessage;
      if (isBreakReminder) {
        message = "You've been focused for a while. A short break could boost your productivity. How about a 5-minute walk?";
      }

      toast({
        title: `🔔 ${title}`,
        description: message,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not get reminder from AI.',
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={isBreakReminder ? 'text-orange-500' : 'text-blue-500'} />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleReminderCheck} disabled={isLoading} className="w-full">
          {isLoading ? 'AI is thinking...' : buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
