import json
import logging
import os
from typing import Any, Dict, List, Optional
from groq import Groq
from sentence_transformers import SentenceTransformer
import chromadb
from app.core.config import settings

logger = logging.getLogger("app")

class AIService:
    def __init__(self):
        # Initialize Groq Client
        self.groq_api_key = settings.GROQ_API_KEY
        self.groq_client = None
        if self.groq_api_key:
            try:
                self.groq_client = Groq(api_key=self.groq_api_key)
            except Exception as e:
                logger.error(f"Failed to initialize Groq client: {e}")

        # Lazy initialize embedding model to save memory/time during startup if not needed
        self._embed_model = None

        # Initialize ChromaDB client
        try:
            os.makedirs(settings.CHROMA_DB_DIR, exist_ok=True)
            self.chroma_client = chromadb.PersistentClient(path=settings.CHROMA_DB_DIR)
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB: {e}")
            self.chroma_client = None

    @property
    def embed_model(self) -> SentenceTransformer:
        if self._embed_model is None:
            logger.info("Loading SentenceTransformer model...")
            self._embed_model = SentenceTransformer("all-MiniLM-L6-v2")
        return self._embed_model

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generates embeddings using sentence-transformers."""
        embeddings = self.embed_model.encode(texts)
        return [emb.tolist() for emb in embeddings]

    # --- ChromaDB Operations ---
    def store_document_chunks(self, course_id: int, chunks: List[str]):
        """Stores text chunks with embeddings in ChromaDB for RAG."""
        if not self.chroma_client:
            return
        collection_name = f"course_{course_id}"
        collection = self.chroma_client.get_or_create_collection(name=collection_name)
        
        embeddings = self.get_embeddings(chunks)
        ids = [f"chunk_{i}_{hash(chunk)}" for i, chunk in enumerate(chunks)]
        metadatas = [{"course_id": course_id} for _ in chunks]

        collection.add(
            documents=chunks,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids
        )

    def retrieve_relevant_context(self, course_id: int, query: str, limit: int = 4) -> str:
        """Retrieves top matches from ChromaDB for RAG query."""
        if not self.chroma_client:
            return ""
        collection_name = f"course_{course_id}"
        try:
            collection = self.chroma_client.get_collection(name=collection_name)
        except Exception:
            return "" # Collection doesn't exist yet

        query_emb = self.get_embeddings([query])[0]
        results = collection.query(
            query_embeddings=[query_emb],
            n_results=limit
        )
        
        documents = results.get("documents", [[]])[0]
        return "\n\n".join(documents)

    # --- Groq LLM Operations ---
    def generate_questions(
        self,
        context: Optional[str],
        question_type: str,
        difficulty: str,
        bloom_taxonomy: str,
        count: int = 5
    ) -> List[Dict[str, Any]]:
        """Generates questions from a given context or topic using Groq."""
        if not self.groq_client:
            raise ValueError("Groq API key not set or client not initialized.")

        prompt = f"""
        You are a curriculum expert. Generate a JSON list of exactly {count} educational questions of type '{question_type}' (MCQ, THEORY, or CODING) at difficulty '{difficulty}' and Bloom's Taxonomy level '{bloom_taxonomy}'.
        
        {"Use the following reference context to base the questions on:" if context else "Create general academic questions."}
        Context: {context if context else "None"}

        Your response MUST be a valid JSON object containing a "questions" key which is a list of question objects.
        Each question object MUST strictly match the following JSON schema:
        {{
            "question_text": "Clean, unambiguous question text",
            "type": "{question_type}",
            "options": ["Option A", "Option B", "Option C", "Option D"], // ONLY include this field if type is MCQ. Provide exactly 4 options.
            "correct_answer": "Correct choice index starting from 0, e.g. '1' (if MCQ) or a detailed solution code/text (if THEORY/CODING)",
            "explanation": "Clear explanation of why this answer is correct",
            "hints": ["Hint 1", "Hint 2"],
            "difficulty": "{difficulty}",
            "bloom_taxonomy": "{bloom_taxonomy}",
            "estimated_time": 90, // Estimated completion time in seconds (integer)
            "marks": 5.0, // Recommended marks (float)
            "tags": ["keyword1", "keyword2"]
        }}
        """

        response = self.groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a precise JSON generator. You output ONLY valid JSON matching the requested schema."},
                {"role": "user", "content": prompt}
            ],
            model="llama3-70b-8192",
            temperature=0.7,
            response_format={"type": "json_object"}
        )

        raw_content = response.choices[0].message.content
        data = json.loads(raw_content)
        return data.get("questions", [])

    def detect_duplicate(self, text_a: str, text_b: str, threshold: float = 0.8) -> bool:
        """Determines if two questions are duplicates using embedding cosine similarity."""
        from sentence_transformers.util import cosine_similarity
        import torch
        
        emb_a = self.embed_model.encode([text_a], convert_to_tensor=True)
        emb_b = self.embed_model.encode([text_b], convert_to_tensor=True)
        
        sim = cosine_similarity(emb_a, emb_b)
        score = float(sim[0][0])
        return score >= threshold

ai_service = AIService()
