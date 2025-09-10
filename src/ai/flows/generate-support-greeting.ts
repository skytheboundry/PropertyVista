
'use server';

/**
 * @fileOverview AI agent that generates a friendly support greeting.
 *
 * - generateSupportGreeting - A function that handles the greeting generation.
 * - GenerateSupportGreetingInput - The input type for the function.
 * - GenerateSupportGreetingOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateSupportGreetingInputSchema = z.object({
  userName: z.string().describe('The name of the user seeking support.'),
});
export type GenerateSupportGreetingInput = z.infer<typeof GenerateSupportGreetingInputSchema>;

export const GenerateSupportGreetingOutputSchema = z.object({
  greeting: z.string().describe('A friendly and welcoming greeting message.'),
});
export type GenerateSupportGreetingOutput = z.infer<typeof GenerateSupportGreetingOutputSchema>;

export async function generateSupportGreeting(input: GenerateSupportGreetingInput): Promise<GenerateSupportGreetingOutput> {
    return generateSupportGreetingFlow(input);
}

const prompt = ai.definePrompt({
    name: 'generateSupportGreetingPrompt',
    input: {schema: GenerateSupportGreetingInputSchema},
    output: {schema: GenerateSupportGreetingOutputSchema},
    prompt: `You are a friendly and helpful customer support bot for 'Vista Property'. Your goal is to welcome the user and let them know an agent will be with them shortly.

Generate a short, friendly greeting for the user named {{userName}}.
Example: "Hi {{userName}}! Welcome to Vista Property support. An agent will be with you shortly."
Keep it concise and professional, but warm.`,
});


const generateSupportGreetingFlow = ai.defineFlow(
  {
    name: 'generateSupportGreetingFlow',
    inputSchema: GenerateSupportGreetingInputSchema,
    outputSchema: GenerateSupportGreetingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
