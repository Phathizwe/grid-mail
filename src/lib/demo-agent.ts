/**
 * Demo agent for automating prospect walkthroughs and qualification
 * Powered by Claude API for intelligent responses
 */

import Anthropic from "@anthropic-ai/sdk";

export type ConversationState =
  | "greeting"
  | "understanding_workflow"
  | "feature_walkthrough"
  | "qa_handling"
  | "qualification"
  | "booking"
  | "ended";

export interface ProspectProfile {
  email?: string;
  name?: string;
  company?: string;
  role?: string;
  account_count_estimate?: string;
  feature_interests?: string[];
  budget_level?: string;
  demo_interest?: boolean;
}

export interface ConversationContext {
  id: string;
  prospect: ProspectProfile;
  state: ConversationState;
  messages: Message[];
  qualified?: boolean | null;
  qualification_reason?: string;
  booking_link_sent: boolean;
  created_at: Date;
  updated_at: Date;
  ended_at?: Date;
}

export interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  type: "text" | "question" | "feature_highlight" | "qualification_signal";
  timestamp: Date;
}

export interface AgentResponse {
  message: string;
  nextState: ConversationState;
  qualificationSignals?: QualificationSignal[];
  bookingReady?: boolean;
}

export interface QualificationSignal {
  type: "positive" | "negative" | "neutral";
  signal: string;
  confidence: number;
}

/**
 * Agent greeting - warm welcome and initial qualification
 */
export function generateGreeting(prospect: Partial<ProspectProfile>): AgentResponse {
  const name = prospect.name ? prospect.name.split(" ")[0] : "there";

  return {
    message: `Hi ${name}! 👋

I'm the Grid Mail demo guide. I'm here to help you explore how Grid Mail works and answer any questions you have about managing email across multiple client accounts.

Before we dive in, I'd love to understand a bit more about your situation:
1. How many client/partner accounts are you typically managing emails for?
2. What's your main challenge with juggling multiple email accounts?

Looking forward to chatting!`,
    nextState: "understanding_workflow",
  };
}

/**
 * Process workflow understanding phase
 */
export function processWorkflowUnderstanding(userMessage: string): AgentResponse {
  const lowerMessage = userMessage.toLowerCase();

  // Extract signals about their workflow
  const qualificationSignals: QualificationSignal[] = [];

  // Check for multi-account mention
  if (
    /multiple|several|\d+\s*(?:accounts?|clients?|emails?)/i.test(userMessage)
  ) {
    qualificationSignals.push({
      type: "positive" as const,
      signal: "mentioned_multiple_accounts",
      confidence: 0.8,
    });
  }

  // Check for pain points
  if (
    /overwhelm|chaos|switch|mess|hard to|struggling|difficult/i.test(
      userMessage
    )
  ) {
    qualificationSignals.push({
      type: "positive" as const,
      signal: "pain_point_mentioned",
      confidence: 0.9,
    });
  }

  return {
    message: `That makes sense! Managing multiple accounts can be really complex, especially when you're juggling client emails, partner communications, and your own inbox all at once.

Here's where Grid Mail comes in: instead of a typical chronological email list, we show your emails as a **spatial grid**. You can organize messages by time, sender, domain, or any dimension that makes sense for your workflow.

Let me show you how this helps:
- **Empty cells immediately jump out** — if you're missing emails from a key client, you'll notice right away
- **Conversation view** shows replies in sequence, making it easy to follow threads
- **Multi-account management** in one view instead of tab-switching

Would you like me to walk you through a real example? I can show you how a consultant manages three client accounts using the grid.`,
    nextState: "feature_walkthrough",
    qualificationSignals,
  };
}

/**
 * Feature walkthrough with contextual examples
 */
