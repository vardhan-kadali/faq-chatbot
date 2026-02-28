import { useState, useEffect } from 'react';
import { fetchFAQs, createFAQ, updateFAQ, deleteFAQ } from '../utils/api.js';

const CATEGORIES = ['Account', 'Billing', 'Technical', 'Privacy', 'Support', 'Features', 'General'];

const EMPTY_FORM = { category: 'General', question: '', answer: '' };

export default function AdminPage({ dark, onBack }) {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const data = await fetchFAQs();
      setFaqs(data.faqs || []);
    } catch {
      setError('Failed to load FAQs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const flash = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  const handleSubmit = async () => {
    if (!form.question.trim() || !form.answer.trim()) {
      flash('Question and answer are required', true);
      return;
    }
    try {
      if (editId) {
        await updateFAQ(editId, form);
        flash('FAQ updated successfully!');
      } else {
        await createFAQ(form);
        flash('FAQ created successfully!');
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      setShowForm(false);
      load();
    } catch {
      flash('Failed to save FAQ', true);
    }
  };

  const handleEdit = (faq) => {
    setForm({ category: faq.category, question: faq.question, answer: faq.answer });
    setEditId(faq.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      await deleteFAQ(id);
      flash('FAQ deleted');
      setDeleteId(null);
      load();
    } catch {
      flash('Failed to delete FAQ', true);
    }
  };

  const filtered = faqs.filter(f =>
    f.question.toLowerCase().includes(search.toLowerCase()) ||
    f.answer.toLowerCase().includes(search.toLowerCase()) ||
    f.category.toLowerCase().includes(search.toLowerCase())
  );

  const base = dark ? 'bg-ink-950 text-slate-200' : 'bg-slate-50 text-ink-800';
  const card = dark ? 'bg-ink-900 border-ink-700' : 'bg-white border-slate-200';
  const input = dark
    ? 'bg-ink-800 border-ink-600 text-slate-100 placeholder:text-slate-600 focus:border-azure-500'
    : 'bg-white border-slate-300 text-ink-800 placeholder:text-slate-400 focus:border-azure-500';

  return (
    <div className={`min-h-screen ${base} ${dark ? 'bg-grid' : 'bg-grid-light'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-10 border-b ${dark ? 'bg-ink-900/90 border-ink-700' : 'bg-white/90 border-slate-200'} backdrop-blur-md`}>
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-ink-700' : 'hover:bg-slate-100'}`}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="font-display font-semibold">Admin Panel</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full ${dark ? 'bg-ink-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
              {faqs.length} FAQs
            </span>
          </div>
          <button
            onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-azure-500 hover:bg-azure-600 text-white text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add FAQ
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            ✅ {success}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className={`rounded-2xl border p-6 space-y-4 ${card}`}>
            <h2 className="font-display font-semibold text-lg">
              {editId ? 'Edit FAQ' : 'New FAQ'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-1">
                <label className={`block text-xs font-medium mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${input}`}
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className={`block text-xs font-medium mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Question</label>
                <input
                  type="text"
                  value={form.question}
                  onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                  placeholder="e.g. How do I reset my password?"
                  className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${input}`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-medium mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Answer</label>
              <textarea
                value={form.answer}
                onChange={e => setForm(f => ({ ...f, answer: e.target.value }))}
                placeholder="Write a clear, helpful answer…"
                rows={4}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors resize-none ${input}`}
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM); }}
                className={`px-4 py-2 rounded-xl text-sm transition-colors ${dark ? 'bg-ink-700 hover:bg-ink-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-xl text-sm bg-azure-500 hover:bg-azure-600 text-white font-medium transition-colors"
              >
                {editId ? 'Save Changes' : 'Create FAQ'}
              </button>
            </div>
          </div>
        )}

        {/* Search */}
        <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${dark ? 'bg-ink-800 border-ink-600' : 'bg-white border-slate-200'}`}>
          <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search FAQs…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`flex-1 bg-transparent outline-none text-sm ${dark ? 'text-slate-200 placeholder:text-slate-600' : 'text-ink-800 placeholder:text-slate-400'}`}
          />
        </div>

        {/* FAQ Table */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`h-16 rounded-xl animate-pulse ${dark ? 'bg-ink-800' : 'bg-slate-100'}`} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(faq => (
              <div key={faq.id} className={`rounded-xl border p-4 ${card}`}>
                {/* Delete confirm overlay */}
                {deleteId === faq.id ? (
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-red-400">Delete this FAQ? This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button onClick={() => setDeleteId(null)} className={`px-3 py-1.5 rounded-lg text-xs ${dark ? 'bg-ink-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                        Cancel
                      </button>
                      <button onClick={() => handleDelete(faq.id)} className="px-3 py-1.5 rounded-lg text-xs bg-red-500 text-white hover:bg-red-600">
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-1.5 py-0.5 rounded-md ${dark ? 'bg-ink-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                          {faq.category}
                        </span>
                        <span className={`text-xs font-mono ${dark ? 'text-slate-600' : 'text-slate-400'}`}>#{faq.id}</span>
                      </div>
                      <p className={`text-sm font-medium truncate ${dark ? 'text-slate-200' : 'text-ink-700'}`}>{faq.question}</p>
                      <p className={`text-xs mt-0.5 line-clamp-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{faq.answer}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleEdit(faq)}
                        className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-ink-700 text-slate-400 hover:text-azure-400' : 'hover:bg-slate-100 text-slate-400 hover:text-azure-600'}`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteId(faq.id)}
                        className={`p-2 rounded-lg transition-colors ${dark ? 'hover:bg-red-500/10 text-slate-500 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {filtered.length === 0 && (
              <div className={`text-center py-12 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                <p className="text-4xl mb-3">🔍</p>
                <p className="font-medium">No FAQs found</p>
                <p className="text-sm mt-1">Try a different search or add a new FAQ above.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
