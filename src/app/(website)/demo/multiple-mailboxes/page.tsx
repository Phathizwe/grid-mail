'use client';

import { useState } from 'react';

interface Message {
  id: string;
  from: string;
  client: 'A' | 'B';
  subject: string;
  preview: string;
  time: string;
  timeGroup: 'today' | 'yesterday' | 'lastweek';
}

const messages: Message[] = [
  {
    id: '1',
    from: 'Sarah Chen',
    client: 'A',
    subject: 'Q2 Strategy Deck',
    preview: 'Updated slides attached',
    time: '10:24 AM',
    timeGroup: 'today',
  },
  {
    id: '2',
    from: 'Michael Torres',
    client: 'B',
    subject: 'Invoice #2487',
    preview: 'Due May 20',
    time: '9:15 AM',
    timeGroup: 'today',
  },
  {
    id: '3',
    from: 'Sarah Chen',
    client: 'A',
    subject: 'Partnership Follow-up',
    preview: 'Next steps from our call',
    time: 'Yesterday',
    timeGroup: 'yesterday',
  },
  {
    id: '4',
    from: 'Michael Torres',
    client: 'B',
    subject: 'Contract Review',
    preview: 'Comments added',
    time: 'Yesterday',
    timeGroup: 'yesterday',
  },
  {
    id: '5',
    from: 'Design Team',
    client: 'A',
    subject: 'Homepage Mockups',
    preview: 'New concepts ready',
    time: '11:02 AM',
    timeGroup: 'today',
  },
  {
    id: '6',
    from: 'Finance',
    client: 'B',
    subject: 'Payment Received',
    preview: 'Thank you!',
    time: '8:30 AM',
    timeGroup: 'today',
  },
  {
    id: '7',
    from: 'Design Team',
    client: 'A',
    subject: 'Brand Assets',
    preview: 'Logo files & guidelines',
    time: 'May 7',
    timeGroup: 'lastweek',
  },
  {
    id: '8',
    from: 'Finance',
    client: 'B',
    subject: 'Expense Report',
    preview: 'April summary',
    time: 'Yesterday',
    timeGroup: 'yesterday',
  },
];

const timeGroups = {
  today: 'Today',
  yesterday: 'Yesterday',
  lastweek: 'Last Week',
};

const clientColors = {
  A: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-500', text: 'text-blue-700' },
  B: { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'bg-purple-500', text: 'text-purple-700' },
};

