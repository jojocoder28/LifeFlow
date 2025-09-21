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
} from 'firebase/firestore';

const USERS_COLLECTION = 'users';
const TASKS_COLLECTION = 'tasks';
const EVENTS_COLLECTION = 'calendarEvents';
const HABITS_COLLECTION = 'habits';
const MOODLOGS_COLLECTION = 'moodLogs';

// For now, we'll use a mock user ID.
// In a real app, this would come from an authentication service.
const MOCK_USER_ID = 'mock-user-123';

// --- User Preferences ---

export async function getUserPreferences(): Promise<UserPreferences> {
  const userDocRef = doc(db, USERS_COLLECTION, MOCK_USER_ID);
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
    await setDoc(userDocRef, { id: MOCK_USER_ID, preferences: defaultPreferences }, { merge: true });
    return defaultPreferences;
  }
}

export async function updateUserPreferences(
  preferences: Partial<UserPreferences>
): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, MOCK_USER_ID);
  // To update nested objects, we use dot notation
  const updateData: { [key: string]: any } = {};
  for (const [key, value] of Object.entries(preferences)) {
    updateData[`preferences.${key}`] = value;
  }

  await updateDoc(userDocRef, updateData);
}

// --- Data Fetching for AI Planner ---

export async function getTasksForUser(): Promise<Task[]> {
  const q = query(collection(db, TASKS_COLLECTION), where('userId', '==', MOCK_USER_ID));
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

export async function getCalendarEventsForUser(): Promise<CalendarEvent[]> {
    const q = query(collection(db, EVENTS_COLLECTION), where('userId', '==', MOCK_USER_ID));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as CalendarEvent));
}

export async function getHabitsForUser(): Promise<Habit[]> {
    const q = query(collection(db, HABITS_COLLECTION), where('userId', '==', MOCK_USER_ID));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Habit));
}

// --- Task Management ---
export async function createTask(task: Omit<Task, 'id' | 'userId' | 'completed'>): Promise<void> {
    const newTask = {
        ...task,
        userId: MOCK_USER_ID,
        completed: false,
        // Convert ISO string back to Firestore Timestamp for querying
        dueDate: Timestamp.fromDate(new Date(task.dueDate)),
    };
    await addDoc(collection(db, TASKS_COLLECTION), newTask);
}


// --- Mood Logging ---
export async function logMood(mood: 'Happy' | 'Neutral' | 'Sad', notes?: string): Promise<void> {
    const moodLog: Omit<MoodLog, 'id'> = {
        userId: MOCK_USER_ID,
        mood,
        notes: notes || '',
        timestamp: new Date().toISOString(),
    };
    await addDoc(collection(db, MOODLOGS_COLLECTION), moodLog);
}

// In a future step, we can add functions to create/update tasks, habits, etc.