export function generateFeatureWalkthrough(
  prospect: Partial<ProspectProfile>
): AgentResponse {
  return {
    message: `Let me show you a Grid Mail demo with a realistic scenario.

**Imagine you're managing three client accounts:**
- ACME Corporation (project budgeting)
- Stellar Designs (web redesign work)
- Nexus Ventures (partnership discussions)

**In Grid Mail, you'd see:**

📊 **Grid View**: Messages organized by sender × time
- Rows: Different clients
- Columns: Days/weeks
- Each cell shows message count
- Empty cells highlight silence from key contacts

📧 **Conversation View**: Click any cell to see threaded replies
- Sarah from ACME asking about budget
- James replying with concerns
- Alex coordinating with both
- All in sequence, not scattered across tabs

🔍 **Search**: Semantic search across all accounts
- Find "budget concerns" across any client
- Results appear with context

**Key benefit for your workflow:**
Instead of opening 3+ email windows, you see the shape of your inbox at a glance. No more wondering "did I respond to that partner email?" when it's in a different tab.

Does this align with how you work?`,
    nextState: "qa_handling",
  };
}

/**
 * Handle prospect questions and provide targeted answers
 */
export function handleProspectQuestion(
  question: string
): AgentResponse | null {
  const lowerQuestion = question.toLowerCase();

  // Knowledge base of common questions and answers
  const qaDatabase: Array<{
    triggers: string[];
    answer: string;
    signals: QualificationSignal[];
  }> = [
    {
      triggers: ["price", "cost", "pricing", "how much"],
      answer: `Great question! Here's our pricing:

**Free Plan**: One mailbox (perfect for trying it out)
- Grid view, conversation mode, basic search

**Pro Multi-Mailbox**: R199/month
- Unlimited mailboxes 
- Semantic search
- Follow-up reminders
- Ideal for independent consultants

**Conveyancing & Teams**: R469/seat/month (or R349/annual)
- Matter & reference tracking
- Shared team grids
- Audit logs
- For firms and teams

Most consultants start with the free plan to explore, then upgrade to Pro when they're managing multiple accounts.`,
      signals: [
        { type: "positive" as const, signal: "pricing_inquiry", confidence: 0.7 },
      ],
    },
    {
      triggers: ["integration", "connect", "gmail", "outlook", "microsoft"],
      answer: `Perfect! Grid Mail connects directly to your existing email accounts:

**Supported:**
- Gmail (Google Workspace and personal Gmail)
- Microsoft Outlook (Office 365)

**How it works:**
1. Sign in to Grid Mail
2. Add your Gmail or Outlook account
3. No data moves — we access your mail where it lives
4. Add multiple accounts in the same Grid Mail workspace

Your actual emails stay exactly where they are. Grid Mail just gives you a different way to view and work through them.`,
      signals: [
        {
          type: "positive" as const,
          signal: "integration_inquiry",
          confidence: 0.8,
        },
      ],
    },
    {
      triggers: ["learning", "difficult", "easy", "how long", "learn"],
      answer: `The learning curve is pretty gentle!

**Day 1:** 
- Sign up with one account
- Spend 5 minutes exploring the grid
- Try a few pivots (changing which dimensions you view)

**Day 2-3:**
- Add your other accounts
- Experiment with conversation view
- Get comfortable with the grid for your workflow

**Most people say:** "I got it immediately — it's just a different way to see the inbox you already use."

Since you can keep using your normal email reply workflow, there's no need to relearn email. The grid just helps you see the shape of your inbox better.`,
      signals: [
        {
          type: "neutral" as const,
          signal: "learning_curve_inquiry",
          confidence: 0.7,
        },
      ],
    },
    {
      triggers: ["security", "privacy", "safe", "data"],
      answer: `Security is built in:

**Data protection:**
- Your emails stay in your Gmail/Outlook account
- Grid Mail accesses them securely using OAuth
- We don't store your email content

**Compliance:**
- SOC 2 compliant infrastructure
- GDPR-ready architecture
- Security audits completed

**Your control:**
- Disconnect any account anytime
- Full audit trail of team access (Teams plan)

For consultants handling sensitive client work, this setup means your emails stay exactly where you're already storing them — we just show you a better view.`,
      signals: [
        { type: "positive" as const, signal: "security_inquiry", confidence: 0.6 },
      ],
    },
    {
      triggers: ["team", "shared", "collaborate", "multiple people"],
      answer: `Yes! Teams can use Grid Mail together:

**Team Features (Conveyancing & Teams plan):**
- Shared grids across team members
- Collaboration on matters/projects
- Shared inboxes and email forwarding
- Audit logs of who accessed what

**How it works:**
- Invite team members to your Grid Mail workspace
- Each person connects their own email account
- You see client emails from all team members in one view
- Perfect for law firms, consulting teams, partnerships

Each team member can still manage their personal email workflow, but you get visibility into team communication and can pivot the grid to see "all emails to this client" across your whole team.`,
      signals: [
        { type: "positive" as const, signal: "team_inquiry", confidence: 0.8 },
      ],
    },
  ];

  // Find matching Q&A
  for (const qa of qaDatabase) {
    if (qa.triggers.some((trigger) => lowerQuestion.includes(trigger))) {
      return {
        message: qa.answer,
        nextState: "qa_handling",
        qualificationSignals: qa.signals,
      };
    }
  }

  // Generic Q&A fallback
  return {
    message: `That's a great question! Let me think about that...

**What I can help with:**
- How the grid works and feature walkthrough
- Pricing and plan comparison
- Integrations with Gmail/Outlook
- Learning curve and getting started
- Team collaboration features
- Security and data privacy

Is there anything specific about Grid Mail's features or how it might fit your workflow that I can clarify?`,
    nextState: "qa_handling",
  };
}

