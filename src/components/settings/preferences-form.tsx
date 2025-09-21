'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getUserPreferences, updateUserPreferences } from '@/services/firestore';
import type { UserPreferences } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export function PreferencesForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchPreferences() {
      if (!user) return;
      try {
        setIsLoading(true);
        const prefs = await getUserPreferences(user.uid);
        setPreferences(prefs);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching preferences',
          description: 'Could not load your settings. Please try again later.',
        });
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPreferences();
  }, [user, toast]);

  const handleSwitchChange = (id: keyof UserPreferences, checked: boolean) => {
    if (preferences) {
      setPreferences({ ...preferences, [id]: checked });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preferences || !user) return;

    setIsSaving(true);
    try {
      await updateUserPreferences(user.uid, preferences);
      toast({
        title: 'Preferences Saved!',
        description: 'Your settings have been updated.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error saving preferences',
        description: 'Could not save your settings. Please try again.',
      });
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading || !preferences) {
    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-full max-w-sm" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-32 w-full" />
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-32" />
            </CardFooter>
        </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Your Preferences</CardTitle>
          <CardDescription>
            Manage your notification settings and integrations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 rounded-lg border p-4">
            <h3 className="font-medium">Notifications</h3>
            <div className="flex items-center justify-between">
              <Label htmlFor="hydrationReminders">Hydration Reminders</Label>
              <Switch
                id="hydrationReminders"
                checked={preferences.hydrationReminders}
                onCheckedChange={(checked) => handleSwitchChange('hydrationReminders', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="breakReminders">Break Reminders</Label>
              <Switch
                id="breakReminders"
                checked={preferences.breakReminders}
                onCheckedChange={(checked) => handleSwitchChange('breakReminders', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="moodCheckin">Daily Mood Check-in</Label>
              <Switch
                id="moodCheckin"
                checked={preferences.moodCheckin}
                onCheckedChange={(checked) => handleSwitchChange('moodCheckin', checked)}
              />
            </div>
          </div>

          <div className="space-y-4 rounded-lg border p-4">
            <h3 className="font-medium">Integrations</h3>
            <p className="text-sm text-muted-foreground">
              Connect your health apps to improve AI suggestions. (Coming soon)
            </p>
            <div className="flex items-center justify-between">
              <Label htmlFor="apple-health" className="text-muted-foreground">
                Apple Health
              </Label>
              <Switch id="apple-health" disabled />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="fitbit" className="text-muted-foreground">
                Fitbit
              </Label>
              <Switch id="fitbit" disabled />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 animate-spin" />}
            Save Preferences
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
