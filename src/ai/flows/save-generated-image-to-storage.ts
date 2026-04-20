'use server';
/**
 * @fileOverview A Genkit flow for handling the intent to save a generated image to storage.
 *
 * - saveGeneratedImageToStorage - A function that handles receiving generated image data and its metadata.
 * - SaveGeneratedImageToStorageInput - The input type for the saveGeneratedImageToStorage function.
 * - SaveGeneratedImageToStorageOutput - The return type for the saveGeneratedImageToStorage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SaveGeneratedImageToStorageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A generated image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  prompt: z.string().describe('The text prompt used to generate the image.'),
  style: z.string().describe('The style selected for image generation.'),
  aspectRatio: z.string().describe('The aspect ratio selected for image generation (e.g., "1:1", "16:9", "9:16").'),
});
export type SaveGeneratedImageToStorageInput = z.infer<typeof SaveGeneratedImageToStorageInputSchema>;

const SaveGeneratedImageToStorageOutputSchema = z.object({
  status: z.string().describe('Status of the operation, e.g., "success" or "failure".'),
  message: z.string().describe('A descriptive message about the operation.'),
});
export type SaveGeneratedImageToStorageOutput = z.infer<typeof SaveGeneratedImageToStorageOutputSchema>;

export async function saveGeneratedImageToStorage(input: SaveGeneratedImageToStorageInput): Promise<SaveGeneratedImageToStorageOutput> {
  return saveGeneratedImageToStorageFlow(input);
}

const saveGeneratedImageToStorageFlow = ai.defineFlow(
  {
    name: 'saveGeneratedImageToStorageFlow',
    inputSchema: SaveGeneratedImageToStorageInputSchema,
    outputSchema: SaveGeneratedImageToStorageOutputSchema,
  },
  async (input) => {
    // In a real application, this flow could perform server-side validation,
    // logging, or prepare data for a backend service (e.g., a Firebase Cloud Function)
    // that then handles the actual saving to Firebase Storage. For this assignment,
    // it acts as a confirmation interface.

    // Example of logging the received data (for demonstration purposes)
    console.log('Received request to save image:', {
      prompt: input.prompt,
      style: input.style,
      aspectRatio: input.aspectRatio,
      imageDataUriLength: input.imageDataUri.length, // Log length instead of full dataUri
    });

    return {
      status: 'success',
      message: 'Generated image data and metadata successfully received by the server for saving.',
    };
  }
);
