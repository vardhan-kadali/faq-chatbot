// API base URL - uses Vite proxy in dev, direct URL in prod
const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Send a question to the chat endpoint and get an NLP-matched answer.
 */
export async function sendMessage(question) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Server error');
  }
  return res.json();
}

/**
 * Fetch all FAQs with category grouping.
 */
export async function fetchFAQs() {
  const res = await fetch(`${API_BASE}/api/faqs`);
  if (!res.ok) throw new Error('Failed to fetch FAQs');
  return res.json();
}

/**
 * Create a new FAQ entry.
 */
export async function createFAQ(data) {
  const res = await fetch(`${API_BASE}/api/faqs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create FAQ');
  return res.json();
}

/**
 * Update an existing FAQ entry.
 */
export async function updateFAQ(id, data) {
  const res = await fetch(`${API_BASE}/api/faqs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update FAQ');
  return res.json();
}

/**
 * Delete a FAQ entry.
 */
export async function deleteFAQ(id) {
  const res = await fetch(`${API_BASE}/api/faqs/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete FAQ');
  return res.json();
}
