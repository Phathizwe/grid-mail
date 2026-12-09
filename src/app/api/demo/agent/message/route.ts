import {
  generateClaudeMessage,
  generateAgentMessage,
  evaluateQualification,
  ConversationContext,
  ConversationState,
  type Message,
  type ProspectProfile,
} from "@/lib/demo-agent";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/demo/agent/message
 * Process a user message and return agent response using Claude
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      conversationId?: string;
      userMessage?: string;
      conversationState?: string;
      prospect?: Record<string, unknown>;
      messageHistory?: Array<{ role: string; content: string }>;
    };
    const { conversationId, userMessage, conversationState, prospect, messageHistory } = body;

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
    // messageHistory contains the full conversation for Claude context
    const contextMessages: Message[] = (messageHistory || []).map((msg, i) => ({
      id: `msg_${i}`,
      role: msg.role as "user" | "agent",
      content: msg.content,
      type: "text" as const,
      timestamp: new Date(),
    }));

    const context: ConversationContext = {
      id: conversationId,
      prospect: (prospect as ProspectProfile) || {},
      state: conversationState as ConversationState,
      messages: contextMessages,
      booking_link_sent: false,
      created_at: new Date(),
      updated_at: new Date(),
    };

    // Try to generate response using Claude first
    let agentResponse = generateAgentMessage(context, userMessage);
    
    // Use Claude if API key is available
    if (process.env.CLAUDE_API_KEY) {
      try {
        agentResponse = await generateClaudeMessage(context, userMessage);
      } catch (claudeError) {
        console.warn("Claude API error, falling back to rule-based response:", claudeError);
        // Fall back to rule-based response
        agentResponse = generateAgentMessage(context, userMessage);
      }
    }

    // Evaluate qualification if signals are present
    let qualificationResult = null;
    if (agentResponse.qualificationSignals) {
      qualificationResult = evaluateQualification(
        agentResponse.qualificationSignals
      );
    }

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
