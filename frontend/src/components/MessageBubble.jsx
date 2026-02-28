/**
 * Message bubble — renders user and bot messages with metadata.
 */
export default function MessageBubble({ message, dark }) {
  const isUser = message.role === 'user';
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit'
  });

  const score = message.meta?.similarity_score;
  const scorePercent = Math.round((score || 0) * 100);
  const matchedQ = message.meta?.matched_question;
  const found = message.meta?.found;
  const category = message.meta?.category;

  // Score color
  const scoreColor = scorePercent >= 70
    ? 'from-emerald-500 to-teal-400'
    : scorePercent >= 40
    ? 'from-azure-500 to-cyan-400'
    : 'from-amber-500 to-orange-400';

  const scoreLabel = scorePercent >= 70 ? 'High confidence'
    : scorePercent >= 40 ? 'Moderate confidence'
    : 'Low confidence';

  return (
    <div className={`flex msg-enter ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-3 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm font-semibold mt-1
          ${isUser
            ? 'bg-gradient-to-br from-azure-500 to-azure-600 text-white'
            : 'bg-gradient-to-br from-jade-500 to-emerald-600 text-white'
          }`}
        >
          {isUser ? 'U' : '🤖'}
        </div>

        <div className={`flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>

          {/* Bubble */}
          <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed
            ${isUser
              ? 'bg-gradient-to-br from-azure-500 to-azure-600 text-white rounded-tr-sm'
              : dark
                ? 'bg-ink-700 border border-ink-600 text-slate-200 rounded-tl-sm'
                : 'bg-white border border-slate-200 text-ink-800 shadow-sm rounded-tl-sm'
            }`}
          >
            {message.content}
          </div>

          {/* Bot metadata */}
          {!isUser && message.meta && (
            <div className={`mt-1 rounded-xl px-3 py-2.5 space-y-2 w-full
              ${dark ? 'bg-ink-800 border border-ink-600' : 'bg-slate-50 border border-slate-200'}`}
            >
              {/* Matched question */}
              {matchedQ && (
                <div>
                  <p className={`text-xs font-medium mb-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                    Matched FAQ
                  </p>
                  <p className={`text-xs italic ${dark ? 'text-azure-400' : 'text-azure-600'}`}>
                    "{matchedQ}"
                  </p>
                </div>
              )}

              {/* Confidence score bar */}
              {score !== undefined && found && (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {scoreLabel}
                    </p>
                    <span className={`text-xs font-mono font-medium
                      ${scorePercent >= 70 ? 'text-emerald-400' : scorePercent >= 40 ? 'text-azure-400' : 'text-amber-400'}`}
                    >
                      {scorePercent}%
                    </span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${dark ? 'bg-ink-600' : 'bg-slate-200'}`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${scoreColor} transition-all duration-700`}
                      style={{ width: `${Math.min(scorePercent, 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Category badge */}
              {category && (
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full border
                    ${dark ? 'bg-ink-700 border-ink-500 text-slate-400' : 'bg-white border-slate-300 text-slate-500'}`}
                  >
                    {category}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Timestamp */}
          <p className={`text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>{time}</p>
        </div>
      </div>
    </div>
  );
}
