'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

interface QualificationSignal {
  type: 'positive' | 'negative' | 'neutral';
  signal: string;
  confidence: number;
}

interface QualificationResult {
  qualified: boolean;
  confidence: number;
  reason: string;
}

export default function DemoAgentPage() {
  const [conversationId, setConversationId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentState, setCurrentState] = useState<string>('greeting');
  const [prospectInfo, setProspectInfo] = useState({ name: '', email: '', company: '' });
  const [showProspectForm, setShowProspectForm] = useState(true);
  const [bookingReady, setBookingReady] = useState(false);
  const [qualificationResult, setQualificationResult] = useState<QualificationResult | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startConversation = async () => {
    if (!prospectInfo.name || !prospectInfo.email) {
      alert('Please enter your name and email');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/demo/agent/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: prospectInfo.name,
          email: prospectInfo.email,
          company: prospectInfo.company || undefined,
        }),
      });

      const data = await response.json() as {
        conversationId?: string;
        nextState?: string;
        message?: string;
        error?: string;
      };
      
      if (data.conversationId) {
        setConversationId(data.conversationId);
        setCurrentState(data.nextState || 'greeting');
        setShowProspectForm(false);
        
        // Add greeting message
        setMessages([
          {
            id: `msg_${Date.now()}`,
            role: 'agent',
            content: data.message || '',
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      alert('Failed to start conversation');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || !conversationId) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsLoading(true);

    // Add user message to chat
    const newUserMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, newUserMessage]);

    try {
      // Prepare message history for Claude context
      const messageHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));
      messageHistory.push({ role: 'user', content: userMessage });

      const response = await fetch('/api/demo/agent/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          userMessage,
          conversationState: currentState,
          prospect: prospectInfo,
          messageHistory,
        }),
      });

      const data = await response.json() as {
        agentMessage?: string;
        nextState?: string;
        bookingReady?: boolean;
        qualificationResult?: QualificationResult;
        error?: string;
      };
      
      if (data.agentMessage) {
        setCurrentState(data.nextState || currentState);
        setBookingReady(data.bookingReady || false);
        
        if (data.qualificationResult) {
          setQualificationResult(data.qualificationResult);
        }

        // Add agent response
        const agentMessage: Message = {
          id: `msg_${Date.now() + 1}`,
          role: 'agent',
          content: data.agentMessage,
          timestamp: new Date(),
        };
        
        setMessages(prev => [...prev, agentMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: `msg_${Date.now()}`,
        role: 'agent',
        content: 'Sorry, I encountered an error processing your message. Please try again.',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-block mb-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-full shadow-sm border border-blue-200">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">Grid Mail Demo Agent</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Explore Grid Mail
          </h1>
          <p className="text-lg text-gray-600">
            Chat with our AI agent to learn how Grid Mail can help you manage multiple email accounts
          </p>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col h-[600px]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && showProspectForm ? (
              <div className="text-center py-12">
                <div className="inline-block mb-4 p-4 bg-blue-50 rounded-full">
                  <div className="text-4xl">💬</div>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Let's get started
                </h2>
                <p className="text-gray-600">
                  Tell us a bit about yourself and we'll explore Grid Mail together
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-900 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Qualification Result */}
            {qualificationResult && currentState === 'booking' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                <p className="text-sm font-semibold text-green-900">
                  ✓ You look like a great fit for a demo!
                </p>
                <p className="text-xs text-green-700 mt-1">
                  Confidence: {Math.round(qualificationResult.confidence * 100)}%
                </p>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            {showProspectForm ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your name"
                    value={prospectInfo.name}
                    onChange={(e) =>
                      setProspectInfo({ ...prospectInfo, name: e.target.value })
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="Your email"
                    value={prospectInfo.email}
                    onChange={(e) =>
                      setProspectInfo({ ...prospectInfo, email: e.target.value })
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Company (optional)"
                  value={prospectInfo.company}
                  onChange={(e) =>
                    setProspectInfo({ ...prospectInfo, company: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={startConversation}
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                >
                  {isLoading ? 'Starting...' : 'Start Conversation'}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask me anything about Grid Mail..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      sendMessage();
                    }
                  }}
                  disabled={isLoading || currentState === 'ended'}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !inputValue.trim() || currentState === 'ended'}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                >
                  {isLoading ? '...' : 'Send'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Powered by Claude AI •{' '}
            <a href="https://gridmail.app" className="text-blue-600 hover:underline">
              gridmail.app
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
