// src/ai/flows/context-aware-reminders.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing context-aware reminders to users, such as hydration reminders.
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
  reminderMessage: z.string().describe('A personalized reminder message for the user.'),
});

export type ContextAwareReminderOutput = z.infer<typeof ContextAwareReminderOutputSchema>;

export async function getContextAwareReminder(input: ContextAwareReminderInput): Promise<ContextAwareReminderOutput> {
  return contextAwareReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareReminderPrompt',
  input: {schema: ContextAwareReminderInputSchema},
  output: {schema: ContextAwareReminderOutputSchema},
  prompt: `You are a helpful AI assistant that provides personalized reminders to users based on their behavior.

You will be provided with the last time the user had water, the current time, and the user's preferences for hydration reminders.

Given this information, determine if the user needs to be reminded to hydrate. If so, generate a personalized reminder message.

Last Hydration Time: {{{lastHydrationTime}}}
Current Time: {{{currentTime}}}
Reminder Frequency: {{{userPreferences.hydrationReminderFrequency}}}

Reminder Message:`, 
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
