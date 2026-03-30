from __future__ import annotations

import json
import os

import httpx
from rule_engine import get_severity

LLM_BASE_URL = os.getenv("NAVIGATE_BASE_URL", "https://apidev.navigatelabsai.com")

LLM_API_KEY = os.getenv("NAVIGATE_API_KEY")
PRIMARY_MODEL = os.getenv("NAVIGATE_MODEL", "gpt-4.1")
FALLBACK_MODEL = os.getenv("NAVIGATE_FALLBACK_MODEL", "gpt-4.1-nano")
LLM_TIMEOUT = float(os.getenv("NAVIGATE_TIMEOUT", "25"))


def build_prompt(event: str, detections: list[dict]) -> str:
    label_summary = ", ".join(sorted(set(d["label"] for d in detections))) if detections else "none"
    count_map: dict[str, int] = {}
    for d in detections:
        count_map[d["label"]] = count_map.get(d["label"], 0) + 1
    count_str = ", ".join(f"{v} {k}(s)" for k, v in count_map.items()) if count_map else "no objects"
    # Request a richer narrative while still staying JSON-only.
    return f"""You are an expert vehicle damage analyst. Return ONLY valid JSON (no markdown).

Detection Summary:
- Event Type: {event}
- Objects Detected: {count_str}
- Object Labels: {label_summary}

Return exactly:
{{
  "event": "{event}",
  "description": "<Two short paragraphs (5-8 total sentences). Paragraph 1: what is visible + likely impact. Paragraph 2: safety/next steps. Avoid repeating the prompt.>",
  "severity": "<LOW|MEDIUM|HIGH>"
}}
"""


async def generate_llm_explanation(event: str, detections: list[dict]) -> dict:
    fallback = {
        "event": event,
        "description": "Standard detection recorded.",
        "severity": get_severity(event),
    }
    prompt = build_prompt(event, detections)
    try:
        content = await _chat_complete(
            system_prompt="You are a surveillance AI analyst. Always respond with valid JSON only.",
            user_prompt=prompt,
            max_tokens=300,
            temperature=0.3,
        )
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(line for line in lines if not line.startswith("```")).strip()
        parsed = json.loads(content)
        result = {
            "event": parsed.get("event", event),
            "description": parsed.get("description", fallback["description"]),
            "severity": parsed.get("severity", fallback["severity"]).upper(),
        }
        if result["severity"] not in ("LOW", "MEDIUM", "HIGH"):
            result["severity"] = fallback["severity"]
        return result
    except Exception as e:
        print(f"[LLM] fallback due to: {e}")
        return fallback


async def ask_damage_chatbot(
    user_message: str,
    retrieved_context: str,
    chat_history: list[dict],
) -> str:
    system_prompt = (
        "You are an expert AI vehicle damage analyst and safety advisor. "
        "Prioritize incident-specific evidence when relevant. "
        "If the user asks unrelated/general questions, answer generally without forcing damage context. "
        "Avoid repeating prior phrasing. Use this structure when suitable: "
        "Summary, Explanation, Recommendation."
    )

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(chat_history[-16:])
    messages.append(
        {
            "role": "user",
            "content": (
                f"User Question:\n{user_message}\n\n"
                f"Retrieved Context:\n{retrieved_context}\n\n"
                "Answer clearly and intelligently."
            ),
        }
    )

    try:
        return await _chat_complete_messages(messages, max_tokens=520, temperature=0.7)
    except Exception as e:
        print(f"[LLM CHAT] fallback due to: {e}")
        return "I can not complete the response right now. Please retry in a few seconds."


async def _chat_complete(system_prompt: str, user_prompt: str, max_tokens: int, temperature: float) -> str:
    messages = [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}]
    return await _chat_complete_messages(messages, max_tokens=max_tokens, temperature=temperature)


async def _chat_complete_messages(messages: list[dict], max_tokens: int, temperature: float) -> str:
    if not LLM_API_KEY:
        raise RuntimeError("Missing NAVIGATE_API_KEY environment variable.")
    async with httpx.AsyncClient(timeout=LLM_TIMEOUT) as client:
        for model in (PRIMARY_MODEL, FALLBACK_MODEL):
            response = await client.post(
                f"{LLM_BASE_URL}/v1/chat/completions",
                headers={"Authorization": f"Bearer {LLM_API_KEY}", "Content-Type": "application/json"},
                json={
                    "model": model,
                    "max_tokens": max_tokens,
                    "temperature": temperature,
                    "messages": messages,
                },
            )
            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"].strip()
        raise RuntimeError(f"LLM API failed for models: {PRIMARY_MODEL}, {FALLBACK_MODEL}")
