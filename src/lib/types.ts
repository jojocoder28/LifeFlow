// src/lib/types.ts

export type UserPreferences = {
  hydrationReminders: boolean;
  breakReminders: boolean;
  moodCheckin: boolean;
  hydrationReminderFrequency: string; // e.g., 'every 2 hours'
  workHours: {
    start: string; // "HH:mm"
    end: string;   // "HH:mm"
  };
  lunchBreak: string; // "HH:mm"
};

export type User = {
  id: string;
  email: string;
  name: string;
  preferences: UserPreferences;
};

export type Task = {
  id: string;
  userId: string;
  title: string;
  estimatedTime: number; // in minutes
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  dueDate: string; // ISO 8601 format
};

export type CalendarEvent = {
  id: string;
  userId: string;
  title: string;
  startTime: string; // ISO 8601 format
  endTime: string; // ISO 8601 format
};

export type Habit = {
  id: string;
  userId: string;
  name: string;
  frequency: string; // e.g., 'hourly', 'daily'
};

export type MoodLog = {
    id: string;
    userId: string;
    mood: 'Happy' | 'Neutral' | 'Sad';
    notes?: string;
    timestamp: string; // ISO 8601 format
}
