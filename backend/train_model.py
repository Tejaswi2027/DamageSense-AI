"""
Train YOLOv8 on backend/dataset.

Usage (from backend/ folder):
  python train_model.py

Requires: pip install ultralytics
After training, copy the best weights to backend/best.pt (or set path in detector.py).

Tips for stronger car-damage detection:
  - Aim for 500+ diverse images per class minimum; 1–3k is much better.
  - Include many lighting conditions, angles, partial occlusions, night scenes.
  - Use tight boxes only on visible damage regions (or full damaged panel — be consistent).
  - Add hard negatives: clean cars labeled with no boxes, or omit empty label files.
"""
from __future__ import annotations

from pathlib import Path

import torch
from ultralytics import YOLO


def main() -> None:
    backend = Path(__file__).resolve().parent
    data_yaml = backend / "dataset" / "data.yaml"
    if not data_yaml.exists():
        raise SystemExit(f"Missing {data_yaml}")

    # yolov8n = fast; yolov8s / m = better accuracy if you have GPU + data
    model = YOLO("yolov8s.pt")

    device = 0 if torch.cuda.is_available() else "cpu"
    if device == "cpu":
        print("[train] No CUDA GPU found — training on CPU (slow). Install CUDA PyTorch for speed.\n")

    model.train(
        data=str(data_yaml),
        epochs=100,
        imgsz=640,
        batch=8 if device != "cpu" else 4,
        patience=25,
        device=device,
        workers=4 if device != "cpu" else 0,
        project=str(backend / "runs" / "detect"),
        name="car_damage",
        exist_ok=True,
        augment=True,
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        degrees=10.0,
        translate=0.1,
        scale=0.5,
        fliplr=0.5,
        mosaic=1.0,
        close_mosaic=10,
    )

    best = backend / "runs" / "detect" / "car_damage" / "weights" / "best.pt"
    print("\nDone.")
    print(f"Best weights: {best}")
    print(f"Copy to detector path: {backend / 'best.pt'}")


if __name__ == "__main__":
    main()
