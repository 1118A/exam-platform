# AI Exam Platform Backend

A production-ready, high-performance backend for the **AI Exam Platform** developed using Python FastAPI, PostgreSQL, SQLAlchemy ORM, Redis Caching, and Docker. It integrates Groq LLM API and ChromaDB/Sentence-Transformers for AI-driven question generation, RAG, and grading.

---

## Architecture Diagram

The backend is built using **Clean Architecture** and **SOLID** principles, isolating layers into Core, Data Models, Schemas, Routers, and Services.

```mermaid
graph TD
    Client[Frontend / Client] <--> Nginx[Nginx Reverse Proxy]
    Nginx <--> FastAPI[FastAPI App Layer]
    FastAPI <--> Core[Security, Config, DB, Exceptions, Cache]
    FastAPI <--> Routers[API Router Layer: auth, exams, attempts...]
    Routers <--> Services[Services Layer: AI, PDF, Evaluation]
    Services <--> Chroma[ChromaDB Vector Store]
    Services <--> Groq[Groq API Client]
    Routers <--> CRUD[CRUD Data Operations]
    CRUD <--> PostgresDB[(PostgreSQL Database)]
    Services <--> Redis[(Redis Cache)]
```

---

## Tech Stack

*   **Framework**: Python FastAPI
*   **Web Server**: Uvicorn & Nginx
*   **Database**: PostgreSQL
*   **ORM**: SQLAlchemy v2.0
*   **Migrations**: Alembic
*   **Cache**: Redis
*   **AI Engine**: Groq API (using Llama3 models)
*   **Vector Embeddings**: ChromaDB (locally persisted) + Sentence-Transformers (`all-MiniLM-L6-v2`)
*   **PDF Extraction**: PyMuPDF & pdfplumber
*   **Authentication**: JWT (Access + sliding Refresh token) with Role-Based Access Control (RBAC)

---

## Setup Guide

### Method 1: Docker Compose (Recommended)

To spin up the entire system (Postgres, Redis, FastAPI, Nginx) with one command, ensure Docker and Docker Compose are installed:

1.  Clone/open the repository.
2.  Set your environment variables in `.env` (copy and edit from `.env.example`). Make sure to add your `GROQ_API_KEY`.
3.  Run:
    ```bash
    docker-compose up --build
    ```
4.  FastAPI Swagger UI will be available at: [http://localhost/docs](http://localhost/docs). Nginx maps traffic from port 80.

---

### Method 2: Local Development

1.  **Initialize Virtual Environment**:
    ```bash
    cd backend
    python -m venv venv
    venv\Scripts\activate  # Windows
    source venv/bin/activate  # Linux/Mac
    ```
2.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
3.  **Run Database Migrations**:
    Ensure PostgreSQL is running locally and `DATABASE_URL` is correct in your `.env`.
    ```bash
    alembic upgrade head
    ```
4.  **Launch Dev Server**:
    ```bash
    uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
    ```
5.  Access API documentation at: [http://127.0.0.1:8000/api/v1/docs](http://127.0.0.1:8000/api/v1/docs).

---

## Database Design

```
                     +------------------+
                     |      users       |
                     +------------------+
                     | id               |
                     | username         |
                     | email            |
                     | hashed_password  |
                     | is_active        |
                     +-------+----------+
                             |
                             v Many-to-Many
                     +-------+----------+
                     |      roles       |
                     +------------------+
                     | id               |
                     | name             |
                     +-------+----------+
                             |
                             v Many-to-Many
                     +-------+----------+
                     |   permissions    |
                     +------------------+
                             |
                             |
         +-------------------+-------------------+
         |                   |                   |
         v                   v                   v
+--------+--------+ +--------+--------+ +--------+--------+
|    subjects     | |     courses      | |    chapters    |
+-----------------+ +-----------------+ +-----------------+
| id              | | id              | | id              |
| name            | | name            | | name            |
| code            | | subject_id (FK) | | course_id (FK)  |
+-----------------+ +--------+--------+ +--------+--------+
                             |                   |
                             +---------+---------+
                                       |
                                       v
                               +-------+--------+
                               |     topics     |
                               +----------------+
                               | id             |
                               | chapter_id(FK) |
                               +-------+--------+
                                       |
                                       v
                               +-------+--------+
                               | question_bank  |
                               +----------------+
                               | id             |
                               | question_text  |
                               | type (MCQ...)  |
                               | correct_answer |
                               | difficulty     |
                               | bloom_taxonomy |
                               +-------+--------+
                                       |
                                       v
                               +-------+--------+
                               |   exams        |
                               +----------------+
                               | id             |
                               | total_marks    |
                               | passing_marks  |
                               +-------+--------+
                                       |
                                       v
                               +-------+--------+
                               | exam_attempts  |
                               +----------------+
                               | id             |
                               | status (done)  |
                               | score          |
                               +-------+--------+
                                       |
                                       +-----------------------+
                                       v                       v
                               +-------+--------+      +-------+--------+
                               | exam_responses |      |    results     |
                               +----------------+      +----------------+
                               | marks_obtained |      | grade, passed  |
                               | feedback       |      | certificate_url|
                               +----------------+      +----------------+
```

---

## API Standard Schema

Every API returns a consistent JSON payload:

**Successful Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "error": null
}
```

**Error Response:**
```json
{
  "success": false,
  "data": null,
  "message": "Error description here",
  "error": {
    "code": "AUTH_BAD_CREDENTIALS",
    "message": "Incorrect email or password"
  }
}
```

---

## AI Features & RAG Details

1.  **Ingestion & Vectors**: Uploading a PDF triggers `PyMuPDF` parsing. Raw text is split into paragraphs/chunks. The chunks are encoded using `SentenceTransformer` and loaded into a course-specific namespace in ChromaDB.
2.  **Context retrieval**: In AI question/exam generation, the system performs a vector search in ChromaDB using curriculum topic keywords as query parameters. It fetches relevant text chunks and appends them as system context to the Groq API completion request.
3.  **Dynamic Generation**: Instructs Llama-3-70b via JSON-mode to output structured questions with difficulty validation, taxonomy levels, hints, and answers.
4.  **Duplicate Detection**: Compares candidate question embeddings with the database using Cosine Similarity to prevent duplicate question creation.
5.  **Grading**: Feeds candidate coding/theory responses to Groq to grade alignment with ideal keys, grading on correctness, style, and detail.
