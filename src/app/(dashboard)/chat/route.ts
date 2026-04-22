import { initiateAndRespondToAiChat } from "@/ai/flows";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    // Tohle propojí chat s tvým Genkitem
    const response = await initiateAndRespondToAiChat(prompt);
    return NextResponse.json({ text: response });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ error: "Nepodařilo se spojit s AI" }, { status: 500 });
  }
}