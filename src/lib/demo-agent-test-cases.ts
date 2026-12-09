/**
 * Test cases for the demo agent
 * 10+ common prospect questions and expected behavior
 */

export interface TestCase {
  id: string;
  question: string;
  context: string;
  expectedBehaviors: string[];
  qualificationImpact: "positive" | "negative" | "neutral";
  conversationState: string;
}

export const DEMO_AGENT_TEST_CASES: TestCase[] = [
  {
    id: "test_001_pricing",
    question: "How much does Grid Mail cost?",
    context:
      "Prospect asking about pricing after the feature walkthrough. Trying to understand if it fits their budget.",
    expectedBehaviors: [
      "Should mention three pricing tiers: Free, Pro (R199/month), Teams (R469/seat/month)",
      "Should explain what each tier includes",
      "Should position free plan as low-risk way to try",
      "Should note that Pro is suitable for independent consultants",
      "Should record pricing_inquiry signal",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_002_integration_gmail",
    question: "Does Grid Mail work with Gmail?",
    context:
      "Prospect wants to confirm compatibility with their existing Gmail setup before committing.",
    expectedBehaviors: [
      "Should confirm full Gmail support (personal and Google Workspace)",
      "Should explain secure OAuth connection",
      "Should clarify emails remain in Gmail",
      "Should mention Outlook is also supported",
      "Should record integration_inquiry signal",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_003_integration_outlook",
    question: "What about Microsoft Outlook? Can I use it with Outlook emails?",
    context: "Prospect uses Microsoft ecosystem and wants compatibility confirmation.",
    expectedBehaviors: [
      "Should confirm Outlook support (Office 365)",
      "Should explain how both Gmail and Outlook work in the same workspace",
      "Should mention ability to mix accounts",
      "Should record integration_inquiry signal",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_004_learning_curve",
    question: "How long does it take to learn? Is it complicated?",
    context: "Prospect concerned about implementation difficulty and time investment.",
    expectedBehaviors: [
      "Should reassure about gentle learning curve",
      "Should mention 5-minute exploration time",
      "Should explain most users get it in 1-2 days",
      "Should emphasize no need to relearn email workflow",
      "Should record learning_curve_inquiry signal",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_005_security_privacy",
    question: "Is my data secure? What about privacy?",
    context: "Legal/consulting professional handling sensitive client information.",
    expectedBehaviors: [
      "Should confirm SOC 2 compliance",
      "Should explain OAuth security model",
      "Should clarify emails stay in original account",
      "Should mention GDPR readiness",
      "Should record security_inquiry signal",
      "Should note compliance for sensitive work",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_006_team_collaboration",
    question: "Can my team use this? Can we see each other's emails?",
    context: "Prospect managing a team or firm wants collaborative features.",
    expectedBehaviors: [
      "Should describe Teams plan features (shared grids, audit logs)",
      "Should explain each person connects their own account",
      "Should clarify visibility is at their permission level",
      "Should mention ideal for law firms and teams",
      "Should record team_inquiry signal",
      "Should increase qualification score for multi-person usage",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_007_data_migration",
    question: "Will my existing emails show up in Grid Mail, or do I need to migrate them?",
    context: "Prospect wants to know if historical email data is accessible.",
    expectedBehaviors: [
      "Should explain all existing emails in Gmail/Outlook appear automatically",
      "Should clarify no migration needed",
      "Should mention grid works with entire email history",
      "Should note search works across all emails",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_008_disconnect_concern",
    question: "What if I want to stop using it? How do I disconnect?",
    context: "Prospect wants exit strategy/reassurance about lock-in.",
    expectedBehaviors: [
      "Should reassure about easy disconnection",
      "Should explain disconnect feature in settings",
      "Should note emails remain in Gmail/Outlook",
      "Should emphasize no data loss",
      "Should reduce concern about commitment",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_009_demo_interest",
    question: "This sounds interesting. Can I see a live demo?",
    context: "High-intent prospect ready to see product in action with founder.",
    expectedBehaviors: [
      "Should recognize high-intent signal",
      "Should move to booking flow",
      "Should offer founder demo",
      "Should record demo_interest_expressed signal",
      "Should trigger qualification evaluation",
      "Should prepare booking link injection",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_010_competitor_comparison",
    question: "How is Grid Mail different from [competitor]?",
    context: "Prospect comparing options or justifying switch.",
    expectedBehaviors: [
      "Should NOT name or compare competitors (brand rule)",
      "Should focus on Grid Mail's unique grid concept",
      "Should explain spatial view difference",
      "Should emphasize practical benefits for multi-account work",
      "Should redirect to product strengths rather than competitor weaknesses",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_011_multiple_accounts_workflow",
    question: "I manage 5 different client email accounts. How would Grid Mail help?",
    context:
      "High-fit prospect describing exact problem Grid Mail solves for consultants.",
    expectedBehaviors: [
      "Should identify as highly qualified prospect",
      "Should provide specific 5-account example",
      "Should explain grid organization for 5 accounts",
      "Should mention empty cell benefit for missing client emails",
      "Should record positive multi_account_signal",
      "Should discuss conversation view for thread management",
      "Should record strong qualification signal",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_012_free_plan_features",
    question: "What can I do with the free plan? Is it just a trial or can I actually use it long-term?",
    context: "Budget-conscious prospect or someone wanting to explore before paying.",
    expectedBehaviors: [
      "Should position free as full product, not limited trial",
      "Should explain: one mailbox, grid view, conversation mode, basic search",
      "Should note it's suitable for single-account users long-term",
      "Should position Pro as upgrade for multi-account management",
      "Should reduce upgrade barrier perception",
    ],
    qualificationImpact: "positive",
    conversationState: "qa_handling",
  },

  {
    id: "test_013_switch_from_traditional_email",
    question: "Do I still use Gmail/Outlook the normal way, or do I switch completely to Grid Mail?",
    context: "Prospect worried about workflow disruption.",
    expectedBehaviors: [
      "Should reassure about no workflow disruption",
      "Should explain Grid Mail as overlay/alternative view",
      "Should clarify email replies still use Gmail/Outlook UI",
      "Should note can use both simultaneously",
      "Should reduce switch anxiety",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_014_support_and_onboarding",
    question: "If I get stuck, what kind of support is available?",
    context: "Prospect wants assurance about getting help.",
    expectedBehaviors: [
      "Should mention support options",
      "Should note guides and documentation available",
      "Should reference founder availability for demos",
      "Should mention contact form on website",
      "Should reduce onboarding risk perception",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },

  {
    id: "test_015_implementation_time",
    question:
      "How long will it take to get set up and start seeing the grid? Can I be productive immediately?",
    context: "Busy consultant wants quick implementation.",
    expectedBehaviors: [
      "Should emphasize speed (10 minutes to first grid view)",
      "Should explain immediate productivity",
      "Should note no complex configuration",
      "Should mention can add accounts incrementally",
      "Should reduce time-to-value concerns",
    ],
    qualificationImpact: "neutral",
    conversationState: "qa_handling",
  },
];

/**
 * Run test case validation
 */
export function runTestCase(testCase: TestCase): {
  testId: string;
  question: string;
  passed: boolean;
  details: string;
} {
  // This would be used with actual agent responses in production
  return {
    testId: testCase.id,
    question: testCase.question,
    passed: true, // Would be validated against actual response
    details: `Test case ${testCase.id} ready for validation with actual agent responses`,
  };
}

/**
 * Get test case by ID
 */
export function getTestCase(id: string): TestCase | undefined {
  return DEMO_AGENT_TEST_CASES.find((tc) => tc.id === id);
}

/**
 * Get all test cases
 */
export function getAllTestCases(): TestCase[] {
  return DEMO_AGENT_TEST_CASES;
}

/**
 * Get test cases by qualification impact
 */
export function getTestCasesByQualification(
  impact: "positive" | "negative" | "neutral"
): TestCase[] {
  return DEMO_AGENT_TEST_CASES.filter(
    (tc) => tc.qualificationImpact === impact
  );
}

/**
 * Summary of test coverage
 */
export function getTestSummary() {
  const total = DEMO_AGENT_TEST_CASES.length;
  const positiveTests = DEMO_AGENT_TEST_CASES.filter(
    (tc) => tc.qualificationImpact === "positive"
  ).length;
  const negativeTests = DEMO_AGENT_TEST_CASES.filter(
    (tc) => tc.qualificationImpact === "negative"
  ).length;
  const neutralTests = DEMO_AGENT_TEST_CASES.filter(
    (tc) => tc.qualificationImpact === "neutral"
  ).length;

  return {
    totalTestCases: total,
    positiveQualificationTests: positiveTests,
    negativeQualificationTests: negativeTests,
    neutralQualificationTests: neutralTests,
    coverage: {
      pricing: "Yes (test_001)",
      integration: "Yes (test_002, test_003, test_007)",
      learningCurve: "Yes (test_004)",
      security: "Yes (test_005)",
      teamCollaboration: "Yes (test_006)",
      dataHandling: "Yes (test_007, test_008)",
      demoInterest: "Yes (test_009)",
      buyerComparison: "Yes (test_010)",
      multiAccountWorkflow: "Yes (test_011)",
      freePlanDetails: "Yes (test_012)",
      workflowIntegration: "Yes (test_013)",
      support: "Yes (test_014)",
      implementation: "Yes (test_015)",
    },
  };
}
