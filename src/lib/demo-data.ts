/**
 * Demo data for the agent's sample mailbox
 * Includes 3+ client accounts with realistic email patterns
 */

export interface DemoMailbox {
  id: string;
  account_name: string;
  email_domain: string;
  account_type: string;
}

export interface DemoEmail {
  id: string;
  mailbox_id: string;
  subject: string;
  sender_email: string;
  sender_name: string;
  body: string;
  received_at: string;
  status: string;
}

// Sample mailboxes representing a consultant's client accounts
export const SAMPLE_MAILBOXES: DemoMailbox[] = [
  {
    id: "mb_acme_corp",
    account_name: "ACME Corporation",
    email_domain: "acme-corp.com",
    account_type: "client",
  },
  {
    id: "mb_stellar_designs",
    account_name: "Stellar Designs Ltd",
    email_domain: "stellar-designs.co.uk",
    account_type: "client",
  },
  {
    id: "mb_nexus_ventures",
    account_name: "Nexus Ventures",
    email_domain: "nexus-ventures.io",
    account_type: "client",
  },
  {
    id: "mb_greenfield_law",
    account_name: "Greenfield & Associates",
    email_domain: "greenfield-law.co.za",
    account_type: "client",
  },
];

// Realistic sample emails showing different workflows
export const SAMPLE_EMAILS: DemoEmail[] = [
  // ACME Corp - Project coordination
  {
    id: "email_acme_001",
    mailbox_id: "mb_acme_corp",
    subject: "Q4 Budget Review - Approval Needed",
    sender_email: "sarah.chen@acme-corp.com",
    sender_name: "Sarah Chen",
    body: `Hi,

We need to finalize the Q4 budget allocation by end of week. Can you review the attached proposal and let me know your thoughts?

Key items:
- Marketing spend: $150K
- R&D allocation: $280K
- Operations: $95K

The deadline for board submission is Friday.

Thanks,
Sarah`,
    received_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_acme_002",
    mailbox_id: "mb_acme_corp",
    subject: "Re: Q4 Budget Review - Approval Needed",
    sender_email: "james.williams@acme-corp.com",
    sender_name: "James Williams",
    body: `Sarah,

I've reviewed the numbers. The marketing spend looks high compared to Q3. Can we get more detail on the campaign breakdown?

James`,
    received_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_acme_003",
    mailbox_id: "mb_acme_corp",
    subject: "New Client Onboarding - Timeline",
    sender_email: "alex.patel@acme-corp.com",
    sender_name: "Alex Patel",
    body: `Team,

We have three new clients starting next month. I need to coordinate with both Sarah and James on the onboarding timeline.

Can everyone confirm availability for a call next Tuesday at 2 PM?

Alex`,
    received_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },

  // Stellar Designs - Creative work
  {
    id: "email_stellar_001",
    mailbox_id: "mb_stellar_designs",
    subject: "Website Redesign - Design Review",
    sender_email: "emma.johnson@stellar-designs.co.uk",
    sender_name: "Emma Johnson",
    body: `Hi,

I've uploaded the latest design mockups to the shared folder. Please review and provide feedback by tomorrow.

The client is expecting to see three different homepage concepts:
1. Minimal modern approach
2. Bold, creative direction
3. Conservative professional layout

Which direction resonates most with the brand?

Emma`,
    received_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_stellar_002",
    mailbox_id: "mb_stellar_designs",
    subject: "Re: Website Redesign - Design Review",
    sender_email: "marcus.lee@stellar-designs.co.uk",
    sender_name: "Marcus Lee",
    body: `Emma,

Reviewed the mockups. I think option 2 (bold creative) aligns better with their new brand positioning. The others feel a bit generic.

Can you refine option 2 with the feedback we discussed on color contrast?

Marcus`,
    received_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_stellar_003",
    mailbox_id: "mb_stellar_designs",
    subject: "Client Call Notes - Follow-up Items",
    sender_email: "emma.johnson@stellar-designs.co.uk",
    sender_name: "Emma Johnson",
    body: `Team,

Call notes from this afternoon with the client:

Action items:
1. Update color palette (Marcus - by Friday)
2. Add accessibility audit to spec (Emma - by Wed)
3. Get quote from dev team (Marcus - ASAP)
4. Schedule design sign-off call (All - for next week)

The client is keen to start development in January.

Emma`,
    received_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },

  // Nexus Ventures - Deal flow and partnerships
  {
    id: "email_nexus_001",
    mailbox_id: "mb_nexus_ventures",
    subject: "Partnership Discussion - Series B Support",
    sender_email: "rachel.kumar@nexus-ventures.io",
    sender_name: "Rachel Kumar",
    body: `Hi,

We're evaluating Series B opportunities for three companies in our portfolio. I need to coordinate with the investment team on due diligence timelines.

Can you check with David and Lisa on their availability for a sync next week? We need to cover:
- Financial review timeline
- Reference check process
- Term sheet preparation schedule

Thanks,
Rachel`,
    received_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_nexus_002",
    mailbox_id: "mb_nexus_ventures",
    subject: "Re: Partnership Discussion - Series B Support",
    sender_email: "david.kim@nexus-ventures.io",
    sender_name: "David Kim",
    body: `Rachel,

I'm available Tuesday-Thursday next week. The financial analysis should take 1-2 weeks depending on how complete their data room is.

Also, we should schedule a separate call with our legal team for term sheet review.

David`,
    received_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_nexus_003",
    mailbox_id: "mb_nexus_ventures",
    subject: "Market Opportunity Analysis",
    sender_email: "lisa.chen@nexus-ventures.io",
    sender_name: "Lisa Chen",
    body: `All,

I've completed the market analysis for the three Series B candidates. Key findings:

Company A: Strong market fit, $2.5B TAM, decent competitive positioning
Company B: Niche market, but high growth rate - $500M TAM expanding rapidly  
Company C: Large TAM but crowded market - differentiation unclear

Full analysis is in the shared drive. Happy to discuss priorities.

Lisa`,
    received_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },

  // Greenfield & Associates - Legal work
  {
    id: "email_greenfield_001",
    mailbox_id: "mb_greenfield_law",
    subject: "Contract Review - Commercial Transaction",
    sender_email: "thomas.mthembu@greenfield-law.co.za",
    sender_name: "Thomas Mthembu",
    body: `Hi Team,

We have a contract review for a commercial transaction coming in this week. It's a R5M equipment lease deal that needs attention by Friday.

Who can take the lead on this? We'll need:
- Contract review (1-2 days)
- Risk assessment
- Client presentation (45 min)

Let me know ASAP so I can send the docs to whoever takes it.

Thomas`,
    received_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_greenfield_002",
    mailbox_id: "mb_greenfield_law",
    subject: "Re: Contract Review - Commercial Transaction",
    sender_email: "amahle.nkosi@greenfield-law.co.za",
    sender_name: "Amahle Nkosi",
    body: `Thomas,

I can handle this. Send over the contracts and I'll have preliminary notes by Wednesday.

Do we know if there are any unusual clauses or jurisdictional issues?

Amahle`,
    received_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
  {
    id: "email_greenfield_003",
    mailbox_id: "mb_greenfield_law",
    subject: "Matter Status Updates",
    sender_email: "thomas.mthembu@greenfield-law.co.za",
    sender_name: "Thomas Mthembu",
    body: `Team,

Weekly status update on active matters:

1. ABC Corp IP Protection - In final review (Amahle)
2. XYZ Ltd Litigation Support - Discovery complete, witness prep next week (Junior team)
3. DEF Industries Restructuring - Due diligence phase (Amahle + Sarah)
4. GHI Holdings M&A - Term sheet negotiations ongoing (Partner review)

Please update your respective statuses in the matter tracking system by EOD today.

Thomas`,
    received_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "inbox",
  },
];

/**
 * Get all sample mailboxes for the demo
 */
export function getDemoMailboxes(): DemoMailbox[] {
  return SAMPLE_MAILBOXES;
}

/**
 * Get sample emails for a specific mailbox
 */
export function getDemoEmailsForMailbox(mailboxId: string): DemoEmail[] {
  return SAMPLE_EMAILS.filter((email) => email.mailbox_id === mailboxId);
}

/**
 * Get all sample emails
 */
export function getAllDemoEmails(): DemoEmail[] {
  return SAMPLE_EMAILS;
}

/**
 * Get a summary of the demo mailbox structure
 */
export function getDemoMailboxSummary() {
  return {
    totalMailboxes: SAMPLE_MAILBOXES.length,
    totalEmails: SAMPLE_EMAILS.length,
    mailboxes: SAMPLE_MAILBOXES.map((mb) => ({
      ...mb,
      emailCount: getDemoEmailsForMailbox(mb.id).length,
    })),
  };
}
