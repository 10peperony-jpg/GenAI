import { initiateAndRespondToAiChat } from "../../../../ai/flows";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const response = await initiateAndRespondToAiChat(prompt);
    return NextResponse.json({ text: response });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ error: "Chyba komunikace s AI" }, { status: 500 });
  }
}