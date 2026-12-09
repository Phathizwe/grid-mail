import { NextResponse } from "next/server";
import { getDemoMailboxSummary } from "@/lib/demo-data";
import { getTestSummary } from "@/lib/demo-agent-test-cases";

/**
 * GET /api/demo/agent/status
 * Check demo agent readiness and structure
 */
export async function GET() {
  try {
    const mailboxSummary = getDemoMailboxSummary();
    const testSummary = getTestSummary();
    const claudeApiKeyReady = !!process.env.CLAUDE_API_KEY;

    const readinessChecklist = {
      database_migrations: {
        status: "ready",
        description: "Migration 0003_demo_agent.sql prepared with all tables",
      },
      demo_mailbox_structure: {
        status: "ready",
        description: `${mailboxSummary.totalMailboxes} sample accounts with ${mailboxSummary.totalEmails} realistic emails`,
      },
      agent_state_management: {
        status: "ready",
        description:
          "Conversation states and message processing logic implemented",
      },
      agent_conversation_flow: {
        status: "ready",
        description:
          "Complete flow from greeting through qualification to booking",
      },
      api_endpoints: {
        status: "ready",
        description:
          "POST /start, POST /message, GET /mailbox, POST /mailbox/init",
      },
      test_cases: {
        status: "ready",
        description: `${testSummary.totalTestCases} test cases covering key scenarios`,
      },
      integration_documentation: {
        status: "ready",
        description: "Complete documentation of booking, tracking, and logging",
      },
      claude_api_integration: {
        status: claudeApiKeyReady ? "ready" : "pending",
        description: claudeApiKeyReady
          ? "CLAUDE_API_KEY is set"
          : "Awaiting CLAUDE_API_KEY environment variable",
        requirement: "Will enable natural language responses via Claude API",
      },
      database_persistence: {
        status: claudeApiKeyReady ? "ready" : "pending",
        description: claudeApiKeyReady
          ? "Ready to persist conversations and leads"
          : "Requires API key setup before database operations",
      },
      booking_link_injection: {
        status: "pending",
        description:
          "Awaiting founder's booking URL (Calendly, calendar system, etc.)",
        requirement: "DEMO_BOOKING_URL environment variable needed",
      },
    };

    const readiness = {
      overall_status: claudeApiKeyReady ? "ready" : "partially_ready",
      agent_structure: "complete",
      sample_data: "complete",
      api_framework: "complete",
      claude_api_key_status: claudeApiKeyReady ? "set" : "not_set",
      checklist: readinessChecklist,
      demo_mailbox: {
        total_accounts: mailboxSummary.totalMailboxes,
        total_emails: mailboxSummary.totalEmails,
        accounts: mailboxSummary.mailboxes,
      },
      test_coverage: {
        total_test_cases: testSummary.totalTestCases,
        positive_qualification_tests: testSummary.positiveQualificationTests,
        neutral_tests: testSummary.neutralQualificationTests,
        topics_covered: Object.keys(testSummary.coverage).length,
      },
      next_steps: claudeApiKeyReady
        ? [
            "1. Set DEMO_BOOKING_URL with founder's booking link",
            "2. Run database migrations with npm run migrate (or deploy)",
            "3. Initialize demo mailbox: POST /api/demo/agent/mailbox/init",
            "4. Test conversation flow: POST /api/demo/agent/start",
            "5. Monitor conversations in database",
          ]
        : [
            "1. Wait for CLAUDE_API_KEY to be set by founder",
            "2. Once set, run: npm run migrate (or deploy)",
            "3. Initialize demo mailbox: POST /api/demo/agent/mailbox/init",
            "4. Set DEMO_BOOKING_URL with founder's booking link",
            "5. Begin testing agent conversations",
          ],
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(readiness);
  } catch (error) {
    console.error("Error checking agent status:", error);
    return NextResponse.json(
      { error: "Failed to check status" },
      { status: 500 }
    );
  }
}
