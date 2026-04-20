'use server';
/**
 * @fileOverview This file defines a Genkit flow for initiating and responding to AI chats.
 *
 * - initiateAndRespondToAIChat - A function that handles sending user messages and receiving AI responses.
 * - InitiateAndRespondToAIChatInput - The input type for the initiateAndRespondToAIChat function.
 * - InitiateAndRespondToAIChatOutput - The return type for the initiateAndRespondToAIChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatTurnSchema = z.object({
  role: z.enum(['user', 'model']).describe('The role of the sender (user or model).'),
  content: z.string().describe('The content of the message.'),
});

const InitiateAndRespondToAIChatInputSchema = z.object({
  message: z.string().describe('The user\'s current message to the AI.'),
  chatHistory: z.array(ChatTurnSchema).optional().describe('The history of the conversation so far.'),
});
export type InitiateAndRespondToAIChatInput = z.infer<typeof InitiateAndRespondToAIChatInputSchema>;

const InitiateAndRespondToAIChatOutputSchema = z.object({
  response: z.string().describe('The AI\'s response to the user\'s message.'),
  chatHistory: z.array(ChatTurnSchema).describe('The updated conversation history including the new user message and AI response.'),
});
export type InitiateAndRespondToAIChatOutput = z.infer<typeof InitiateAndRespondToAIChatOutputSchema>;

export async function initiateAndRespondToAIChat(input: InitiateAndRespondToAIChatInput): Promise<InitiateAndRespondToAIChatOutput> {
  return initiateAndRespondToAIChatFlow(input);
}

const initiateAndRespondToAIChatFlow = ai.defineFlow(
  {
    name: 'initiateAndRespondToAIChatFlow',
    inputSchema: InitiateAndRespondToAIChatInputSchema,
    outputSchema: InitiateAndRespondToAIChatOutputSchema,
  },
  async (input) => {
    const currentChatHistory = input.chatHistory || [];

    // Add the user's current message to the history
    const updatedChatHistory = [
      ...currentChatHistory,
      { role: 'user', content: input.message },
    ];

    // Prepare messages for the AI model
    // Genkit's ai.generate expects messages in a specific format for chat models
    const messagesForModel = updatedChatHistory.map(turn => ({
      role: turn.role,
      content: turn.content,
    }));

    // Use the default model configured in genkit.ts (gemini-2.5-flash)
    const { output } = await ai.generate({
      messages: messagesForModel,
    });

    if (!output?.text) {
      throw new Error('AI did not return a response.');
    }

    const aiResponseContent = output.text;

    // Add the AI's response to the chat history
    updatedChatHistory.push({ role: 'model', content: aiResponseContent });

    return {
      response: aiResponseContent,
      chatHistory: updatedChatHistory,
    };
  }
);
