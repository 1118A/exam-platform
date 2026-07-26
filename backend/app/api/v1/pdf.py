import os
import re
from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session
from app.api import deps
from app.core.config import settings
from app.core.exceptions import APIException
from app.crud.crud_curriculum import crud_chapter, crud_topic
from app.models.user import User
from app.models.curriculum import Course, Chapter, Topic
from app.schemas.common import APIResponse
from app.schemas.curriculum import ChapterCreate, TopicCreate
from app.services.pdf_service import pdf_service
from app.services.ai_service import ai_service

router = APIRouter()

@router.post("/upload", response_model=APIResponse[dict])
async def upload_pdf_and_process(
    course_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.PermissionChecker(["Admin", "Teacher"]))
):
    """Uploads curriculum PDF, extracts text, chunks it, stores embeddings in ChromaDB, and splits chapters."""
    # Verify course exists
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise APIException(status_code=404, message="Course not found", error_code="COURSE_NOT_FOUND")

    if not file.filename.lower().endswith(".pdf"):
        raise APIException(status_code=400, message="Uploaded file must be a PDF", error_code="PDF_INVALID_TYPE")

    # Ensure uploads directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(settings.UPLOAD_DIR, f"{course_id}_{file.filename}")

    # Save file locally
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
    except Exception as e:
        raise APIException(status_code=500, message=f"Failed to save file: {str(e)}", error_code="PDF_SAVE_FAILED")

    # Extract text from PDF
    try:
        raw_text = pdf_service.extract_text(file_path)
    except Exception as e:
        raise APIException(status_code=500, message=f"Failed to parse PDF text: {str(e)}", error_code="PDF_PARSING_FAILED")

    if not raw_text.strip():
        raise APIException(status_code=400, message="PDF text content is empty or unreadable", error_code="PDF_EMPTY")

    # Split text into chunks
    chunks = pdf_service.chunk_text(raw_text)

    # Store embeddings in ChromaDB for RAG retrieval
    try:
        ai_service.store_document_chunks(course_id=course_id, chunks=chunks)
    except Exception as e:
        raise APIException(status_code=500, message=f"Vector storage failed: {str(e)}", error_code="VECTOR_DB_FAILED")

    # --- Heuristic Parsing to Split Chapters and Topics from Text ---
    # Find patterns like "Chapter 1: Name" or "Chapter 1 - Name" or "CHAPTER 1"
    chapter_pattern = re.compile(r'(?:Chapter|CHAPTER)\s+(\d+)\s*[:-]?\s*(.*)', re.IGNORECASE)
    detected_chapters = []
    
    lines = raw_text.split("\n")
    current_chapter = None

    for line in lines:
        line_strip = line.strip()
        if len(line_strip) < 100:  # Heading length threshold
            match = chapter_pattern.match(line_strip)
            if match:
                ch_num = match.group(1)
                ch_title = match.group(2).strip() or f"Chapter {ch_num}"
                
                # Check if chapter already exists in DB
                existing_chap = db.query(Chapter).filter(
                    Chapter.course_id == course_id,
                    Chapter.name == ch_title
                ).first()
                
                if not existing_chap:
                    new_chap = Chapter(
                        name=ch_title,
                        description=f"Auto-extracted Chapter {ch_num} from PDF.",
                        course_id=course_id,
                        created_by=current_user.id
                    )
                    db.add(new_chap)
                    db.flush()
                    current_chapter = new_chap
                    detected_chapters.append(ch_title)
                else:
                    current_chapter = existing_chap
            elif current_chapter and line_strip.startswith(("-", "*", "•")) and len(line_strip) < 80:
                # Treat bullet points under a chapter header as Topics
                topic_title = re.sub(r'^[-\*•\s]+', '', line_strip)
                if topic_title and len(topic_title) > 3:
                    existing_topic = db.query(Topic).filter(
                        Topic.chapter_id == current_chapter.id,
                        Topic.name == topic_title
                    ).first()
                    if not existing_topic:
                        new_topic = Topic(
                            name=topic_title,
                            description=f"Auto-extracted topic under chapter '{current_chapter.name}'",
                            chapter_id=current_chapter.id,
                            created_by=current_user.id
                        )
                        db.add(new_topic)

    db.commit()

    return APIResponse(
        data={
            "filename": file.filename,
            "total_chunks": len(chunks),
            "chapters_extracted": detected_chapters,
            "message": f"Successfully ingested {len(chunks)} chunks and parsed {len(detected_chapters)} chapters into course curriculum."
        },
        message="PDF processing and curriculum ingestion complete."
    )
