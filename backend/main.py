"""
FAQ Chatbot Backend — FastAPI + TF-IDF Cosine Similarity NLP Engine
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import uuid
import re
import math
from collections import Counter
from typing import Optional
from pathlib import Path

# ─── App Setup ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="FAQ Chatbot API",
    description="NLP-powered FAQ matching using TF-IDF + Cosine Similarity",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Data Loading ─────────────────────────────────────────────────────────────

FAQ_FILE = Path(__file__).parent / "faqs.json"

def load_faqs() -> list[dict]:
    with open(FAQ_FILE, "r") as f:
        return json.load(f)

def save_faqs(faqs: list[dict]):
    with open(FAQ_FILE, "w") as f:
        json.dump(faqs, f, indent=2)

# ─── NLP Engine ───────────────────────────────────────────────────────────────

# Common English stopwords (no external dependency needed)
STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "up", "about", "into", "through", "during",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "will", "would", "could", "should", "may", "might",
    "shall", "can", "need", "i", "my", "me", "we", "our", "you", "your",
    "it", "its", "this", "that", "these", "those", "what", "how", "when",
    "where", "who", "why", "which", "there", "here", "not", "no", "so",
    "if", "then", "than", "as", "also", "just", "more", "very", "too"
}


def preprocess(text: str) -> list[str]:
    """
    Tokenize, lowercase, remove punctuation, and strip stopwords.
    Returns list of meaningful tokens.
    """
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", "", text)  # Remove special characters
    tokens = text.split()
    tokens = [t for t in tokens if t not in STOPWORDS and len(t) > 1]
    return tokens


def compute_tf(tokens: list[str]) -> dict[str, float]:
    """Term Frequency: count of term / total terms."""
    count = Counter(tokens)
    total = len(tokens) if tokens else 1
    return {term: freq / total for term, freq in count.items()}


def compute_idf(corpus: list[list[str]]) -> dict[str, float]:
    """Inverse Document Frequency: log(N / df) for each term."""
    N = len(corpus)
    df: dict[str, int] = {}
    for doc in corpus:
        for term in set(doc):
            df[term] = df.get(term, 0) + 1
    return {term: math.log((N + 1) / (freq + 1)) + 1 for term, freq in df.items()}


def compute_tfidf(tokens: list[str], idf: dict[str, float]) -> dict[str, float]:
    """Multiply TF × IDF for each term in the document."""
    tf = compute_tf(tokens)
    return {term: tf_val * idf.get(term, 1.0) for term, tf_val in tf.items()}


def cosine_similarity(vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
    """
    Cosine similarity between two sparse TF-IDF vectors.
    sim = (A · B) / (|A| × |B|)
    """
    dot_product = sum(vec_a.get(t, 0) * vec_b.get(t, 0) for t in vec_b)
    mag_a = math.sqrt(sum(v ** 2 for v in vec_a.values()))
    mag_b = math.sqrt(sum(v ** 2 for v in vec_b.values()))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot_product / (mag_a * mag_b)


class NLPEngine:
    """
    Builds a TF-IDF index over all FAQ questions and matches
    user queries using cosine similarity.
    """

    def __init__(self, faqs: list[dict]):
        self.faqs = faqs
        self._build_index()

    def _build_index(self):
        """Pre-compute tokenized corpus and IDF weights."""
        self.corpus = [preprocess(faq["question"]) for faq in self.faqs]
        self.idf = compute_idf(self.corpus)
        self.tfidf_matrix = [
            compute_tfidf(tokens, self.idf)
            for tokens in self.corpus
        ]

    def match(self, query: str, threshold: float = 0.15) -> dict:
        """
        Find the best matching FAQ for a given user query.
        Returns match result with answer, score, and matched question.
        """
        query_tokens = preprocess(query)

        if not query_tokens:
            return {
                "answer": "Please type a question so I can help you!",
                "score": 0.0,
                "matched_question": None,
                "matched_faq_id": None,
                "category": None,
                "found": False
            }

        query_vec = compute_tfidf(query_tokens, self.idf)

        scores = [
            cosine_similarity(query_vec, faq_vec)
            for faq_vec in self.tfidf_matrix
        ]

        best_idx = max(range(len(scores)), key=lambda i: scores[i])
        best_score = scores[best_idx]

        if best_score < threshold:
            return {
                "answer": "I'm sorry, I couldn't find a relevant answer to your question. Please try rephrasing, or contact our support team for assistance.",
                "score": round(best_score, 4),
                "matched_question": None,
                "matched_faq_id": None,
                "category": None,
                "found": False
            }

        best_faq = self.faqs[best_idx]
        return {
            "answer": best_faq["answer"],
            "score": round(best_score, 4),
            "matched_question": best_faq["question"],
            "matched_faq_id": best_faq["id"],
            "category": best_faq.get("category"),
            "found": True
        }

    def rebuild(self, faqs: list[dict]):
        """Rebuild index after FAQ changes."""
        self.faqs = faqs
        self._build_index()


# Initialize engine on startup
_faqs = load_faqs()
engine = NLPEngine(_faqs)

# ─── Request / Response Models ────────────────────────────────────────────────

class ChatRequest(BaseModel):
    question: str

class FAQCreate(BaseModel):
    category: str
    question: str
    answer: str

class FAQUpdate(BaseModel):
    category: Optional[str] = None
    question: Optional[str] = None
    answer: Optional[str] = None

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "FAQ Chatbot API is running", "version": "1.0.0"}


@app.post("/api/chat")
def chat(req: ChatRequest):
    """
    Main chat endpoint.
    Accepts a user question, preprocesses it, vectorizes using TF-IDF,
    and returns the best matching FAQ via cosine similarity.
    """
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    result = engine.match(req.question.strip())
    return {
        "question": req.question,
        "answer": result["answer"],
        "similarity_score": result["score"],
        "matched_question": result["matched_question"],
        "matched_faq_id": result["matched_faq_id"],
        "category": result["category"],
        "found": result["found"]
    }


@app.get("/api/faqs")
def get_faqs():
    """Return all FAQs grouped by category."""
    faqs = load_faqs()
    categories: dict[str, list] = {}
    for faq in faqs:
        cat = faq.get("category", "General")
        categories.setdefault(cat, []).append(faq)
    return {"faqs": faqs, "categories": categories, "total": len(faqs)}


@app.get("/api/faqs/{faq_id}")
def get_faq(faq_id: str):
    """Return a single FAQ by ID."""
    faqs = load_faqs()
    faq = next((f for f in faqs if f["id"] == faq_id), None)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return faq


@app.post("/api/faqs")
def create_faq(faq: FAQCreate):
    """Add a new FAQ and rebuild the NLP index."""
    faqs = load_faqs()
    new_faq = {
        "id": str(uuid.uuid4())[:8],
        "category": faq.category,
        "question": faq.question,
        "answer": faq.answer
    }
    faqs.append(new_faq)
    save_faqs(faqs)
    engine.rebuild(faqs)
    return {"message": "FAQ created successfully", "faq": new_faq}


@app.put("/api/faqs/{faq_id}")
def update_faq(faq_id: str, update: FAQUpdate):
    """Update an existing FAQ and rebuild the NLP index."""
    faqs = load_faqs()
    faq = next((f for f in faqs if f["id"] == faq_id), None)
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found")

    if update.category is not None:
        faq["category"] = update.category
    if update.question is not None:
        faq["question"] = update.question
    if update.answer is not None:
        faq["answer"] = update.answer

    save_faqs(faqs)
    engine.rebuild(faqs)
    return {"message": "FAQ updated successfully", "faq": faq}


@app.delete("/api/faqs/{faq_id}")
def delete_faq(faq_id: str):
    """Delete a FAQ and rebuild the NLP index."""
    faqs = load_faqs()
    initial_len = len(faqs)
    faqs = [f for f in faqs if f["id"] != faq_id]
    if len(faqs) == initial_len:
        raise HTTPException(status_code=404, detail="FAQ not found")

    save_faqs(faqs)
    engine.rebuild(faqs)
    return {"message": "FAQ deleted successfully"}
