'use server';
/**
 * @fileOverview A Genkit flow for generating images from a text prompt and style.
 *
 * - generateImageFromPrompt - A function that handles the image generation process.
 * - GenerateImageFromPromptInput - The input type for the generateImageFromPrompt function.
 * - GenerateImageFromPromptOutput - The return type for the generateImageFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImageFromPromptInputSchema = z.object({
  prompt: z.string().describe('The text prompt describing the image to generate.'),
  style: z.enum(['Photorealistic', 'Anime', 'Oil Painting', 'Pixel Art', 'Cyberpunk', 'Abstract']).describe('The artistic style for the image.'),
  aspectRatio: z.enum(['1:1', '16:9', '9:16']).default('1:1').describe('The aspect ratio of the generated image (e.g., 1:1 for square, 16:9 for landscape).')
});
export type GenerateImageFromPromptInput = z.infer<typeof GenerateImageFromPromptInputSchema>;

const GenerateImageFromPromptOutputSchema = z.object({
  imageUrl: z.string().describe('The generated image as a data URI.')
});
export type GenerateImageFromPromptOutput = z.infer<typeof GenerateImageFromPromptOutputSchema>;

export async function generateImageFromPrompt(input: GenerateImageFromPromptInput): Promise<GenerateImageFromPromptOutput> {
  return generateImageFlow(input);
}

const imageGenerationPrompt = ai.definePrompt({
  name: 'imageGenerationPrompt',
  input: { schema: GenerateImageFromPromptInputSchema },
  output: { schema: GenerateImageFromPromptOutputSchema },
  prompt: `Generate an image based on the following description and style. The image should have an aspect ratio of {{{aspectRatio}}}.

Description: {{{prompt}}}
Style: {{{style}}}`,
});

const generateImageFlow = ai.defineFlow(
  {
    name: 'generateImageFromPromptFlow',
    inputSchema: GenerateImageFromPromptInputSchema,
    outputSchema: GenerateImageFromPromptOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: await imageGenerationPrompt(input),
    });

    if (!media || !media.url) {
      throw new Error('Failed to generate image or retrieve image URL.');
    }

    return { imageUrl: media.url };
  }
);