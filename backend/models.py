from pydantic import BaseModel, Field


class FAQEntry(BaseModel):
    id: str
    category: str
    question: str
    answer: str
    tags: list[str]
    follow_ups: list[str]


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str = Field(..., min_length=1, max_length=128)
    conversation_history: list[dict] = Field(default_factory=list)


class ChatResponse(BaseModel):
    response: str
    confidence: int
    intent: str
    matched_faq_id: str | None = None
    follow_up_suggestions: list[str] = Field(default_factory=list)
    enhanced_by_llm: bool = False
    response_time_ms: int


class CategoryInfo(BaseModel):
    name: str
    count: int


class CategoriesResponse(BaseModel):
    categories: list[CategoryInfo]


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    total_faqs_indexed: int
    embedding_model: str
