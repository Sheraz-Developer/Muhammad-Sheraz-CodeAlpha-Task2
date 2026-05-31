import random
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from agent import FAQAgent
from config import get_settings
from embeddings import FAQSearchEngine
from faq_data import FAQ_CATEGORIES, FAQ_DATA
from models import (
    CategoriesResponse,
    CategoryInfo,
    ChatRequest,
    ChatResponse,
    HealthResponse,
)

settings = get_settings()

search_engine: FAQSearchEngine | None = None
faq_agent: FAQAgent | None = None
session_store: dict[str, list[dict]] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    global search_engine, faq_agent
    print("NeuralBase Support AI: loading FAQ search engine (first run may take 1-3 minutes)...", flush=True)
    search_engine = FAQSearchEngine()
    faq_agent = FAQAgent(search_engine)
    print("NeuralBase Support AI: ready to accept requests.", flush=True)
    yield
    session_store.clear()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    total = len(FAQ_DATA) if search_engine else 0
    return HealthResponse(
        status="healthy",
        app_name=settings.app_name,
        version=settings.app_version,
        total_faqs_indexed=total,
        embedding_model=settings.embedding_model,
    )


@app.get("/categories", response_model=CategoriesResponse)
async def get_categories():
    categories = []
    for category in FAQ_CATEGORIES:
        count = len([f for f in FAQ_DATA if f["category"] == category])
        categories.append(CategoryInfo(name=category, count=count))
    return CategoriesResponse(categories=categories)


@app.get("/faqs/{category}")
async def get_faqs_by_category(category: str):
    if category not in FAQ_CATEGORIES:
        raise HTTPException(status_code=404, detail=f"Category '{category}' not found")
    if not search_engine:
        raise HTTPException(status_code=503, detail="Search engine not initialized")
    return {"category": category, "faqs": search_engine.get_by_category(category)}


@app.get("/suggested")
async def get_suggested_questions():
    suggested = []
    for category in FAQ_CATEGORIES:
        category_faqs = [f for f in FAQ_DATA if f["category"] == category]
        if category_faqs:
            suggested.append(random.choice(category_faqs))
    random.shuffle(suggested)
    return {
        "questions": [
            {
                "id": faq["id"],
                "category": faq["category"],
                "question": faq["question"],
            }
            for faq in suggested[:6]
        ]
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if not faq_agent:
        raise HTTPException(status_code=503, detail="Agent not initialized")

    start = time.perf_counter()
    message = request.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    history = session_store.get(request.session_id, request.conversation_history)

    result = await faq_agent.run(message, history)

    session_store[request.session_id] = result.get("conversation_history", [])

    top_match = result.get("top_match")
    matched_id = top_match["faq"]["id"] if top_match else None

    elapsed_ms = int((time.perf_counter() - start) * 1000)

    return ChatResponse(
        response=result.get("final_response", ""),
        confidence=result.get("confidence", 0),
        intent=result.get("intent", "general"),
        matched_faq_id=matched_id,
        follow_up_suggestions=result.get("follow_up_suggestions", []),
        enhanced_by_llm=result.get("enhanced_by_llm", False),
        response_time_ms=elapsed_ms,
    )