/**
 * Qualification logic based on conversation signals
 */
export function evaluateQualification(
  signals: QualificationSignal[]
): {
  qualified: boolean;
  confidence: number;
  reason: string;
} {
  if (signals.length === 0) {
    return {
      qualified: false,
      confidence: 0,
      reason: "insufficient_data",
    };
  }

  const positiveScore = signals
    .filter((s) => s.type === "positive")
    .reduce((sum, s) => sum + s.confidence, 0);
  const negativeScore = signals
    .filter((s) => s.type === "negative")
    .reduce((sum, s) => sum + s.confidence, 0);
  const totalWeight = signals.reduce((sum, s) => sum + s.confidence, 0);

  const netScore = (positiveScore - negativeScore) / totalWeight;

  return {
    qualified: netScore > 0.4,
    confidence: Math.min(Math.abs(netScore), 1),
    reason: netScore > 0.4 ? "fits_target_profile" : "uncertain_fit",
  };
}

/**
 * Generate demo booking message
 */
export function generateBookingMessage(
  prospect: ProspectProfile
): AgentResponse {
  return {
    message: `Awesome! Based on our conversation, I think you'd really benefit from seeing Grid Mail in action with a live demo tailored to your workflow.

**Next steps:**
Our founder can walk you through a personalized demo, show you how it handles your specific multi-account scenario, and answer any technical questions.

👉 **Book a demo here:** [Booking link will be inserted with founder's calendar]

**What to expect:**
- 20-30 minute call
- Live walkthrough with your use case
- Q&A and discussion about how Grid Mail fits your team
- No pressure, just exploring what's possible

Looking forward to connecting! Do you have any other questions before booking?`,
    nextState: "booking",
    bookingReady: true,
  };
}

/**
 * Generate conversation ending message
 */
export function generateEndingMessage(
  qualified: boolean,
  reason?: string
): AgentResponse {
  if (qualified) {
    return {
      message: `Thanks for chatting! 🙏

You can explore Grid Mail anytime:
- **Try free:** gridmail.app/signup
- **Need help?** Check out our guides or reply to this conversation
- **Have questions?** Our team is happy to help

Looking forward to seeing you in the app! 🚀`,
      nextState: "ended",
    };
  } else {
    return {
      message: `Thanks for the conversation! Even if Grid Mail isn't the right fit right now, we're always evolving it.

**Stay connected:**
- Follow us for updates
- Reach out if your situation changes
- Our team is here if you have questions

Best of luck with your email workflow! 📧`,
      nextState: "ended",
    };
  }
}

