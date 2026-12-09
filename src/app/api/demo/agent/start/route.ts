import { generateGreeting } from "@/lib/demo-agent";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/demo/agent/start
 * Start a new demo conversation with the agent
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      name?: string;
      company?: string;
    };
    const { email, name, company } = body;

    if (!email || !name) {
      return NextResponse.json(
        { error: "Email and name are required" },
        { status: 400 }
      );
    }

    // Generate conversation ID
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Initialize prospect profile
    const prospect = {
      email,
      name,
      company: company || undefined,
    };

    // Generate initial greeting
    const greeting = generateGreeting(prospect);

    // TODO: Save conversation to database when Claude API key is available
    // For now, we'll store in memory/session
    // db.insert('demo_conversations', {
    //   id: conversationId,
    //   prospect_email: email,
    //   prospect_name: name,
    //   prospect_company: company,
    //   conversation_state: 'greeting',
    //   messages_count: 1,
    //   created_at: new Date().toISOString(),
    //   updated_at: new Date().toISOString(),
    // });

    return NextResponse.json({
      conversationId,
      prospect,
      message: greeting.message,
      nextState: greeting.nextState,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error starting demo conversation:", error);
    return NextResponse.json(
      { error: "Failed to start conversation" },
      { status: 500 }
    );
  }
}
