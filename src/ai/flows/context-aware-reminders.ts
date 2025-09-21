// src/ai/flows/context-aware-reminders.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing context-aware hydration reminders to users.
 *
 * - `getContextAwareReminder` - A function that generates a personalized reminder based on user behavior.
 * - `ContextAwareReminderInput` - The input type for the `getContextAwareReminder` function, including user activity data.
 * - `ContextAwareReminderOutput` - The output type for the `getContextAwareReminder` function, containing the reminder message.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextAwareReminderInputSchema = z.object({
  lastHydrationTime: z.string().describe('The last time the user had water, in ISO format.'),
  currentTime: z.string().describe('The current time, in ISO format.'),
  userPreferences: z.object({
    hydrationReminderFrequency: z.string().describe('How often the user wants to be reminded to hydrate (e.g., every 2 hours).'),
  }).optional(),
});

export type ContextAwareReminderInput = z.infer<typeof ContextAwareReminderInputSchema>;

const ContextAwareReminderOutputSchema = z.object({
  reminderMessage: z.string().describe('A personalized reminder message for the user. If no reminder is needed, this can be a positive confirmation.'),
  needsReminder: z.boolean().describe('Whether a reminder is actually needed.'),
});

export type ContextAwareReminderOutput = z.infer<typeof ContextAwareReminderOutputSchema>;

export async function getContextAwareReminder(input: ContextAwareReminderInput): Promise<ContextAwareReminderOutput> {
  return contextAwareReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareReminderPrompt',
  input: {schema: ContextAwareReminderInputSchema},
  output: {schema: ContextAwareReminderOutputSchema},
  prompt: `You are a helpful and friendly AI assistant that provides personalized hydration reminders.

You will be provided with the last time the user had water, the current time, and the user's preferences for hydration reminders.

Analyze the provided information to determine if the user needs a hydration reminder based on their preferred frequency.

- Last Hydration Time: {{{lastHydrationTime}}}
- Current Time: {{{currentTime}}}
- User's Reminder Frequency: {{{userPreferences.hydrationReminderFrequency}}}

Your Task:
1.  Calculate if it's time for a reminder based on the user's frequency.
2.  Set the 'needsReminder' flag to 'true' if a reminder is needed, and 'false' otherwise.
3.  If a reminder is needed, generate a friendly, encouraging, and non-repetitive message. Example: "It's been a little while! Time for a refreshing glass of water."
4.  If no reminder is needed, generate a positive confirmation message. Example: "Great job staying hydrated! Keep up the good work."`, 
});

const contextAwareReminderFlow = ai.defineFlow(
  {
    name: 'contextAwareReminderFlow',
    inputSchema: ContextAwareReminderInputSchema,
    outputSchema: ContextAwareReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
