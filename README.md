# AI Exam Platform

An enterprise-grade, AI-powered examination system. The platform allows teachers to upload curriculum PDFs, auto-extract chapters/topics using RAG pipelines, generate customized MCQs, Theory, and Coding exams via Groq, evaluate student submissions instantly/using AI grading, and issue digital verification certificates.

---

## Repository Structure

```
exam-platform/
│
├── frontend/              # Frontend Application (React, Vite, Next.js - Handled by another AI)
├── backend/               # FastAPI Backend Service (Your responsible area)
│   ├── app/               # FastAPI Core application logic
│   ├── tests/             # Automated test suite
│   ├── Dockerfile         # Backend Container config
│   └── requirements.txt   # Python packages
│
├── docker-compose.yml     # Database, Cache, API, and Web Reverse Proxy compose file
├── nginx.conf             # Port 80 routing proxy configuration
└── README.md              # Global repository guide
```

---

## Quick Start (Run the Stack)

1.  Create a `.env` file in the `backend/` directory from `backend/.env.example` and set your `GROQ_API_KEY`.
2.  Spin up the entire application stack:
    ```bash
    docker-compose up --build
    ```
3.  The system exposes:
    *   **Nginx Entrypoint**: [http://localhost](http://localhost) (Routes `/api/v1` to FastAPI backend)
    *   **FastAPI Backend Interactive Swagger Docs**: [http://localhost/docs](http://localhost/docs)
    *   **PostgreSQL**: Port 5432
    *   **Redis**: Port 6379

---

## Developer Guides

*   For comprehensive backend design details, API specifications, and database schema diagrams, see [backend/README.md](file:///d:/Harsh%20sir/AI-Exam-Builder/backend/README.md).
*   For frontend integration, consult the OpenAPI definition exposed automatically at [http://localhost/openapi.json](http://localhost/openapi.json) or visit the interactive documentation at [http://localhost/docs](http://localhost/docs).
