/** Animated typing indicator shown while the bot is processing. */
export default function TypingIndicator({ dark }) {
  return (
    <div className="flex justify-start msg-enter">
      <div className="flex gap-3 max-w-[85%]">
        <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-gradient-to-br from-jade-500 to-emerald-600 text-sm mt-1">
          🤖
        </div>
        <div className={`rounded-2xl rounded-tl-sm px-4 py-3.5
          ${dark ? 'bg-ink-700 border border-ink-600' : 'bg-white border border-slate-200 shadow-sm'}`}
        >
          <div className="flex gap-1 items-center h-5">
            <span className={`w-2 h-2 rounded-full dot-1 ${dark ? 'bg-slate-400' : 'bg-slate-400'}`} />
            <span className={`w-2 h-2 rounded-full dot-2 ${dark ? 'bg-slate-400' : 'bg-slate-400'}`} />
            <span className={`w-2 h-2 rounded-full dot-3 ${dark ? 'bg-slate-400' : 'bg-slate-400'}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
