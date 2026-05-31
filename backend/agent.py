from typing import TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.graph import END, StateGraph

from config import get_settings
from embeddings import FAQSearchEngine
from preprocessor import TextPreprocessor

settings = get_settings()


class ChatState(TypedDict):
    user_message: str
    preprocessed_query: str
    intent: str
    keywords: list[str]
    search_results: list[dict]
    top_match: dict | None
    confidence: int
    final_response: str
    follow_up_suggestions: list[str]
    conversation_history: list[dict]
    needs_groq_enhancement: bool
    enhanced_by_llm: bool


class FAQAgent:
    def __init__(self, search_engine: FAQSearchEngine) -> None:
        self.search_engine = search_engine
        self.preprocessor = TextPreprocessor()
        self.graph = self._build_graph()

    def _build_graph(self):
        workflow = StateGraph(ChatState)

        workflow.add_node("preprocess_query", self.preprocess_query)
        workflow.add_node("search_faqs", self.search_faqs)
        workflow.add_node("enhance_with_llm", self.enhance_with_llm)
        workflow.add_node("format_response", self.format_response)
        workflow.add_node("update_history", self.update_history)

        workflow.set_entry_point("preprocess_query")
        workflow.add_edge("preprocess_query", "search_faqs")
        workflow.add_conditional_edges(
            "search_faqs",
            self._route_after_search,
            {
                "enhance": "enhance_with_llm",
                "format": "format_response",
            },
        )
        workflow.add_edge("enhance_with_llm", "format_response")
        workflow.add_edge("format_response", "update_history")
        workflow.add_edge("update_history", END)

        return workflow.compile()

    def _route_after_search(self, state: ChatState) -> str:
        if state.get("needs_groq_enhancement"):
            return "enhance"
        return "format"

    def preprocess_query(self, state: ChatState) -> dict:
        user_message = state["user_message"]
        return {
            "preprocessed_query": self.preprocessor.preprocess(user_message),
            "intent": self.preprocessor.extract_intent(user_message),
            "keywords": self.preprocessor.extract_keywords(user_message),
        }

    def search_faqs(self, state: ChatState) -> dict:
        results = self.search_engine.search(state["user_message"], top_k=3)
        top_match = results[0] if results else None
        confidence = top_match["score"] if top_match else 0

        return {
            "search_results": results,
            "top_match": top_match,
            "confidence": confidence,
            "needs_groq_enhancement": confidence < settings.confidence_threshold,
            "enhanced_by_llm": False,
        }

    def enhance_with_llm(self, state: ChatState) -> dict:
        if not settings.groq_api_key:
            return {"enhanced_by_llm": False}

        top_match = state.get("top_match")
        if not top_match:
            return {
                "final_response": (
                    "I don't have specific information about that in our FAQ knowledge base. "
                    "Please contact our support team at support@neuralbase.io for personalized help."
                ),
                "enhanced_by_llm": False,
            }

        faq = top_match["faq"]
        confidence = state["confidence"]
        history = state.get("conversation_history", [])[-3:]
        history_text = "\n".join(
            f"{turn.get('role', 'user').title()}: {turn.get('content', '')}" for turn in history
        ) or "No prior conversation."

        prompt = f"""You are a helpful support agent for NeuralBase, an AI-powered database platform.
A user asked: "{state['user_message']}"
The closest FAQ match found (confidence: {confidence}%):
Q: {faq['question']}
A: {faq['answer']}
Recent conversation:
{history_text}
Task: If the FAQ answer is relevant, enhance it to better address the user's specific question. If it's not relevant at all (confidence < 40), politely say you don't have that specific information and suggest they contact support, while offering the closest related FAQ.
Keep response under 150 words. Be friendly and professional."""

        try:
            llm = ChatGroq(
                groq_api_key=settings.groq_api_key,
                model_name=settings.groq_model,
                temperature=0.3,
            )
            response = llm.invoke([
                SystemMessage(content="You are NeuralBase Support AI. Be concise, helpful, and accurate."),
                HumanMessage(content=prompt),
            ])
            return {
                "final_response": response.content.strip(),
                "enhanced_by_llm": True,
            }
        except Exception:
            return {"enhanced_by_llm": False}

    def format_response(self, state: ChatState) -> dict:
        top_match = state.get("top_match")
        confidence = state.get("confidence", 0)
        search_results = state.get("search_results", [])

        if state.get("final_response") and state.get("enhanced_by_llm"):
            follow_ups = list(top_match["faq"]["follow_ups"]) if top_match else []
            return {"follow_up_suggestions": follow_ups[:4]}

        if not top_match:
            return {
                "final_response": (
                    "I couldn't find a matching answer in our FAQ knowledge base. "
                    "Try rephrasing your question, or contact support@neuralbase.io for direct assistance."
                ),
                "follow_up_suggestions": [],
            }

        faq = top_match["faq"]
        if confidence >= settings.confidence_threshold:
            response = faq["answer"]
        elif state.get("final_response"):
            response = state["final_response"]
        else:
            response = faq["answer"]
            if confidence < 40:
                response = (
                    f"I may not have an exact answer for your question, but here's the closest related information:\n\n"
                    f"{faq['answer']}\n\n"
                    f"If this doesn't help, please reach out to support@neuralbase.io."
                )

        follow_ups: list[str] = list(faq.get("follow_ups", []))
        for result in search_results[1:]:
            if result["score"] >= 55:
                question = result["faq"]["question"]
                if question not in follow_ups:
                    follow_ups.append(question)
            if len(follow_ups) >= 5:
                break

        return {
            "final_response": response,
            "follow_up_suggestions": follow_ups[:4],
        }

    def update_history(self, state: ChatState) -> dict:
        history = list(state.get("conversation_history", []))
        history.append({"role": "user", "content": state["user_message"]})
        history.append({"role": "assistant", "content": state.get("final_response", "")})

        max_messages = settings.max_history_turns * 2
        if len(history) > max_messages:
            history = history[-max_messages:]

        return {"conversation_history": history}

    async def run(self, user_message: str, conversation_history: list[dict] | None = None) -> ChatState:
        initial_state: ChatState = {
            "user_message": user_message,
            "preprocessed_query": "",
            "intent": "general",
            "keywords": [],
            "search_results": [],
            "top_match": None,
            "confidence": 0,
            "final_response": "",
            "follow_up_suggestions": [],
            "conversation_history": conversation_history or [],
            "needs_groq_enhancement": False,
            "enhanced_by_llm": False,
        }
        result = await self.graph.ainvoke(initial_state)
        return result
