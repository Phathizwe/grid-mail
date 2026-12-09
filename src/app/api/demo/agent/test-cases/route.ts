import {
  getAllTestCases,
  getTestSummary,
  getTestCasesByQualification,
} from "@/lib/demo-agent-test-cases";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/demo/agent/test-cases
 * Get all test cases or filter by qualification impact
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const qualificationFilter = searchParams.get("qualification") as
      | "positive"
      | "negative"
      | "neutral"
      | null;

    let testCases;
    if (qualificationFilter) {
      testCases = getTestCasesByQualification(qualificationFilter);
    } else {
      testCases = getAllTestCases();
    }

    const summary = getTestSummary();

    return NextResponse.json({
      success: true,
      summary,
      testCases,
      count: testCases.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching test cases:", error);
    return NextResponse.json(
      { error: "Failed to fetch test cases" },
      { status: 500 }
    );
  }
}
