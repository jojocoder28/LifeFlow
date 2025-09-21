'use client';

import { useState, useEffect } from 'react';
import { Droplets, Coffee, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getContextAwareReminder, ContextAwareReminderInput } from '@/ai/flows/context-aware-reminders';
import { getUserPreferences } from '@/services/firestore';
import type { UserPreferences } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

type ReminderCardProps = {
  isBreakReminder?: boolean;
};

export function ReminderCard({ isBreakReminder = false }: ReminderCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    async function fetchPreferences() {
      if (!user) return;
      const prefs = await getUserPreferences(user.uid);
      setPreferences(prefs);
    }
    fetchPreferences();
  }, [user]);

  const title = isBreakReminder ? 'Take a Break' : 'Hydration Reminder';
  const description = isBreakReminder
    ? 'AI will suggest when to step away.'
    : 'Get smart reminders to drink water.';
  const Icon = isBreakReminder ? Coffee : Droplets;
  const buttonText = isBreakReminder ? 'Should I take a break?' : 'Am I hydrated?';

  const handleReminderCheck = async () => {
    setIsLoading(true);
    try {
      if (!preferences) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load user preferences.',
        });
        return;
      }
      
      const input: ContextAwareReminderInput = {
        lastHydrationTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // Mock: 3 hours ago
        currentTime: new Date().toISOString(),
        userPreferences: {
          hydrationReminderFrequency: preferences.hydrationReminderFrequency,
        },
      };

      // For break reminders, we use a different logic, for now a mock one
      if (isBreakReminder) {
         if (!preferences.breakReminders) {
            toast({
                title: 'Breaks Disabled',
                description: 'You have break reminders turned off in settings.',
            });
            return;
         }
        // This is a placeholder for a more complex break suggestion logic
        toast({
            title: `🔔 ${title}`,
            description: "You've been focused for a while. A short break could boost your productivity. How about a 5-minute walk?",
        });
        return;
      }

      if (!preferences.hydrationReminders) {
        toast({
            title: 'Hydration Disabled',
            description: 'You have hydration reminders turned off in settings.',
        });
        return;
      }

      const result = await getContextAwareReminder(input);

      toast({
        title: `🔔 ${title}`,
        description: result.reminderMessage,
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
        <Button onClick={handleReminderCheck} disabled={isLoading || !preferences} className="w-full">
          {isLoading ? <Loader2 className="mr-2 animate-spin" /> : null}
          {isLoading ? 'AI is thinking...' : buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
