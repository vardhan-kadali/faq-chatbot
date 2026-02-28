import { useState, useEffect, useRef } from 'react';
import { sendMessage } from '../utils/api.js';
import { useChatHistory } from '../hooks/useChatHistory.js';
import Sidebar from '../components/Sidebar.jsx';
import MessageBubble from '../components/MessageBubble.jsx';
import TypingIndicator from '../components/TypingIndicator.jsx';
import ChatInput from '../components/ChatInput.jsx';

const WELCOME_MSG = {
  id: 'welcome',
  role: 'bot',
  content: "👋 Hi! I'm your AI support assistant. Ask me anything — I'll search through our knowledge base and find the best answer for you. You can also browse topics in the sidebar.",
  timestamp: new Date().toISOString(),
  meta: null,
};

export default function ChatPage({ dark, onToggleDark, onOpenAdmin }) {
  const { messages, addMessage, clearHistory } = useChatHistory();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (question) => {
    setError('');
    addMessage('user', question);
    setLoading(true);

    try {
      const res = await sendMessage(question);
      addMessage('bot', res.answer, {
        similarity_score: res.similarity_score,
        matched_question: res.matched_question,
        matched_faq_id: res.matched_faq_id,
        category: res.category,
        found: res.found,
      });
    } catch (err) {
      setError('Could not reach the server. Make sure the backend is running.');
      addMessage('bot', '❌ Sorry, I couldn\'t connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Combine welcome + stored messages
  const allMessages = [WELCOME_MSG, ...messages];

  const bg = dark ? 'bg-ink-950 bg-grid' : 'bg-slate-100 bg-grid-light';
  const headerBg = dark ? 'bg-ink-900/80 border-ink-700' : 'bg-white/80 border-slate-200';
  const containerBg = dark ? 'bg-ink-900 border-ink-700' : 'bg-white border-slate-200';

  return (
    <div className={`h-screen flex flex-col ${bg}`}>
      {/* Top Header */}
      <header className={`shrink-0 z-10 border-b backdrop-blur-md ${headerBg}`}>
        <div className="h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-azure-500 to-jade-500 flex items-center justify-center text-sm shadow-lg">
              💬
            </div>
            <div className="hidden sm:block">
              <h1 className={`font-display font-semibold text-sm leading-none ${dark ? 'text-white' : 'text-ink-900'}`}>
                FAQ Assistant
              </h1>
              <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                NLP · TF-IDF · Cosine Similarity
              </p>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5">
            {/* Status dot */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border mr-2
              bg-emerald-500/10 border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Online</span>
            </div>

            {/* Admin button */}
            <button
              onClick={onOpenAdmin}
              title="Admin Panel"
              className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-ink-700 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-700'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            {/* Clear chat */}
            <button
              onClick={clearHistory}
              title="Clear conversation"
              className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-ink-700 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-700'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={onToggleDark}
              title="Toggle theme"
              className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-ink-700 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-700'}`}
            >
              {dark ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar onSelectQuestion={handleSend} dark={dark} />

        {/* Chat Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-5">
              {allMessages.length === 1 /* only welcome */ && (
                <div className={`text-center py-8 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                  <p className="text-5xl mb-4">🤔</p>
                  <p className="font-medium text-sm">No conversations yet</p>
                  <p className="text-xs mt-1">Ask a question or click a topic from the sidebar</p>
                </div>
              )}

              {allMessages.map(msg => (
                <MessageBubble key={msg.id} message={msg} dark={dark} />
              ))}

              {loading && <TypingIndicator dark={dark} />}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mx-4 mb-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
              {error}
            </div>
          )}

          {/* Input Area */}
          <div className={`shrink-0 border-t px-4 py-4 ${dark ? 'border-ink-700 bg-ink-900/50' : 'border-slate-200 bg-white/80'} backdrop-blur-md`}>
            <div className="max-w-2xl mx-auto">
              <ChatInput onSend={handleSend} loading={loading} dark={dark} />
              <p className={`text-center text-xs mt-2 ${dark ? 'text-slate-700' : 'text-slate-400'}`}>
                Powered by TF-IDF + Cosine Similarity NLP
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
