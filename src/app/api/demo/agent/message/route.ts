import {
  generateAgentMessage,
  evaluateQualification,
  ConversationContext,
  ConversationState,
} from "@/lib/demo-agent";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/demo/agent/message
 * Process a user message and return agent response
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      conversationId?: string;
      userMessage?: string;
      conversationState?: string;
      prospect?: Record<string, unknown>;
    };
    const { conversationId, userMessage, conversationState, prospect } = body;

    if (!conversationId || !userMessage || !conversationState) {
      return NextResponse.json(
        {
          error:
            "conversationId, userMessage, and conversationState are required",
        },
        { status: 400 }
      );
    }

    // Reconstruct conversation context from client
    // In production, this would be loaded from database
    const context: ConversationContext = {
      id: conversationId,
      prospect: prospect || {},
      state: conversationState as ConversationState,
      messages: [
        {
          id: `msg_${Date.now()}`,
          role: "user",
          content: userMessage,
          type: "text",
          timestamp: new Date(),
        },
      ],
      booking_link_sent: false,
      created_at: new Date(),
      updated_at: new Date(),
    };

    // Generate agent response
    const agentResponse = generateAgentMessage(context, userMessage);

    // Evaluate qualification if signals are present
    let qualificationResult = null;
    if (agentResponse.qualificationSignals) {
      qualificationResult = evaluateQualification(
        agentResponse.qualificationSignals
      );
    }

    // TODO: Update conversation in database when Claude API key is available
    // db.update('demo_conversations', {
    //   id: conversationId,
    //   conversation_state: agentResponse.nextState,
    //   messages_count: (old_count + 1),
    //   qualified: qualificationResult?.qualified,
    //   qualification_reason: qualificationResult?.reason,
    //   updated_at: new Date().toISOString(),
    // });

    return NextResponse.json({
      conversationId,
      agentMessage: agentResponse.message,
      nextState: agentResponse.nextState,
      qualificationSignals: agentResponse.qualificationSignals || [],
      qualificationResult,
      bookingReady: agentResponse.bookingReady || false,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error processing demo message:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}
