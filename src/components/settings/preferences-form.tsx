'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function PreferencesForm() {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Preferences Saved!',
      description: 'Your settings have been updated.',
    });
  };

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
              <Label htmlFor="hydration-reminders">Hydration Reminders</Label>
              <Switch id="hydration-reminders" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="break-reminders">Break Reminders</Label>
              <Switch id="break-reminders" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="mood-checkin">Daily Mood Check-in</Label>
              <Switch id="mood-checkin" />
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
            <Button type="submit">Save Preferences</Button>
        </CardFooter>
      </Card>
    </form>
  );
}
