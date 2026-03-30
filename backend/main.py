import multiprocessing

multiprocessing.freeze_support()

import os
import uuid
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from dotenv import load_dotenv

from detector import run_yolo_detection
from llm_client import ask_damage_chatbot, generate_llm_explanation
from rag_engine import (
    build_damage_context_text,
    build_knowledge_context,
    retrieve_from_documents,
    retrieve_knowledge,
)
from rule_engine import detection_summary, enrich_detections
from session_store import SessionStore

# Load environment variables from project root `.env` (do not commit it).
_ROOT_ENV = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_ROOT_ENV, override=False)

app = FastAPI(title="AI Surveillance Intelligence System", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

session_store = SessionStore(ttl_seconds=60 * 60 * 8, max_messages=24)


class AnalyzeResponse(BaseModel):
    success: bool
    event: str
    description: str
    severity: str
    threat_score: int
    detections: list[dict]
    labels: list[str]
    counts: dict


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None
    detections: list[dict] = Field(default_factory=list)
    event: str = "Normal"
    severity: str = "LOW"
    image_context: str = ""
    report: str = ""


def _build_retrieved_context(
    query: str,
    latest_context: dict,
    history: list[dict],
) -> tuple[str, list[dict]]:
    detections = latest_context.get("detections", [])
    event = latest_context.get("event", "Normal")
    severity = latest_context.get("severity", "LOW")
    report = latest_context.get("report", "")
    image_context = latest_context.get("image_context", "")

    damage_context = build_damage_context_text(detections, event, severity, report)
    kb_items = retrieve_knowledge(query=query, context=f"{damage_context}\n{image_context}", top_k=4)
    kb_context = build_knowledge_context(kb_items)

    docs: list[dict] = [
        {"source": "image_context", "text": damage_context},
        {"source": "report", "text": report},
        {"source": "explicit_context", "text": image_context},
    ]

    recent_messages = history[-10:]
    for idx, msg in enumerate(recent_messages):
        docs.append(
            {
                "source": f"chat_{msg.get('role', 'unknown')}",
                "text": str(msg.get("content", "")),
                "recency_weight": (idx + 1) * 0.04,
            }
        )

    for item in kb_items:
        docs.append({"source": "knowledge_base", "text": f"{item.get('topic', '')}: {item.get('content', '')}"})

    retrieved_docs = retrieve_from_documents(query=query, documents=docs, top_k=6)
    retrieved_text = "\n".join(f"- [{d.get('source', 'context')}] {d.get('text', '')}" for d in retrieved_docs)
    final_context = (
        f"Structured Incident Context:\n{damage_context}\n\n"
        f"Knowledge Context:\n{kb_context}\n\n"
        f"Top Retrieved Chunks:\n{retrieved_text if retrieved_text else '- None'}"
    )
    return final_context, kb_items


@app.get("/")
async def root():
    return {"message": "AI Surveillance is running dynamically"}

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png", "image/jpg", "image/webp"]:
        raise HTTPException(status_code=400, detail=f"Invalid file type: {file.content_type}")

    file_ext = Path(file.filename).suffix or ".jpg"
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    image_path = UPLOAD_DIR / unique_filename

    try:
        contents = await file.read()
        with open(image_path, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save image: {str(e)}")

    try:
        raw_detections = run_yolo_detection(str(image_path))
        detections = enrich_detections(raw_detections)
        summary = detection_summary(detections)
        llm_result = await generate_llm_explanation(summary["event"], detections)

        response: AnalyzeResponse = AnalyzeResponse(
            success=True,
            event=summary["event"],
            description=llm_result.get("description", ""),
            severity=summary["severity"],
            threat_score=summary["threat_score"],
            detections=detections,
            labels=summary["labels"],
            counts=summary["counts"],
        )
        return JSONResponse(content=response.model_dump())

    except Exception as e:
        print(f"[ERROR] {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    finally:
        try:
            if image_path.exists():
                os.remove(image_path)
        except Exception:
            pass

@app.post("/chat")
async def chat(payload: ChatRequest):
    if not payload.message.strip():
        raise HTTPException(status_code=400, detail="message is required")

    session = session_store.get_or_create(payload.session_id)
    merged_context = dict(session.latest_context) if session.latest_context else {}

    # Refresh latest image/detection context if supplied by frontend.
    if payload.detections or payload.report or payload.image_context:
        merged_context.update(
            {
                "detections": payload.detections,
                "event": payload.event,
                "severity": payload.severity,
                "report": payload.report,
                "image_context": payload.image_context,
            }
        )
        session_store.upsert_context(session.session_id, merged_context)

    retrieved_context, knowledge_used = _build_retrieved_context(
        query=payload.message,
        latest_context=merged_context,
        history=session.history,
    )

    answer = await ask_damage_chatbot(
        user_message=payload.message,
        retrieved_context=retrieved_context,
        chat_history=session.history,
    )

    session_store.append_turn(session.session_id, "user", payload.message)
    session_store.append_turn(session.session_id, "assistant", answer)

    suggestions = [
        "Is it safe to drive this vehicle now?",
        "What repair should be prioritized first?",
        "Can this be used for an insurance claim?",
    ]

    return {
        "session_id": session.session_id,
        "answer": answer,
        "context_loaded": bool(merged_context.get("detections") or merged_context.get("report")),
        "knowledge_used": [{"topic": item.get("topic", ""), "id": item.get("id", "")} for item in knowledge_used],
        "suggested_questions": suggestions,
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
