'use server';

/**
 * @fileOverview An AI flow that analyzes a food photo to provide nutritional information.
 *
 * - analyzeFoodPhoto - A function that handles the food photo analysis process.
 * - AnalyzeFoodPhotoInput - The input type for the analyzeFoodPhoto function.
 * - AnalyzeFoodPhotoOutput - The return type for the analyzeFoodPhoto function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeFoodPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of food, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeFoodPhotoInput = z.infer<typeof AnalyzeFoodPhotoInputSchema>;

const AnalyzeFoodPhotoOutputSchema = z.object({
  foodName: z.string().describe('The name of the food identified in the photo.'),
  calories: z.number().describe('Estimated calories in the food.'),
  protein: z.number().describe('Estimated grams of protein.'),
  carbohydrates: z.number().describe('Estimated grams of carbohydrates.'),
  fat: z.number().describe('Estimated grams of fat.'),
  healthScore: z.number().min(1).max(10).describe('A healthiness score from 1 (unhealthy) to 10 (very healthy).'),
  suggestions: z.string().describe('Personalized suggestions for making the meal healthier or alternatives.'),
});
export type AnalyzeFoodPhotoOutput = z.infer<typeof AnalyzeFoodPhotoOutputSchema>;

export async function analyzeFoodPhoto(input: AnalyzeFoodPhotoInput): Promise<AnalyzeFoodPhotoOutput> {
  return nutritionAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'nutritionAnalyzerPrompt',
  input: { schema: AnalyzeFoodPhotoInputSchema },
  output: { schema: AnalyzeFoodPhotoOutputSchema },
  prompt: `You are an expert nutritionist. Analyze the provided food photo and return a detailed nutritional breakdown.

Identify the food, estimate its macronutrients (calories, protein, carbs, fat), provide a health score from 1-10, and offer suggestions for healthier alternatives or improvements.

If the image is not food, make your best guess but set the health score to 1 and note that it may not be food in the suggestions.

Photo: {{media url=photoDataUri}}`,
});

const nutritionAnalyzerFlow = ai.defineFlow(
  {
    name: 'nutritionAnalyzerFlow',
    inputSchema: AnalyzeFoodPhotoInputSchema,
    outputSchema: AnalyzeFoodPhotoOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