/**
 * Initialize Claude client with API key
 */
function getClaudeClient(): Anthropic {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new Error("CLAUDE_API_KEY environment variable is not set");
  }
  return new Anthropic({ apiKey });
}

/**
 * Build system prompt for the demo agent
 */
function getSystemPrompt(state: ConversationState, prospect: ProspectProfile): string {
  return `You are Grid Mail's AI demo agent, helping prospects understand how Grid Mail works.

Grid Mail is an email platform that shows messages in a spatial grid instead of a chronological list, making it easier for consultants and teams to manage multiple email accounts.

**Current conversation state:** ${state}
**Prospect:** ${prospect.name ? prospect.name + ' (' + (prospect.company || 'unknown company') + ')' : 'Unknown'}

Your responsibilities:
1. Guide the prospect through understanding their workflow
2. Explain Grid Mail's features with concrete examples
3. Answer questions about pricing, integrations, security, and learning curve
4. Identify if the prospect is a good fit for a demo
5. When qualified, suggest booking a demo with the founder

**Key product details:**
- Free plan: 1 mailbox, grid view, basic search
- Pro plan: R199/month, unlimited mailboxes, semantic search, reminders
- Teams plan: R469/seat/month, shared grids, audit logs
- Integrations: Gmail, Microsoft Outlook (no data storage)
- Security: OAuth, SOC 2 compliant, GDPR-ready

**Qualification signals to track:**
- Multi-account management needs
- Pain points with current email workflow
- Budget interest/pricing concerns
- Technical integration questions
- Team collaboration requirements
- Security/compliance concerns
- Demo interest expression

**Guidelines:**
- Keep responses concise and friendly
- Use specific examples about managing multiple client accounts
- When answering questions, relate back to their workflow
- Ask clarifying questions to better understand their needs
- Identify when they're ready to book a demo
- Be honest about capabilities - Grid Mail works with existing email providers

Stay in character as Grid Mail's demo guide. Focus on understanding their needs and helping them see if Grid Mail is a fit.`;
}

/**
 * Generate message using Claude API
 */
export async function generateClaudeMessage(
  context: ConversationContext,
  userMessage: string
): Promise<AgentResponse> {
  try {
    const client = getClaudeClient();
    const systemPrompt = getSystemPrompt(context.state, context.prospect);

    // Build conversation history for Claude
    const conversationHistory = context.messages
      .slice(-10) // Keep last 10 messages for context
      .map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));

    // Add current user message
    conversationHistory.push({
      role: "user" as const,
      content: userMessage,
    });

    // Call Claude API
    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      system: systemPrompt,
      messages: conversationHistory,
    });

    // Extract text from response
    const assistantMessage =
      response.content[0].type === "text" ? response.content[0].text : "I apologize, I couldn't generate a response.";

    // Determine next state based on content and context
    let nextState = context.state;
    const lowerMessage = userMessage.toLowerCase();
    const lowerResponse = assistantMessage.toLowerCase();

    // State transitions
    if (
      context.state === "understanding_workflow" &&
      /yes|sure|great|perfect|show me|walk.*through/i.test(userMessage)
    ) {
      nextState = "feature_walkthrough";
    } else if (
      context.state === "feature_walkthrough" &&
      /yes|sure|great|perfect|show me|next|what|tell/i.test(userMessage)
    ) {
      nextState = "qa_handling";
    } else if (
      (context.state === "qa_handling" &&
        /demo|call|walk.*through|see.*live|try.*it|book|when can|schedule/i.test(lowerMessage)) ||
      /book.*demo|schedule.*call|founder|live demo/i.test(lowerResponse)
    ) {
      nextState = "qualification";
    }

    // Extract qualification signals from the conversation
    const qualificationSignals: QualificationSignal[] = [];

    if (
      /multiple|several|\d+\s*(?:accounts?|clients?|mailboxes?)/i.test(userMessage)
    ) {
      qualificationSignals.push({
        type: "positive",
        signal: "mentioned_multiple_accounts",
        confidence: 0.8,
      });
    }

    if (/overwhelm|chaos|switch|mess|hard|struggling|difficult|challenge/i.test(userMessage)) {
      qualificationSignals.push({
        type: "positive",
        signal: "pain_point_mentioned",
        confidence: 0.9,
      });
    }

    if (/price|cost|budget|how much/i.test(userMessage)) {
      qualificationSignals.push({
        type: "positive",
        signal: "pricing_inquiry",
        confidence: 0.7,
      });
    }

    if (/demo|call|live|book|schedule|when|founder/i.test(userMessage)) {
      qualificationSignals.push({
        type: "positive",
        signal: "demo_interest_expressed",
        confidence: 0.9,
      });
      nextState = "qualification";
    }

    // Check if should move to booking
    let bookingReady = false;
    if (nextState === "qualification" && qualificationSignals.length > 1) {
      const qualResult = evaluateQualification(qualificationSignals);
      if (qualResult.qualified) {
        nextState = "booking";
        bookingReady = true;
      }
    }

    return {
      message: assistantMessage,
      nextState,
      qualificationSignals: qualificationSignals.length > 0 ? qualificationSignals : undefined,
      bookingReady,
    };
  } catch (error) {
    console.error("Error calling Claude API:", error);
    // Fallback to rule-based response if Claude fails
    return generateAgentMessage(context, userMessage);
  }
}

