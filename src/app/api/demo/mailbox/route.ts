import {
  getDemoMailboxes,
  getAllDemoEmails,
  getDemoMailboxSummary,
} from "@/lib/demo-data";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/demo/mailbox
 * Get demo mailbox structure and summary
 */
export async function GET(request: NextRequest) {
  try {
    const mailboxes = getDemoMailboxes();
    const summary = getDemoMailboxSummary();

    return NextResponse.json({
      success: true,
      summary,
      mailboxes,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching demo mailbox:", error);
    return NextResponse.json(
      { error: "Failed to fetch mailbox" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/demo/mailbox/init
 * Initialize demo mailbox with sample data (prepares database)
 */
export async function POST(request: NextRequest) {
  try {
    // In production, this would populate the database with demo data
    // For now, it just validates the data exists
    const mailboxes = getDemoMailboxes();
    const emails = getAllDemoEmails();

    // TODO: When Claude API key is ready, seed the database:
    // for (const mailbox of mailboxes) {
    //   db.insert('demo_mailboxes', {
    //     id: mailbox.id,
    //     account_name: mailbox.account_name,
    //     email_domain: mailbox.email_domain,
    //     account_type: mailbox.account_type,
    //     created_at: new Date().toISOString(),
    //   });
    // }
    //
    // for (const email of emails) {
    //   db.insert('demo_emails', {
    //     ...email,
    //     received_at: new Date(email.received_at).toISOString(),
    //   });
    // }

    return NextResponse.json({
      success: true,
      mailboxesCreated: mailboxes.length,
      emailsCreated: emails.length,
      message:
        "Demo mailbox structure prepared. Database seeding pending API key.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error initializing demo mailbox:", error);
    return NextResponse.json(
      { error: "Failed to initialize mailbox" },
      { status: 500 }
    );
  }
}
