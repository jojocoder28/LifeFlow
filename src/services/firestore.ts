'use server';

import { db } from '@/lib/firebase';
import type { UserPreferences, Task, CalendarEvent, Habit, MoodLog } from '@/lib/types';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  query,
  where,
  updateDoc,
  addDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import type { ScheduleItem } from '@/components/planner/daily-schedule';

const USERS_COLLECTION = 'users';
const TASKS_COLLECTION = 'tasks';
const EVENTS_COLLECTION = 'calendarEvents';
const HABITS_COLLECTION = 'habits';
const MOODLOGS_COLLECTION = 'moodLogs';

// --- User Preferences ---

export async function getUserPreferences(userId: string): Promise<UserPreferences> {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists() && userDoc.data().preferences) {
    return userDoc.data().preferences as UserPreferences;
  } else {
    // Create default preferences if they don't exist
    const defaultPreferences: UserPreferences = {
      hydrationReminders: true,
      breakReminders: true,
      moodCheckin: false,
      hydrationReminderFrequency: 'every 2 hours',
      workHours: { start: '09:00', end: '17:30' },
      lunchBreak: '12:30',
    };
    await setDoc(userDocRef, { id: userId, preferences: defaultPreferences }, { merge: true });
    return defaultPreferences;
  }
}

export async function updateUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  // To update nested objects, we use dot notation
  const updateData: { [key: string]: any } = {};
  for (const [key, value] of Object.entries(preferences)) {
    updateData[`preferences.${key}`] = value;
  }

  await updateDoc(userDocRef, updateData);
}

// --- Data Fetching for AI Planner ---

export async function getTasksForUser(userId: string): Promise<Task[]> {
  const q = query(collection(db, TASKS_COLLECTION), where('userId', '==', userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return { 
        id: doc.id, 
        ...data,
        // Convert Firestore Timestamp to ISO string
        dueDate: (data.dueDate as Timestamp).toDate().toISOString(),
    } as Task;
  });
}

export async function getCalendarEventsForUser(userId: string): Promise<CalendarEvent[]> {
    const q = query(collection(db, EVENTS_COLLECTION), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
             id: doc.id, 
             ...data, 
             startTime: (data.startTime as Timestamp).toDate().toISOString(),
             endTime: (data.endTime as Timestamp).toDate().toISOString(),
        } as CalendarEvent;
    });
}

export async function getHabitsForUser(userId: string): Promise<Habit[]> {
    const q = query(collection(db, HABITS_COLLECTION), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Habit));
}

// --- Task Management ---
export async function createTask(userId: string, task: Omit<Task, 'id' | 'userId' | 'completed'>): Promise<void> {
    const newTask = {
        ...task,
        userId: userId,
        completed: false,
        // Convert ISO string back to Firestore Timestamp for querying
        dueDate: Timestamp.fromDate(new Date(task.dueDate)),
    };
    await addDoc(collection(db, TASKS_COLLECTION), newTask);
}

// --- Calendar Event Management ---
export async function createCalendarEvent(userId: string, event: Omit<CalendarEvent, 'id' | 'userId'>): Promise<void> {
    const newEvent = {
        ...event,
        userId: userId,
        startTime: Timestamp.fromDate(new Date(event.startTime)),
        endTime: Timestamp.fromDate(new Date(event.endTime)),
    };
    await addDoc(collection(db, EVENTS_COLLECTION), newEvent);
}

// --- Habit Management ---
export async function createHabit(userId: string, habit: Omit<Habit, 'id' | 'userId'>): Promise<void> {
    const newHabit = {
        ...habit,
        userId: userId,
    };
    await addDoc(collection(db, HABITS_COLLECTION), newHabit);
}


// --- Mood Logging ---
export async function logMood(userId: string, mood: 'Happy' | 'Neutral' | 'Sad', notes?: string): Promise<void> {
    const moodLog: Omit<MoodLog, 'id'> = {
        userId: userId,
        mood,
        notes: notes || '',
        timestamp: new Date().toISOString(),
    };
    await addDoc(collection(db, MOODLOGS_COLLECTION), moodLog);
}

// --- AI Planner Schedule Management ---
export async function saveSchedule(userId: string, schedule: ScheduleItem[]): Promise<void> {
  const batch = writeBatch(db);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  schedule.forEach((item) => {
    const [hours, minutes] = item.time.split(':').map(Number);
    const startTime = new Date(today);
    startTime.setHours(hours, minutes);

    if (item.type === 'task' || item.type === 'habit') {
      const tasksCollection = collection(db, TASKS_COLLECTION);
      const newTaskRef = doc(tasksCollection);
      batch.set(newTaskRef, {
        userId,
        title: item.title,
        estimatedTime: item.duration,
        priority: 'medium', // Default priority for AI-generated tasks
        completed: false,
        dueDate: Timestamp.fromDate(startTime),
      });
    } else if (item.type === 'event' || item.type === 'break') {
      const eventsCollection = collection(db, EVENTS_COLLECTION);
      const newEventRef = doc(eventsCollection);
      const endTime = new Date(startTime.getTime() + item.duration * 60000);
      batch.set(newEventRef, {
        userId,
        title: item.title,
        startTime: Timestamp.fromDate(startTime),
        endTime: Timestamp.fromDate(endTime),
      });
    }
  });

  await batch.commit();
}
