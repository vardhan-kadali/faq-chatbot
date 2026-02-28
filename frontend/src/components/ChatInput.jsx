import { useState, useRef, useEffect } from 'react';

/** Chat input with auto-resize, speech-to-text, and send button. */
export default function ChatInput({ onSend, loading, dark }) {
  const [value, setValue] = useState('');
  const [listening, setListening] = useState(false);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    }
  }, [value]);

  const handleSend = () => {
    const q = value.trim();
    if (!q || loading) return;
    onSend(q);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Web Speech API
  const toggleSpeech = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.lang = 'en-US';
    rec.interimResults = false;

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setValue(prev => prev + (prev ? ' ' : '') + transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const border = dark
    ? 'border-ink-600 bg-ink-800 focus-within:border-azure-500'
    : 'border-slate-300 bg-white focus-within:border-azure-500';

  return (
    <div className={`flex items-end gap-2 rounded-2xl border transition-colors px-3 py-2 ${border}`}>
      {/* Speech button */}
      <button
        onClick={toggleSpeech}
        title={listening ? 'Stop listening' : 'Voice input'}
        className={`p-1.5 rounded-lg transition-all shrink-0 mb-0.5
          ${listening
            ? 'text-red-400 bg-red-500/10 animate-pulse'
            : dark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
          }`}
      >
        <svg className="w-4 h-4" fill={listening ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask me anything…"
        rows={1}
        className={`flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed py-1
          placeholder:text-slate-500
          ${dark ? 'text-slate-100' : 'text-ink-800'}`}
      />

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={!value.trim() || loading}
        className={`p-2 rounded-xl transition-all shrink-0 mb-0.5
          ${value.trim() && !loading
            ? 'bg-azure-500 hover:bg-azure-600 text-white shadow-lg hover:shadow-azure-500/25'
            : dark ? 'bg-ink-700 text-slate-600' : 'bg-slate-100 text-slate-300'
          }`}
      >
        {loading ? (
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        )}
      </button>
    </div>
  );
}
