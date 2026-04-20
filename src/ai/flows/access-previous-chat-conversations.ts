'use server';
/**
 * @fileOverview A Genkit flow to access previous chat conversations for a user.
 *
 * - accessPreviousChatConversations - A function that retrieves a list of chat conversations.
 * - AccessPreviousChatConversationsInput - The input type for the accessPreviousChatConversations function.
 * - AccessPreviousChatConversationsOutput - The return type for the accessPreviousChatConversations function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMetadataSchema = z.object({
  chatId: z.string().describe('The unique identifier of the chat conversation.'),
  title: z.string().describe('The title of the chat conversation.'),
  createdAt: z.string().datetime().describe('The ISO 8601 formatted creation timestamp of the chat.'),
});

export const AccessPreviousChatConversationsInputSchema = z.object({
  userId: z.string().describe('The unique identifier of the user whose chat conversations are to be accessed.'),
});
export type AccessPreviousChatConversationsInput = z.infer<typeof AccessPreviousChatConversationsInputSchema>;

export const AccessPreviousChatConversationsOutputSchema = z.array(ChatMetadataSchema);
export type AccessPreviousChatConversationsOutput = z.infer<typeof AccessPreviousChatConversationsOutputSchema>;

// Define a tool to simulate fetching chat metadata from Firestore.
// In a real application, this tool would interact with Firebase Firestore.
const getChatMetadataTool = ai.defineTool(
  {
    name: 'getChatMetadata',
    description: 'Retrieves a list of metadata for chat conversations belonging to a specific user.',
    inputSchema: AccessPreviousChatConversationsInputSchema,
    outputSchema: AccessPreviousChatConversationsOutputSchema,
  },
  async ({ userId }) => {
    // This is a placeholder for actual Firebase Firestore access.
    // In a real app, you would query Firestore:
    // import { db } from '@/app/firebase'; // Assuming a firebase client setup
    // const chatsSnapshot = await db.collection('users').doc(userId).collection('chats').orderBy('createdAt', 'desc').get();
    // return chatsSnapshot.docs.map(doc => ({
    //   chatId: doc.id,
    //   title: doc.data().title,
    //   createdAt: doc.data().createdAt.toDate().toISOString(), // Convert Firestore timestamp to ISO string
    // }));

    // For demonstration, return mock data.
    console.log(`[Genkit Tool] Simulating fetching chat metadata for user: ${userId}`);
    return [
      {
        chatId: 'chat-abc-123',
        title: 'Exploring Claude API for GenAI',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
      },
      {
        chatId: 'chat-def-456',
        title: 'Project Andromeda - Image Generation Ideas',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
      },
      {
        chatId: 'chat-ghi-789',
        title: 'Firebase Storage Implementation Details',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
      },
    ];
  }
);

const accessChatHistoryPrompt = ai.definePrompt({
  name: 'accessChatHistoryPrompt',
  input: { schema: AccessPreviousChatConversationsInputSchema },
  output: { schema: AccessPreviousChatConversationsOutputSchema },
  tools: [getChatMetadataTool],
  prompt: `You are an AI assistant designed to retrieve chat conversation history.
  
  Given the user ID "{{userId}}", use the 'getChatMetadata' tool to fetch the list of chat conversations for this user.
  Present the retrieved chat metadata as a JSON array, strictly adhering to the specified output schema.
  `,
});

export async function accessPreviousChatConversations(
  input: AccessPreviousChatConversationsInput
): Promise<AccessPreviousChatConversationsOutput> {
  return accessPreviousChatConversationsFlow(input);
}

const accessPreviousChatConversationsFlow = ai.defineFlow(
  {
    name: 'accessPreviousChatConversationsFlow',
    inputSchema: AccessPreviousChatConversationsInputSchema,
    outputSchema: AccessPreviousChatConversationsOutputSchema,
  },
  async (input) => {
    const { output } = await accessChatHistoryPrompt(input);
    return output!;
  }
);
