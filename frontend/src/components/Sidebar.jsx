import { useState, useEffect } from 'react';
import { fetchFAQs } from '../utils/api.js';

// Category icon mapping
const CATEGORY_ICONS = {
  Account: '👤',
  Billing: '💳',
  Technical: '⚙️',
  Privacy: '🔒',
  Support: '💬',
  Features: '✨',
  General: '📋',
};

const CATEGORY_COLORS = {
  Account: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400',
  Billing: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400',
  Technical: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400',
  Privacy: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400',
  Support: 'from-rose-500/20 to-rose-600/10 border-rose-500/30 text-rose-400',
  Features: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-400',
  General: 'from-slate-500/20 to-slate-600/10 border-slate-500/30 text-slate-400',
};

export default function Sidebar({ onSelectQuestion, activeCategory, dark }) {
  const [categories, setCategories] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFAQs()
      .then(data => {
        setCategories(data.categories || {});
        // Auto-expand first category
        const first = Object.keys(data.categories || {})[0];
        if (first) setExpanded(first);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const base = dark
    ? 'bg-ink-900 border-ink-700'
    : 'bg-white/80 border-slate-200';

  return (
    <aside className={`hidden lg:flex flex-col w-72 shrink-0 border-r ${base} overflow-hidden`}>
      {/* Header */}
      <div className={`px-5 py-5 border-b ${dark ? 'border-ink-700' : 'border-slate-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-azure-500 to-jade-500 flex items-center justify-center text-sm">
            🧠
          </div>
          <div>
            <p className={`font-display font-semibold text-sm ${dark ? 'text-white' : 'text-ink-900'}`}>
              FAQ Library
            </p>
            <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              {Object.values(categories).flat().length} articles
            </p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto py-3">
        {loading ? (
          <div className="px-4 space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`h-10 rounded-lg animate-pulse ${dark ? 'bg-ink-700' : 'bg-slate-100'}`} />
            ))}
          </div>
        ) : (
          Object.entries(categories).map(([cat, faqs]) => {
            const isOpen = expanded === cat;
            const colorClass = CATEGORY_COLORS[cat] || CATEGORY_COLORS.General;

            return (
              <div key={cat} className="mb-1">
                {/* Category Header */}
                <button
                  onClick={() => setExpanded(isOpen ? null : cat)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all group
                    ${isOpen
                      ? (dark ? 'bg-ink-700' : 'bg-slate-100')
                      : (dark ? 'hover:bg-ink-800' : 'hover:bg-slate-50')
                    }`}
                >
                  <span className="text-base">{CATEGORY_ICONS[cat] || '📋'}</span>
                  <span className={`flex-1 font-medium text-sm ${dark ? 'text-slate-200' : 'text-ink-700'}`}>
                    {cat}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-mono
                    ${dark ? 'bg-ink-600 text-slate-400' : 'bg-slate-200 text-slate-500'}`}>
                    {faqs.length}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform ${dark ? 'text-slate-500' : 'text-slate-400'} ${isOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* FAQ Items */}
                {isOpen && (
                  <div className="pb-1">
                    {faqs.map(faq => (
                      <button
                        key={faq.id}
                        onClick={() => onSelectQuestion(faq.question)}
                        className={`w-full text-left px-4 py-2 pl-12 text-xs transition-all
                          ${dark
                            ? 'text-slate-400 hover:text-azure-400 hover:bg-ink-700'
                            : 'text-slate-500 hover:text-azure-600 hover:bg-slate-50'
                          }`}
                      >
                        <span className="line-clamp-2 leading-relaxed">{faq.question}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer hint */}
      <div className={`px-4 py-3 border-t ${dark ? 'border-ink-700' : 'border-slate-200'}`}>
        <p className={`text-xs ${dark ? 'text-slate-600' : 'text-slate-400'} leading-relaxed`}>
          Click any question to ask it instantly, or type your own in the chat.
        </p>
      </div>
    </aside>
  );
}
