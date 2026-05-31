import re

import nltk
import spacy
from nltk.corpus import stopwords

from config import get_settings

INTENT_KEYWORDS = {
    "pricing": [
        "price", "pricing", "plan", "billing", "cost", "free", "tier",
        "subscription", "refund", "upgrade", "payment", "discount", "annual",
    ],
    "technical": [
        "error", "bug", "fix", "issue", "problem", "fail", "broken", "timeout",
        "slow", "sync", "connection", "login", "troubleshoot", "debug",
    ],
    "account": [
        "account", "password", "email", "profile", "team", "invite", "role",
        "member", "delete", "2fa", "authentication", "signup", "register",
    ],
    "security": [
        "security", "encrypt", "encryption", "gdpr", "privacy", "compliance",
        "backup", "ownership", "data protection", "soc", "audit",
    ],
    "integration": [
        "integrate", "integration", "api", "webhook", "sdk", "connector",
        "slack", "bigquery", "snowflake", "rest", "plugin",
    ],
    "performance": [
        "performance", "speed", "fast", "slow", "latency", "scale", "scaling",
        "limit", "cache", "optimize", "throughput", "concurrent",
    ],
    "ai_features": [
        "ai", "artificial intelligence", "machine learning", "ml", "anomaly",
        "natural language", "nlq", "insight", "predict", "model", "accuracy",
    ],
    "general": [],
}

QUESTION_WORDS = {"what", "how", "why", "when", "where", "who", "which", "whom", "whose"}


class TextPreprocessor:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._ensure_nltk_data()
        self.nlp = spacy.load(self.settings.spacy_model)
        english_stopwords = set(stopwords.words("english"))
        self.stopwords = english_stopwords - QUESTION_WORDS
        self._last_entities: list[str] = []

    def _ensure_nltk_data(self) -> None:
        for resource, path in [
            ("stopwords", "corpora/stopwords"),
            ("punkt", "tokenizers/punkt"),
            ("punkt_tab", "tokenizers/punkt_tab"),
        ]:
            try:
                nltk.data.find(path)
            except LookupError:
                nltk.download(resource, quiet=True)

    def preprocess(self, text: str) -> str:
        if not text or not text.strip():
            return ""

        cleaned = text.lower()
        cleaned = re.sub(r"[^a-z0-9\s\-']", " ", cleaned)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()

        doc = self.nlp(cleaned)
        self._last_entities = [ent.text.lower() for ent in doc.ents]

        tokens: list[str] = []
        for token in doc:
            if token.is_space or token.is_punct:
                continue
            lemma = token.lemma_.lower().strip()
            if not lemma or lemma in self.stopwords:
                continue
            if len(lemma) <= 1 and lemma not in QUESTION_WORDS:
                continue
            tokens.append(lemma)

        return " ".join(tokens)

    @property
    def last_entities(self) -> list[str]:
        return self._last_entities

    def extract_intent(self, text: str) -> str:
        doc = self.nlp(text.lower())
        text_lower = text.lower()
        scores: dict[str, int] = {intent: 0 for intent in INTENT_KEYWORDS}

        for intent, keywords in INTENT_KEYWORDS.items():
            if intent == "general":
                continue
            for keyword in keywords:
                if keyword in text_lower:
                    scores[intent] += 2

        for ent in doc.ents:
            if ent.label_ in {"MONEY", "PERCENT", "CARDINAL"}:
                scores["pricing"] += 2
            elif ent.label_ in {"ORG", "PRODUCT"}:
                scores["integration"] += 1
                scores["general"] += 1
            elif ent.label_ in {"PERSON"}:
                scores["account"] += 1

        category_hints = {
            "pricing": "pricing",
            "security": "security",
            "integration": "integration",
            "performance": "performance",
            "account": "account",
            "ai": "ai_features",
        }
        for word in text_lower.split():
            for hint, intent in category_hints.items():
                if hint in word:
                    scores[intent] += 1

        best_intent = max(scores, key=lambda k: scores[k])
        if scores[best_intent] == 0:
            return "general"
        return best_intent

    def extract_keywords(self, text: str) -> list[str]:
        doc = self.nlp(text.lower())
        keywords: list[str] = []

        for ent in doc.ents:
            term = ent.text.lower().strip()
            if term and term not in self.stopwords and term not in keywords:
                keywords.append(term)

        for chunk in doc.noun_chunks:
            term = chunk.text.lower().strip()
            term = re.sub(r"[^\w\s-]", "", term)
            words = [w for w in term.split() if w not in self.stopwords and len(w) > 2]
            if words:
                cleaned_term = " ".join(words)
                if cleaned_term and cleaned_term not in keywords:
                    keywords.append(cleaned_term)

        for token in doc:
            if (
                token.pos_ in {"NOUN", "PROPN"}
                and not token.is_stop
                and not token.is_punct
                and len(token.text) > 2
            ):
                lemma = token.lemma_.lower()
                if lemma not in self.stopwords and lemma not in keywords:
                    keywords.append(lemma)

        return keywords[:5]
