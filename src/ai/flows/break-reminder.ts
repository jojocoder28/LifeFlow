// src/ai/flows/break-reminder.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing context-aware break reminders.
 *
 * - `getBreakReminder` - A function that generates a personalized break reminder.
 * - `BreakReminderInput` - The input type for the `getBreakReminder` function.
 * - `BreakReminderOutput` - The output type for the `getBreakReminder` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BreakReminderInputSchema = z.object({
  lastBreakTime: z.string().describe('The last time the user took a break, in ISO format.'),
  currentTime: z.string().describe('The current time, in ISO format.'),
  userPreferences: z.object({
    workHours: z.object({
        start: z.string().describe('The start of the user\'s workday.'),
        end: z.string().describe('The end of the user\'s workday.'),
    }),
  }).optional(),
});

export type BreakReminderInput = z.infer<typeof BreakReminderInputSchema>;

const BreakReminderOutputSchema = z.object({
  reminderMessage: z.string().describe('A personalized reminder message for the user. If no reminder is needed, this can be a positive confirmation.'),
  needsReminder: z.boolean().describe('Whether a reminder is actually needed.'),
});

export type BreakReminderOutput = z.infer<typeof BreakReminderOutputSchema>;

export async function getBreakReminder(input: BreakReminderInput): Promise<BreakReminderOutput> {
  return breakReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'breakReminderPrompt',
  input: {schema: BreakReminderInputSchema},
  output: {schema: BreakReminderOutputSchema},
  prompt: `You are a productivity and wellness coach AI. Your goal is to help users avoid burnout by reminding them to take breaks.

You will be given the user's last break time, the current time, and their preferred work hours. It is generally healthy to take a short break every 90-120 minutes.

- Last Break Time: {{{lastBreakTime}}}
- Current Time: {{{currentTime}}}
- User's Work Hours: {{{userPreferences.workHours.start}}} - {{{userPreferences.workHours.end}}}

Your Task:
1. Determine if it's an appropriate time for the user to take a break. Consider if they are within their working hours and if enough time has passed since their last break.
2. Set the 'needsReminder' flag to 'true' if a break is recommended, and 'false' otherwise.
3. If a reminder is needed, generate a friendly and encouraging message suggesting a short break. Example: "You've been focused for a while. A short 5-minute walk could do wonders for your productivity!"
4. If no reminder is needed, provide positive reinforcement. Example: "Great focus session! You're in the zone."`,
});

const breakReminderFlow = ai.defineFlow(
  {
    name: 'breakReminderFlow',
    inputSchema: BreakReminderInputSchema,
    outputSchema: BreakReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
