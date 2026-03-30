from __future__ import annotations

import json
import re
from pathlib import Path

KB_PATH = Path(__file__).resolve().parent / "rag_knowledge.json"
TOKEN_RE = re.compile(r"[a-zA-Z_]{3,}")


def _load_entries() -> list[dict]:
    if not KB_PATH.exists():
        return []
    data = json.loads(KB_PATH.read_text(encoding="utf-8"))
    return data.get("entries", [])


def _tokens(text: str) -> set[str]:
    return {t.lower() for t in TOKEN_RE.findall(text or "")}


def retrieve_knowledge(query: str, context: str, top_k: int = 3) -> list[dict]:
    entries = _load_entries()
    if not entries:
        return []
    q = _tokens(query) | _tokens(context)
    scored: list[tuple[int, dict]] = []
    for entry in entries:
        text = f"{entry.get('topic', '')} {entry.get('content', '')}"
        overlap = len(q & _tokens(text))
        if overlap > 0:
            scored.append((overlap, entry))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]] or entries[:top_k]


def build_knowledge_context(items: list[dict]) -> str:
    if not items:
        return "No external knowledge available."
    return "\n".join(f"- {i.get('topic', 'General')}: {i.get('content', '')}" for i in items)


def build_damage_context_text(
    detections: list[dict] | None,
    event: str | None,
    severity: str | None,
    report: str | None,
) -> str:
    detections = detections or []
    if detections:
        fragments = []
        for d in detections:
            label = d.get("label", "unknown")
            conf = int(round(float(d.get("confidence", 0)) * 100))
            sev = d.get("severity", severity or "MEDIUM")
            fragments.append(f"{label} ({conf}%, {sev})")
        detected_text = ", ".join(fragments)
    else:
        detected_text = "No explicit damage class was detected."

    return (
        f"Detected damages include: {detected_text}\n"
        f"Overall event: {event or 'Normal'}\n"
        f"Overall severity: {severity or 'LOW'}\n"
        f"AI report: {report or 'No report available.'}"
    )


def retrieve_from_documents(
    query: str,
    documents: list[dict],
    top_k: int = 4,
) -> list[dict]:
    q = _tokens(query)
    scored: list[tuple[float, dict]] = []
    for idx, doc in enumerate(documents):
        text = doc.get("text", "")
        if not text:
            continue
        doc_tokens = _tokens(text)
        if not doc_tokens:
            continue
        overlap = len(q & doc_tokens)
        if overlap == 0:
            continue
        recency_bonus = float(doc.get("recency_weight", 0))
        score = overlap + recency_bonus - (idx * 0.001)
        scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]]
