# NeuralBase Support AI

![Python](https://img.shields.io/badge/Python-3.11+-blue?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-Agent-orange)
![FAISS](https://img.shields.io/badge/FAISS-Vector_Search-00599C?logo=meta&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)

A production-grade FAQ chatbot for **NeuralBase** — a fictional AI-powered database and analytics platform. Combines semantic search (sentence-transformers + FAISS), NLP preprocessing (spaCy + NLTK), and a LangGraph conversational agent with optional Groq LLM enhancement.

## What It Demonstrates

- **Semantic FAQ matching** using local embeddings and FAISS cosine similarity
- **NLP preprocessing pipeline** with tokenization, lemmatization, stopword removal, and intent classification
- **LangGraph agent workflow** with conditional LLM enhancement for low-confidence matches
- **Premium React chat UI** with animations, typewriter effects, and responsive design

## Features

- 🧠 **54 curated FAQs** across 8 categories about NeuralBase
- 🔍 **FAISS vector search** with sentence-transformers (`all-MiniLM-L6-v2`)
- 📝 **spaCy + NLTK preprocessing** — lemmatization, entity extraction, intent matching
- 🤖 **LangGraph agent pipeline** — preprocess → search → enhance → format → history
- ⚡ **Groq LLM fallback** for low-confidence matches (< 70%)
- 💬 **Real-time chat UI** with typewriter animation, confidence badges, follow-up suggestions
- 📱 **Mobile responsive** — sidebar drawer on small screens
- 🎨 **Neural Dark design system** — particle grid background, glassmorphism, Framer Motion animations
- 🔒 **100% free stack** — no paid APIs for core features

## Architecture

```
User Message
     ↓
React Frontend (Vite)
     ↓ POST /chat
FastAPI (async)
     ↓
LangGraph Agent Pipeline
┌─────────────────────────────────────────┐
│  preprocess → search → [enhance?]       │
│      ↓            ↓         ↓           │
│   spaCy/NLTK    FAISS    ChatGroq        │
│  (clean/lemma) (cosine) (if conf<70%)   │
└─────────────────────────────────────────┘
     ↓
Response + Confidence + Follow-ups
```

## Project Structure

```
faq-chatbot/
├── backend/          # FastAPI + LangGraph + FAISS
├── frontend/         # React + Vite + Tailwind
└── README.md
```

## Prerequisites

- Python 3.11+
- Node.js 18+
- [Groq API key](https://console.groq.com/) (free tier, optional for LLM enhancement)

## Setup

### 1. Get a Groq API Key (Optional)

Sign up at [console.groq.com](https://console.groq.com/) and create an API key. LLM enhancement only runs when match confidence is below 70%. The chatbot works without it using FAQ answers directly.

### 2. Backend Setup

```bash
cd faq-chatbot/backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Configure environment
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

# Edit .env and add your GROQ_API_KEY

# Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

On first startup you should see: `FAQ index built: 54 entries indexed`

### 3. Frontend Setup

```bash
cd faq-chatbot/frontend

npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/chat` | Send a message, get FAQ-matched response |
| `GET` | `/categories` | List all FAQ categories with counts |
| `GET` | `/faqs/{category}` | Get FAQs for a category |
| `GET` | `/suggested` | Get 6 random starter questions |
| `GET` | `/health` | Health check + index info |

## Troubleshooting

### spaCy model not found

```bash
python -m spacy download en_core_web_sm
```

### FAISS / sentence-transformers install fails

On Windows, ensure you have Visual C++ Build Tools. Try:

```bash
pip install --upgrade pip
pip install faiss-cpu sentence-transformers
```

### NLTK data missing

The backend auto-downloads `stopwords` and `punkt` on first run. If it fails:

```python
import nltk
nltk.download('stopwords')
nltk.download('punkt')
nltk.download('punkt_tab')
```

### Frontend can't reach backend

- Confirm backend is running on port 8000
- Vite proxy is configured in `vite.config.js` — use `/api/...` paths from the frontend
- Check CORS if accessing from a non-localhost origin

### Groq enhancement not working

- Verify `GROQ_API_KEY` is set in `backend/.env`
- Enhancement only triggers when confidence < 70%
- Check Groq rate limits on the free tier

### Slow first query

The first request loads the sentence-transformer model and builds the FAISS index at startup. Subsequent queries are fast.

## Tech Stack

**Backend:** FastAPI, LangChain, LangGraph, Groq, sentence-transformers, FAISS, spaCy, NLTK, Pydantic v2, uvicorn

**Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, Axios, React Hot Toast, Lucide React

## License

MIT
