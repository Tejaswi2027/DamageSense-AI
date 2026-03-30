# """
# YOLO Detection Module
# Uses YOLOv8n to detect objects in uploaded images.
# """

# from ultralytics import YOLO
# from pathlib import Path
# import numpy as np

# # Model singleton - load once, reuse
# _model = None

# # Classes we care about for surveillance
# RELEVANT_CLASSES = {
#     "person",
#     "car",
#     "truck",
#     "bus",
#     "motorcycle",
#     "bicycle",
#     "backpack",
#     "handbag",
#     "knife",
#     "cell phone",
#     "laptop",
#     "dog",
#     "cat",
# }

# CONFIDENCE_THRESHOLD = 0.35


# def get_model() -> YOLO:
#     """Lazy-load YOLO model singleton."""
#     global _model
#     if _model is None:
#         model_path = Path("yolov8n.pt")
#         if not model_path.exists():
#             print("[YOLO] Downloading yolov8n.pt model...")
#         _model = YOLO(str(model_path))
#         print("[YOLO] Model loaded successfully.")
#     return _model


# def run_yolo_detection(image_path: str) -> list[dict]:
#     """
#     Run YOLOv8 inference on the given image.

#     Returns:
#         List of dicts: [{"label": str, "confidence": float, "bbox": [x1, y1, x2, y2]}]
#     """
#     model = get_model()

#     results = model(
#         image_path,
#         conf=CONFIDENCE_THRESHOLD,
#         verbose=False
#     )

#     detections = []

#     for result in results:
#         boxes = result.boxes
#         if boxes is None:
#             continue

#         for box in boxes:
#             class_id = int(box.cls[0].item())
#             label = model.names[class_id].lower()
#             confidence = float(box.conf[0].item())
#             x1, y1, x2, y2 = box.xyxy[0].tolist()

#             detections.append({
#                 "label": label,
#                 "confidence": round(confidence, 3),
#                 "bbox": [round(x1), round(y1), round(x2), round(y2)]
#             })

#     # Sort by confidence descending
#     detections.sort(key=lambda d: d["confidence"], reverse=True)

#     print(f"[YOLO] Detected {len(detections)} objects: {[d['label'] for d in detections]}")
#     return detections

# """
# YOLO Detection Module
# Uses YOLOv8n to detect objects in uploaded images.
# """

# import os
# os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"  # Windows fix

# from ultralytics import YOLO
# from pathlib import Path

# _model = None
# CONFIDENCE_THRESHOLD = 0.35


# def get_model() -> YOLO:
#     global _model
#     if _model is None:
#         model_path = Path("yolov8n.pt")
#         if not model_path.exists():
#             print("[YOLO] Downloading yolov8n.pt model...")
#         _model = YOLO(str(model_path))
#         print("[YOLO] Model loaded successfully.")
#     return _model


# def run_yolo_detection(image_path: str) -> list[dict]:
#     model = get_model()
#     results = model(image_path, conf=CONFIDENCE_THRESHOLD, verbose=False)
#     detections = []

#     for result in results:
#         boxes = result.boxes
#         if boxes is None:
#             continue
#         for box in boxes:
#             class_id = int(box.cls[0].item())
#             label = model.names[class_id].lower()
#             confidence = float(box.conf[0].item())
#             x1, y1, x2, y2 = box.xyxy[0].tolist()
#             detections.append({
#                 "label": label,
#                 "confidence": round(confidence, 3),
#                 "bbox": [round(x1), round(y1), round(x2), round(y2)]
#             })

#     detections.sort(key=lambda d: d["confidence"], reverse=True)
#     print(f"[YOLO] Detected {len(detections)} objects: {[d['label'] for d in detections]}")
#     return detections

"""
YOLO Detection Module (Custom Model)
Uses trained best.pt model for car_damage detection.
"""

import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"  # Windows fix

from ultralytics import YOLO
from pathlib import Path

# Global model instance
_model = None

# Confidence threshold (tune if needed — lower = more boxes, more false positives)
CONFIDENCE_THRESHOLD = 0.15


def normalize_detection_label(raw: str) -> str:
    """
    Map Roboflow / YOLO class names to a single canonical form for rules + UI.
    Dataset uses 'car-damage'; keep downstream as 'car_damage'.
    """
    n = raw.lower().strip().replace(" ", "_").replace("-", "_")
    if n in ("cardamage", "car_damage"):
        return "car_damage"
    return n


def get_model() -> YOLO:
    """
    Load YOLO model (best.pt) only once.
    """
    global _model

    if _model is None:
        model_path = Path("best.pt")  # 🔥 USE YOUR TRAINED MODEL

        if not model_path.exists():
            raise FileNotFoundError(
                "[YOLO ERROR] best.pt not found! Make sure it is inside backend folder."
            )

        print("[YOLO] Loading trained model (best.pt)...")
        _model = YOLO(str(model_path))
        print(f"[YOLO] Class names: {_model.names}")
        print("[YOLO] Model loaded successfully.")

    return _model


def run_yolo_detection(image_path: str) -> list[dict]:
    """
    Run YOLO detection on given image.
    Returns:
        List of detections with label, confidence, and bounding box.
    """
    model = get_model()

    # Run inference
    results = model(
        image_path,
        conf=CONFIDENCE_THRESHOLD,
        verbose=False
    )

    detections = []

    for result in results:
        boxes = result.boxes

        if boxes is None:
            continue

        for box in boxes:
            # Class ID → label (normalized e.g. car-damage → car_damage)
            class_id = int(box.cls[0].item())
            label = normalize_detection_label(str(model.names[class_id]))

            # Confidence score
            confidence = float(box.conf[0].item())

            # Bounding box
            x1, y1, x2, y2 = box.xyxy[0].tolist()

            detections.append({
                "label": label,
                "confidence": round(confidence, 3),
                "bbox": [
                    round(x1),
                    round(y1),
                    round(x2),
                    round(y2)
                ]
            })

    # Sort by confidence (highest first)
    detections.sort(key=lambda d: d["confidence"], reverse=True)

    

    print(f"[YOLO] Detected {len(detections)} objects: {[d['label'] for d in detections]}")

    return detections