-- Demo agent: conversations, mailbox structure, and lead qualification tracking

-- Demo mailboxes/accounts for the agent to showcase
CREATE TABLE demo_mailboxes (
  id TEXT PRIMARY KEY,
  account_name TEXT NOT NULL,
  email_domain TEXT NOT NULL,
  account_type TEXT NOT NULL DEFAULT 'client',
  created_at TEXT NOT NULL
);

-- Demo emails to populate the mailboxes
CREATE TABLE demo_emails (
  id TEXT PRIMARY KEY,
  mailbox_id TEXT NOT NULL,
  subject TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL,
  received_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'inbox',
  FOREIGN KEY (mailbox_id) REFERENCES demo_mailboxes(id)
);

-- Agent conversations with prospects
CREATE TABLE demo_conversations (
  id TEXT PRIMARY KEY,
  prospect_email TEXT,
  prospect_name TEXT,
  prospect_company TEXT,
  conversation_state TEXT NOT NULL DEFAULT 'greeting',
  messages_count INTEGER NOT NULL DEFAULT 0,
  qualified BOOLEAN,
  qualification_reason TEXT,
  booking_link_sent BOOLEAN DEFAULT FALSE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  ended_at TEXT
);

-- Individual messages in a conversation
CREATE TABLE demo_conversation_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text',
  created_at TEXT NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES demo_conversations(id)
);

-- Prospect qualification tracking
CREATE TABLE demo_leads (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT,
  role TEXT,
  account_count_estimate TEXT,
  feature_interests TEXT,
  budget_level TEXT,
  demo_interest BOOLEAN,
  booking_url_sent BOOLEAN DEFAULT FALSE,
  follow_up_needed BOOLEAN DEFAULT FALSE,
  created_at TEXT NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES demo_conversations(id)
);

-- Indices for performance
CREATE INDEX demo_emails_mailbox_id ON demo_emails (mailbox_id);
CREATE INDEX demo_conversation_messages_conversation_id ON demo_conversation_messages (conversation_id);
CREATE INDEX demo_conversations_created_at ON demo_conversations (created_at);
CREATE INDEX demo_leads_conversation_id ON demo_leads (conversation_id);
CREATE INDEX demo_leads_email ON demo_leads (email);
