# Demo Agent Integration Points

This document outlines how the demo agent integrates with the Grid Mail system for prospect qualification and lead booking.

## Overview

The demo agent automates prospect walkthroughs through five conversation phases:
1. **Greeting** - Welcome and initial qualification
2. **Understanding Workflow** - Learn about their email management needs
3. **Feature Walkthrough** - Show Grid Mail's grid concept with realistic examples
4. **Q&A Handling** - Answer common questions, detect qualification signals
5. **Qualification & Booking** - Evaluate fit and pass qualified leads to founder

## Conversation Flow State Machine

```
START
  ↓
[greeting] ← prospect acknowledges
  ↓
[understanding_workflow] ← they describe their workflow
  ↓
[feature_walkthrough] ← they want to see examples
  ↓
[qa_handling] ← multiple turns of Q&A
  ├─→ [booking] if demo_interest expressed + qualified
  ├─→ [qualification] if conversation ends
  ↓
[ended] ← conversation complete
```

## Qualification Signals

The agent tracks qualification signals throughout the conversation:

### Positive Signals (increase qualification score)
- `mentioned_multiple_accounts` - Prospect manages 3+ accounts
- `pain_point_mentioned` - Expressed frustration with current workflow
- `integration_inquiry` - Asked about Gmail/Outlook support
- `pricing_inquiry` - Interested in cost structure
- `security_inquiry` - Concerned about data protection (shows seriousness)
- `team_inquiry` - Needs multi-person features
- `demo_interest_expressed` - Asked for or suggested demo

### Negative Signals (decrease qualification score)
- `single_account_only` - Only manages one account
- `switching_cost_concern` - Worried about workflow disruption
- `no_budget` - Explicitly budget-constrained
- `competitor_preference` - Expressed preference for another tool

### Neutral Signals (don't affect score)
- `learning_curve_inquiry` - Just informational
- `free_plan_question` - Exploring options
- `implementation_time_question` - Just timing

## Qualification Evaluation

The agent evaluates qualification after collecting signals:

```typescript
interface QualificationResult {
  qualified: boolean;        // true if qualified
  confidence: number;        // 0-1 confidence score
  reason: string;           // 'fits_target_profile' | 'uncertain_fit'
}
```

**Qualification Threshold: net signal score > 0.4**

A prospect is qualified for founder demo if:
- Multiple accounts mentioned OR
- Clear pain points expressed AND
- Showed interest in demo/features

## Integration Point 1: Booking Flow

### When Triggered
1. Agent detects demo interest
2. Qualification evaluation shows qualified = true
3. Agent generates booking message

### Booking Link Injection
```
Current placeholder message:
"👉 **Book a demo here:** [Booking link will be inserted with founder's calendar]"

Production flow:
1. Founder provides Calendly URL or booking system link
2. URL injected into agent message template
3. Prospect clicks link to book directly
4. Founder receives calendar notification
5. Lead record created with prospect details
```

### Implementation Steps (when CLAUDE_API_KEY is ready)
1. Store founder's booking URL in environment: `DEMO_BOOKING_URL`
2. Create lead record in `demo_leads` table with:
   - Prospect email
   - Prospect name
   - Company (if provided)
   - Feature interests
   - Estimated account count
   - Conversation ID reference
3. Generate unique booking link with lead context
4. Send booking confirmation email to prospect
5. Notify founder of qualified lead

### Data Captured at Booking
```sql
INSERT INTO demo_leads (
  id,
  conversation_id,
  email,
  name,
  company,
  role,
  account_count_estimate,
  feature_interests,
  demo_interest,
  booking_url_sent,
  created_at
) VALUES (...)
```

## Integration Point 2: Tracking & Logging

### Conversation Logging

Each conversation is logged with full history:

```sql
-- Conversation record
INSERT INTO demo_conversations (
  id,
  prospect_email,
  prospect_name,
  prospect_company,
  conversation_state,
  messages_count,
  qualified,
  qualification_reason,
  booking_link_sent,
  created_at,
  updated_at,
  ended_at
) VALUES (...)

-- Individual messages
INSERT INTO demo_conversation_messages (
  id,
  conversation_id,
  role,              -- 'user' | 'agent'
  content,
  message_type,      -- 'text' | 'question' | 'feature_highlight' | 'qualification_signal'
  created_at
) VALUES (...)
```

### Qualification Logging

Each conversation creates a lead record:

```sql
INSERT INTO demo_leads (
  id,
  conversation_id,
  email,
  name,
  company,
  role,
  account_count_estimate,
  feature_interests,
  budget_level,
  demo_interest,
  follow_up_needed,
  created_at
) VALUES (...)
```

### Available Metrics
- Total conversations started
- Average conversation length
- Qualification rate (% of conversations qualified)
- Common questions asked
- Feature interests by prospect type
- Booking conversion rate
- Time-to-qualification

## Integration Point 3: API Endpoints

### Starting a Conversation
```
POST /api/demo/agent/start
Body: {
  email: string,
  name: string,
  company?: string
}
Response: {
  conversationId: string,
  prospect: ProspectProfile,
  message: string,
  nextState: ConversationState
}
```

