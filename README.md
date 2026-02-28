# 💬 FAQ Chatbot — AI-Powered Support Assistant

A production-ready full-stack FAQ chatbot using **FastAPI**, **React (Vite)**, and **NLP-powered matching** via TF-IDF + Cosine Similarity. No external NLP libraries required — everything is implemented from scratch in pure Python.

![Tech Stack](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss)

---

## 🏗️ Architecture

```
faq-chatbot/
├── backend/
│   ├── main.py          # FastAPI app + NLP engine
│   ├── faqs.json        # FAQ knowledge base (JSON)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── TypingIndicator.jsx
│   │   │   └── ChatInput.jsx
│   │   ├── hooks/
│   │   │   ├── useChatHistory.js   # localStorage persistence
│   │   │   └── useDarkMode.js
│   │   ├── pages/
│   │   │   ├── ChatPage.jsx        # Main chat interface
│   │   │   └── AdminPage.jsx       # CRUD admin panel
│   │   └── utils/
│   │       └── api.js              # API client
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🧠 NLP Algorithm — TF-IDF + Cosine Similarity

### How It Works

1. **Preprocessing** — For each FAQ question and user query:
   - Lowercase all text
   - Remove punctuation with regex
   - Tokenize by whitespace
   - Remove common English stopwords (built-in list, no NLTK needed)

2. **TF-IDF Vectorization** (built from scratch):
   - **Term Frequency (TF):** `count(term) / total_terms` per document
   - **Inverse Document Frequency (IDF):** `log((N+1) / (df+1)) + 1` across all FAQ questions
   - **TF-IDF vector:** `TF × IDF` per term

3. **Cosine Similarity:**
   ```
   sim(A, B) = (A · B) / (|A| × |B|)
   ```
   Measures the angle between two TF-IDF vectors in high-dimensional space. Values range 0–1.

4. **Matching:**
   - Vectorize the user's query using the same IDF weights
   - Compute cosine similarity against every FAQ question vector
   - Return the highest-scoring match
   - If max score < 0.15 (threshold), return a "no match found" response

5. **Index Rebuilding:** When FAQs are added/edited/deleted via the admin panel, the TF-IDF index is automatically rebuilt in memory.

### Why TF-IDF?
- No GPU, no heavy dependencies
- Handles synonyms partially via term weighting
- Fast for small-medium FAQ bases (< 10,000 entries)
- Interpretable — you can see exactly why a match was chosen

---

## 🚀 Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at `http://localhost:8000`  
API docs available at `http://localhost:8000/docs`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`  
The Vite dev server proxies `/api` requests to `localhost:8000`.

---

## 🐳 Docker Deployment

Build and run the entire stack with one command:

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000

To run in the background:
```bash
docker-compose up -d
```

To stop:
```bash
docker-compose down
```

---

## 📡 API Reference

### `POST /api/chat`
Send a user question and receive an NLP-matched answer.

**Request:**
```json
{ "question": "How do I reset my password?" }
```

**Response:**
```json
{
  "question": "How do I reset my password?",
  "answer": "To reset your password, click on 'Forgot Password'...",
  "similarity_score": 0.8732,
  "matched_question": "How do I reset my password?",
  "matched_faq_id": "1",
  "category": "Account",
  "found": true
}
```

### `GET /api/faqs`
Returns all FAQs grouped by category.

### `POST /api/faqs`
Create a new FAQ (rebuilds NLP index).

### `PUT /api/faqs/{id}`
Update an existing FAQ (rebuilds NLP index).

### `DELETE /api/faqs/{id}`
Delete a FAQ (rebuilds NLP index).

---

## ✨ Features

| Feature | Status |
|---------|--------|
| NLP Matching (TF-IDF + Cosine) | ✅ |
| Confidence score with progress bar | ✅ |
| Matched FAQ highlighting | ✅ |
| Chat history (localStorage) | ✅ |
| Dark / Light mode | ✅ |
| Speech-to-text input | ✅ |
| Typing animation | ✅ |
| Auto-scroll | ✅ |
| Responsive (mobile + desktop) | ✅ |
| Admin CRUD panel | ✅ |
| Category sidebar | ✅ |
| CORS enabled | ✅ |
| Docker ready | ✅ |

---

## 🔮 Future Improvements

1. **Semantic Search** — Replace TF-IDF with sentence embeddings (e.g., `sentence-transformers`) for better semantic understanding
2. **PostgreSQL / Redis** — Migrate from JSON file to a proper database for concurrent writes
3. **Authentication** — Add JWT-based auth for the admin panel
4. **Analytics** — Track popular questions, unanswered queries, and confidence distributions
5. **Multi-language** — Extend preprocessing to support multiple languages
6. **Feedback Loop** — Let users rate answers to improve matching over time
7. **Fuzzy Matching** — Add edit distance as a fallback for typos
8. **Caching** — Cache frequent queries with Redis to reduce computation

---

## 📄 License

MIT License — free to use, modify, and deploy.