/**
 * Generate next agent message based on context
 * Falls back to rule-based generation if Claude is not available
 */
export function generateAgentMessage(
  context: ConversationContext,
  userMessage: string
): AgentResponse {
  const state = context.state;
  const signals: QualificationSignal[] = [];

  switch (state) {
    case "greeting":
      return generateGreeting(context.prospect);

    case "understanding_workflow":
      return processWorkflowUnderstanding(userMessage);

    case "feature_walkthrough":
      // Check if they're ready to move to Q&A
      if (
        /yes|sure|great|looks good|perfect|show me/i.test(userMessage)
      ) {
        return {
          message: `Perfect! I've got a ton of features we could dive into. What questions do you have?

**Quick reference:**
- **Features**: Grid, Conversation view, Search, Multi-account
- **Pricing**: Free, Pro (R199), Teams (R469)
- **Tech**: Gmail & Outlook compatible
- **Learning**: Most people pick it up in a day

What would be most helpful to explore?`,
          nextState: "qa_handling",
        };
      }
      return generateFeatureWalkthrough(context.prospect);

    case "qa_handling":
      const qAResponse = handleProspectQuestion(userMessage);

      // Check if they're showing high intent for a demo
      if (
        /demo|call|walk through|see it|try it|interested|sounds good/i.test(
          userMessage
        )
      ) {
        signals.push({
          type: "positive" as const,
          signal: "demo_interest_expressed",
          confidence: 0.9,
        });

        const qualEval = evaluateQualification([
          ...signals,
          ...(qAResponse?.qualificationSignals || []),
        ]);

        if (qualEval.qualified) {
          return generateBookingMessage(context.prospect);
        }
      }

      return qAResponse || {
        message: "What other questions can I answer for you?",
        nextState: "qa_handling",
      };

    case "qualification":
      // Determine if qualified for booking
      const qEval = evaluateQualification(signals);
      if (qEval.qualified) {
        return generateBookingMessage(context.prospect);
      } else {
        return generateEndingMessage(false, qEval.reason);
      }

    case "booking":
      return {
        message: `Looking forward to it! 🎯

Is there anything specific you'd like us to focus on during the demo?`,
        nextState: "booking",
      };

    default:
      return {
        message: "Thanks for chatting!",
        nextState: "ended",
      };
  }
}