export default function MultipleMailboxesDemo() {
  const [showMultiple, setShowMultiple] = useState(true);
  const [selectedClient, setSelectedClient] = useState<'A' | 'B' | 'both'>('both');

  const displayedMessages = showMultiple
    ? messages
    : selectedClient === 'both'
      ? messages
      : messages.filter((m) => m.client === selectedClient);

  const groupedByTime: Record<string, Message[]> = {
    today: [],
    yesterday: [],
    lastweek: [],
  };

  displayedMessages.forEach((msg) => {
    groupedByTime[msg.timeGroup].push(msg);
  });

  const groupedBySender: Record<string, Message[]> = {};
  displayedMessages.forEach((msg) => {
    if (!groupedBySender[msg.from]) {
      groupedBySender[msg.from] = [];
    }
    groupedBySender[msg.from].push(msg);
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Grid Mail</h1>
              <p className="text-sm text-gray-600">Multiple mailboxes, one grid</p>
            </div>
            <div className="flex items-center gap-2">
              {showMultiple && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700">2 mailboxes connected</span>
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-2 items-center flex-wrap">
            <label className="text-sm font-medium text-gray-700">View:</label>
            <button
              onClick={() => setShowMultiple(true)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                showMultiple
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Multiple Mailboxes
            </button>
            <button
              onClick={() => setShowMultiple(false)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                !showMultiple
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Single Mailbox
            </button>

            {!showMultiple && (
              <>
                <span className="text-gray-400">|</span>
                <button
                  onClick={() => setSelectedClient('A')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedClient === 'A'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Client A
                </button>
                <button
                  onClick={() => setSelectedClient('B')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedClient === 'B'
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Client B
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grid View */}
      <div className="max-w-4xl mx-auto p-4">
        {showMultiple ? (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Legend */}
            <div className="flex gap-4 p-4 border-b border-gray-200 bg-gray-50">
              <span className="text-sm font-medium text-gray-700">Organized by sender × time</span>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-gray-600">Client A</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span className="text-sm text-gray-600">Client B</span>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left px-4 py-3 font-semibold text-gray-900 w-32">Sender</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Today</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Yesterday</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Last Week</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(groupedBySender).map(([sender, senderMessages]) => (
                    <tr key={sender} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                              senderMessages[0].client === 'A'
                                ? 'bg-blue-500'
                                : 'bg-purple-500'
                            }`}
                          >
                            {sender.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{sender}</div>
                            <div
                              className={`text-xs font-medium ${
                                senderMessages[0].client === 'A'
                                  ? 'text-blue-700'
                                  : 'text-purple-700'
                              }`}
                            >
                              {senderMessages[0].client === 'A' ? 'Client A' : 'Client B'}
                            </div>
                          </div>
                        </div>
                      </td>
                      {['today', 'yesterday', 'lastweek'].map((timeGroup) => (
                        <td key={timeGroup} className="px-4 py-4 align-top">
                          {senderMessages
                            .filter((m) => m.timeGroup === timeGroup)
                            .map((msg) => (
                              <div
                                key={msg.id}
                                className={`mb-2 p-3 rounded-lg border-l-4 ${
                                  msg.client === 'A'
                                    ? 'bg-blue-50 border-blue-300'
                                    : 'bg-purple-50 border-purple-300'
                                }`}
                              >
                                <div className="font-medium text-gray-900 text-sm">{msg.subject}</div>
                                <div className="text-xs text-gray-600 mt-1">{msg.preview}</div>
                                <div className="text-xs text-gray-500 mt-2">{msg.time}</div>
                              </div>
                            ))}
                          {senderMessages.filter((m) => m.timeGroup === timeGroup).length === 0 && (
                            <div className="text-gray-300 text-sm italic">—</div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 text-sm text-gray-600">
              <div className="flex items-center justify-between">
                <span>Showing mail from 2 connected mailboxes</span>
                <a
                  href="https://gridmail.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  gridmail.app →
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Legend */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <span className="text-sm font-medium text-gray-700">
                Single mailbox view: {selectedClient === 'A' ? 'Client A' : 'Client B'}
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left px-4 py-3 font-semibold text-gray-900 w-32">Sender</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Today</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Yesterday</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Last Week</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(groupedBySender).map(([sender, senderMessages]) => (
                    <tr key={sender} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                              senderMessages[0].client === 'A'
                                ? 'bg-blue-500'
                                : 'bg-purple-500'
                            }`}
                          >
                            {sender.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{sender}</div>
                          </div>
                        </div>
                      </td>
                      {['today', 'yesterday', 'lastweek'].map((timeGroup) => (
                        <td key={timeGroup} className="px-4 py-4 align-top">
                          {senderMessages
                            .filter((m) => m.timeGroup === timeGroup)
                            .map((msg) => (
                              <div
                                key={msg.id}
                                className="mb-2 p-3 rounded-lg border-l-4 bg-blue-50 border-blue-300"
                              >
                                <div className="font-medium text-gray-900 text-sm">{msg.subject}</div>
                                <div className="text-xs text-gray-600 mt-1">{msg.preview}</div>
                                <div className="text-xs text-gray-500 mt-2">{msg.time}</div>
                              </div>
                            ))}
                          {senderMessages.filter((m) => m.timeGroup === timeGroup).length === 0 && (
                            <div className="text-gray-300 text-sm italic">—</div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 text-sm text-gray-600">
              <div className="flex items-center justify-between">
                <span>Single mailbox view</span>
                <a
                  href="https://gridmail.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  gridmail.app →
                </a>
              </div>
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            See multiple mailboxes unified in your own Grid Mail
          </h2>
          <p className="text-gray-700 mb-4">
            Grid Mail's Pro plan lets you connect unlimited mailboxes and work with all your client
            accounts in one unified grid. Try it free with one account first.
          </p>
          <a
            href="https://gridmail.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue to Grid Mail →
          </a>
        </div>
      </div>
    </div>
  );
}