### Processing Messages
```
POST /api/demo/agent/message
Body: {
  conversationId: string,
  userMessage: string,
  conversationState: ConversationState,
  prospect: ProspectProfile
}
Response: {
  conversationId: string,
  agentMessage: string,
  nextState: ConversationState,
  qualificationSignals: QualificationSignal[],
  qualificationResult: QualificationResult,
  bookingReady: boolean
}
```

### Mailbox Information
```
GET /api/demo/mailbox
Response: {
  summary: MailboxSummary,
  mailboxes: DemoMailbox[]
}

POST /api/demo/mailbox/init
Response: {
  mailboxesCreated: number,
  emailsCreated: number,
  message: string
}
```

## Integration Point 4: Claude API Integration (When Key Available)

Once `CLAUDE_API_KEY` environment variable is set:

### Enhanced Agent Responses
```typescript
// Current: Rule-based Q&A from fixed database
// When ready: Use Claude API for:
// - More natural, context-aware responses
// - Better handling of unanticipated questions
// - Improved conversation flow
// - Semantic understanding of prospect signals

const response = await callClaudeAPI({
  model: 'claude-3-5-sonnet-20241022',
  messages: [
    { role: 'user', content: userMessage },
    // With conversation history
  ],
  system: `You are the Grid Mail demo agent. Your role is to:
    - Help prospects understand Grid Mail's grid inbox concept
    - Walk through how it handles multi-account email management
    - Answer questions about features, pricing, and integrations
    - Identify if they're a good fit for a founder demo
    
    Grid Mail positioning: Clear, practical voice. Lead with grid concept.
    Avoid: guaranteed results, security claims, competitor comparisons.
  `
});
```

### Database Persistence
```typescript
// Save conversation and lead when Claude response is received
await db.insert('demo_conversation_messages', {
  id: messageId,
  conversation_id: conversationId,
  role: 'agent',
  content: response.text,
  message_type: detectMessageType(response.text),
  created_at: new Date().toISOString()
});

// Update qualification if signals detected
await db.update('demo_conversations', {
  id: conversationId,
  qualified: evaluateQualification(signals),
  updated_at: new Date().toISOString()
});
```

## Data Model

### demo_mailboxes
Client account structure for walkthrough examples:
- id, account_name, email_domain, account_type, created_at

### demo_emails
Sample emails in each mailbox (realistic workflow patterns):
- id, mailbox_id, subject, sender_email, sender_name, body, received_at, status

### demo_conversations
Prospect conversation records:
- id, prospect_email, prospect_name, prospect_company
- conversation_state, messages_count
- qualified, qualification_reason
- booking_link_sent, created_at, updated_at, ended_at

### demo_conversation_messages
Individual messages in conversation:
- id, conversation_id, role, content, message_type, created_at

### demo_leads
Qualified lead records for founder follow-up:
- id, conversation_id, email, name, company, role
- account_count_estimate, feature_interests, budget_level
- demo_interest, booking_url_sent, follow_up_needed, created_at

## Future Enhancements

### Phase 1 (Current)
- ✅ Demo mailbox structure with realistic data
- ✅ Agent state machine and conversation flow
- ✅ Rule-based Q&A and qualification logic
- ⏳ API endpoints (ready, awaiting database connection)
- ⏳ Booking flow integration (placeholder, waiting for founder URL)

### Phase 2 (When Claude API Key Available)
- Claude-powered natural responses
- Persistent database storage
- Real-time conversation tracking
- Qualification metric collection

### Phase 3 (Optimization)
- Multi-language support
- A/B testing conversation flows
- Sentiment analysis of prospects
- Automated follow-up sequences
- Integration with founder calendar API
- Analytics dashboard

## Testing

Run test cases to validate agent behavior:
```
Test cases cover 15+ scenarios including:
- Pricing inquiries
- Integration questions (Gmail, Outlook)
- Security & privacy concerns
- Team collaboration features
- Learning curve expectations
- Demo interest signals
- Multi-account workflow identification
- Budget and commitment concerns
```

## Monitoring & Alerting

When database is active, monitor:
1. **Conversation completion rate** - % of started conversations that reach qualification
2. **Qualification rate** - % of conversations resulting in qualified leads
3. **Average conversation length** - messages per conversation
4. **Time-to-qualification** - minutes from start to booking
5. **Feature interest patterns** - which features prospects ask about most
6. **Drop-off points** - where conversations end without qualification

## Handoff to Founder

When a prospect is qualified:
1. Lead created in `demo_leads` table with full context
2. Booking link sent in agent message
3. Founder receives calendar notification of booking
4. Prospect profile available for founder review:
   - What workflow they described
   - Which features interested them
   - Any concerns raised
   - Conversation transcript
5. Founder can personalize demo based on prospect signals

## Security & Privacy

- No email credentials stored
- Conversations logged with prospect consent
- PII handled per GDPR/privacy policy
- Qualified leads eligible for contact (booking link implies consent)
- Unqualified leads: follow-up only if explicitly interested

## Success Criteria

Demo agent is successful when:
- ✅ Runs without errors with or without API key
- ✅ Collects sufficient signals for 90%+ qualification accuracy
- ✅ Books 30%+ of conversations with founder
- ✅ Average conversation length 5-10 messages
- ✅ Founder receives 5+ qualified leads per week (at scale)
- ✅ Handoff to founder is smooth and actionable
