import { Activity, BotMessageSquare, Sun } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { MoodCheckin } from '@/components/dashboard/mood-checkin';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ReminderCard } from '@/components/reminders/reminder-card';

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Today's Flow
        </h1>
        <p className="text-muted-foreground">
          Here is your AI-curated plan for the day. Stay mindful and productive.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <div className="flex items-center gap-2">
                <Activity className="text-primary" />
                Activity Feed
              </div>
            </CardTitle>
            <CardDescription>
              Your upcoming tasks and events for today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                <div className="flex items-center gap-2">
                  <Sun className="text-amber-500" />
                  Mood Check-in
                </div>
              </CardTitle>
              <CardDescription>How are you feeling today?</CardDescription>
            </CardHeader>
            <CardContent>
              <MoodCheckin />
            </CardContent>
          </Card>

          <ReminderCard />

          <Card>
            <CardHeader>
               <CardTitle>
                <div className="flex items-center gap-2">
                  <BotMessageSquare className="text-accent" />
                  AI Companion
                </div>
              </CardTitle>
              <CardDescription>
                Need some motivation or advice?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/chat">Start a Conversation</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
