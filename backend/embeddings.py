import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

from faq_data import FAQ_DATA
from preprocessor import TextPreprocessor


class FAQSearchEngine:
    def __init__(self) -> None:
        self.model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        self.preprocessor = TextPreprocessor()
        self.faq_entries = FAQ_DATA
        self.embeddings: np.ndarray | None = None
        self.index: faiss.IndexFlatIP | None = None
        self._build_index()

    def _build_index(self) -> None:
        questions = [faq["question"] for faq in self.faq_entries]
        preprocessed = [self.preprocessor.preprocess(q) for q in questions]
        display_texts = [p if p.strip() else q for p, q in zip(preprocessed, questions)]

        raw_embeddings = self.model.encode(display_texts, convert_to_numpy=True, show_progress_bar=False)
        embeddings = raw_embeddings.astype(np.float32)
        faiss.normalize_L2(embeddings)

        dimension = embeddings.shape[1]
        self.index = faiss.IndexFlatIP(dimension)
        self.index.add(embeddings)
        self.embeddings = embeddings

        print(f"FAQ index built: {len(self.faq_entries)} entries indexed")

    def search(self, query: str, top_k: int = 3) -> list[dict]:
        if not self.index or self.embeddings is None:
            raise RuntimeError("FAISS index not initialized")

        preprocessed = self.preprocessor.preprocess(query)
        search_text = preprocessed if preprocessed.strip() else query

        query_embedding = self.model.encode([search_text], convert_to_numpy=True, show_progress_bar=False)
        query_embedding = query_embedding.astype(np.float32)
        faiss.normalize_L2(query_embedding)

        k = min(top_k, len(self.faq_entries))
        scores, indices = self.index.search(query_embedding, k)

        results: list[dict] = []
        for rank, (idx, score) in enumerate(zip(indices[0], scores[0]), start=1):
            if idx < 0:
                continue
            confidence = int(max(0, min(100, round(float(score) * 100))))
            results.append(
                {
                    "faq": self.faq_entries[idx],
                    "score": confidence,
                    "rank": rank,
                }
            )

        return results

    def get_by_category(self, category: str) -> list[dict]:
        return [faq for faq in self.faq_entries if faq["category"] == category]
