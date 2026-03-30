# """
# Rule Engine Module
# Classifies security events based on detected object labels.
# """


# def classify_event(labels: list[str]) -> str:
#     """
#     Apply rule-based logic to classify a security event.

#     Rules (in priority order):
#     1. No detection → Normal
#     2. >3 persons → Crowd
#     3. Person + car → General Activity
#     4. Car (no person) → Vehicle Activity
#     5. 1-3 persons → Intrusion
#     6. Fallback → Normal
#     """
#     if not labels:
#         return "Normal"

#     person_count = labels.count("person")
#     has_car = any(label in ("car", "truck", "bus") for label in labels)

#     # Rule: Crowd detection
#     if person_count > 3:
#         return "Crowd"

#     # Rule: Person + vehicle
#     if person_count >= 1 and has_car:
#         return "General Activity"

#     # Rule: Vehicle only (no person)
#     if has_car and person_count == 0:
#         return "Vehicle Activity"

#     # Rule: Intrusion (1–3 persons, no vehicle)
#     if 1 <= person_count <= 3:
#         return "Intrusion"

#     # Fallback
#     return "Normal"


# # Severity mapping per event
# EVENT_SEVERITY = {
#     "Normal": "LOW",
#     "Intrusion": "HIGH",
#     "Crowd": "HIGH",
#     "Vehicle Activity": "MEDIUM",
#     "General Activity": "MEDIUM",
# }


# def get_severity(event: str) -> str:
#     return EVENT_SEVERITY.get(event, "LOW")

"""
Rule Engine for damage-focused surveillance analysis.
Maps YOLO classes -> event, severity, and threat score.
"""

from __future__ import annotations

from collections import Counter

# User-requested mapping
CLASS_EVENT_MAP: dict[str, str] = {
    "severe_deformation": "Severe Damage",
    "windshield_damage": "Severe Damage",
    "medium_deformation": "Moderate Damage",
    "slight_deformation": "Minor Damage",
    "slight_scratch": "Minor Damage",
    "crack_and_hole": "Damage Detected",
    "severe_scratch": "Damage Detected",
}

EVENT_SEVERITY: dict[str, str] = {
    "Severe Damage": "HIGH",
    "Moderate Damage": "MEDIUM",
    "Minor Damage": "LOW",
    "Damage Detected": "MEDIUM",
    "Normal": "LOW",
}

EVENT_BASE_THREAT: dict[str, int] = {
    "Severe Damage": 85,
    "Moderate Damage": 60,
    "Minor Damage": 30,
    "Damage Detected": 50,
    "Normal": 5,
}

SEVERITY_RANK = {"LOW": 1, "MEDIUM": 2, "HIGH": 3}


def class_to_event(label: str) -> str:
    return CLASS_EVENT_MAP.get(label, "Damage Detected")


def class_to_severity(label: str) -> str:
    return EVENT_SEVERITY.get(class_to_event(label), "MEDIUM")


def classify_event(labels: list[str]) -> str:
    if not labels:
        return "Normal"
    ranked = sorted((class_to_event(l) for l in labels), key=lambda e: EVENT_BASE_THREAT.get(e, 40), reverse=True)
    return ranked[0] if ranked else "Normal"


def get_severity(event: str) -> str:
    return EVENT_SEVERITY.get(event, "LOW")


def get_threat_score(event: str, detections: list[dict]) -> int:
    """Compute a bounded 0-100 threat score from event + confidence + count."""
    base = EVENT_BASE_THREAT.get(event, 40)
    if not detections:
        return min(100, max(0, base))

    confidences = [float(d.get("confidence", 0.0)) for d in detections]
    avg_conf = sum(confidences) / len(confidences)
    count_boost = min(15, len(detections) * 3)
    conf_boost = int(avg_conf * 15)
    max_sev = max((SEVERITY_RANK.get(class_to_severity(d.get("label", "")), 1) for d in detections), default=1)
    sev_boost = (max_sev - 1) * 5
    score = base + count_boost + conf_boost + sev_boost
    return min(100, max(0, int(score)))


def enrich_detections(detections: list[dict]) -> list[dict]:
    """Attach per-class event + severity for frontend clarity."""
    out: list[dict] = []
    for d in detections:
        label = str(d.get("label", "")).lower()
        out.append(
            {
                **d,
                "event_type": class_to_event(label),
                "severity": class_to_severity(label),
            }
        )
    return out


def detection_summary(detections: list[dict]) -> dict:
    labels = [str(d.get("label", "")).lower() for d in detections]
    event = classify_event(labels)
    severity = get_severity(event)
    threat_score = get_threat_score(event, detections)
    freq = Counter(labels)
    return {
        "event": event,
        "severity": severity,
        "threat_score": threat_score,
        "labels": sorted(set(labels)),
        "counts": dict(freq),
    }