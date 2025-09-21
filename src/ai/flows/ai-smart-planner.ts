'use server';

/**
 * @fileOverview This file defines the AI Smart Planner flow, which generates a personalized daily plan for the user
 * by fetching data from Firestore.
 *
 * @exports {
 *   aiSmartPlanner: function - The main function to generate the daily plan.
 *   AISmartPlannerOutput: type - The output type for the aiSmartPlanner function.
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {
  getCalendarEventsForUser,
  getTasksForUser,
  getHabitsForUser,
  getUserPreferences,
} from '@/services/firestore';

// The input now requires a userId to fetch the correct data.
const AISmartPlannerInputSchema = z.object({
  userId: z.string().describe('The ID of the user to generate the plan for.'),
});
export type AISmartPlannerInput = z.infer<typeof AISmartPlannerInputSchema>;

const AISmartPlannerOutputSchema = z.object({
  dailyPlan: z.string().describe('A personalized daily plan, in JSON format.'),
});
export type AISmartPlannerOutput = z.infer<typeof AISmartPlannerOutputSchema>;

export async function aiSmartPlanner(input: AISmartPlannerInput): Promise<AISmartPlannerOutput> {
  return aiSmartPlannerFlow(input);
}

// Define a schema for the data that will be passed to the prompt template.
const PlannerPromptDataSchema = z.object({
  calendarEvents: z
    .string()
    .describe('A list of calendar events for the day, in JSON format.'),
  tasks: z.string().describe('A list of tasks for the day, in JSON format.'),
  habits: z.string().describe('A list of user habits, in JSON format.'),
  userPreferences: z.string().describe('User preferences like preferred work hours, in JSON format')
});

const prompt = ai.definePrompt({
  name: 'aiSmartPlannerPrompt',
  input: {schema: PlannerPromptDataSchema},
  output: {schema: AISmartPlannerOutputSchema},
  prompt: `You are an AI assistant designed to create personalized daily plans for users.

  You will receive the user's calendar events, tasks, habits, and user preferences.
  Using this information, generate a daily plan that optimizes the user's time and helps them focus on what matters most.

  Consider the following when creating the plan:
  - Schedule tasks around existing calendar events.
  - Incorporate user habits into the plan (e.g., schedule breaks for hydration).
  - Respect user preferences (e.g., preferred work hours).
  - Return the plan in JSON format.

  Here is the information you will use to generate the plan:

  Calendar Events: {{{calendarEvents}}}
  Tasks: {{{tasks}}}
  Habits: {{{habits}}}
  User Preferences: {{{userPreferences}}}

  Daily Plan:`,
});

const aiSmartPlannerFlow = ai.defineFlow(
  {
    name: 'aiSmartPlannerFlow',
    inputSchema: AISmartPlannerInputSchema,
    outputSchema: AISmartPlannerOutputSchema,
  },
  async ({ userId }) => {
    // Fetch all necessary data from Firestore in parallel
    const [
        calendarEvents, 
        tasks, 
        habits, 
        userPreferences
    ] = await Promise.all([
        getCalendarEventsForUser(userId),
        getTasksForUser(userId),
        getHabitsForUser(userId),
        getUserPreferences(userId)
    ]);
    
    // Prepare the data for the prompt
    const promptData = {
        calendarEvents: JSON.stringify(calendarEvents),
        tasks: JSON.stringify(tasks),
        habits: JSON.stringify(habits),
        userPreferences: JSON.stringify(userPreferences),
    }

    const {output} = await prompt(promptData);
    return output!;
  }
);
