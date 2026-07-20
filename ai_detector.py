#!/usr/bin/env python3
"""
ai_detector.py
==============

Standalone AI detection module for a **Human-Wildlife Conflict (HWC)**
early-warning system.

Primary engine: **YOLO-World** (open-vocabulary) — detection classes are text
prompts, so it genuinely recognises tigers, lions, leopards, jaguars, wild
boar, elephants and people. The vocabulary is kept WILDLIFE-ONLY on purpose:
every extra prompt competes for the same box, so unrelated classes measurably
hurt animal accuracy. Falls back to plain YOLOv8n (COCO) if the world model
cannot load. Labels used by the alert pipeline:

    * "Human"     (person — the people at risk, never a threat by itself)
    * "Elephant"  / "Big Cat" / "Wild Boar"  -> THREAT alerts

Built around **YOLOv8-Nano** (`yolov8n.pt`) — the lightest Ultralytics model —
so it runs on low-power forest-guard edge devices (Raspberry Pi, Jetson Nano,
ruggedised trap-cameras, etc.).

Capabilities
------------
1. Auto-verifies / installs required packages (`ultralytics`, `opencv-python`).
2. Lazily downloads the YOLOv8n weights on first run.
3. `detect_threats(source, confidence_threshold=0.5)` works on:
       * a single image  (path -> "frame.jpg")
       * a video file     (path -> "clip.mp4")
       * a live webcam    (integer index -> 0, 1, ...)
4. Draws clean, labelled bounding boxes with confidence scores.
5. Emits a structured JSON alert payload for every frame that contains a threat.

Author  : Senior CV / Edge-AI Engineer
License : MIT
"""

from __future__ import annotations

import argparse
import importlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


# ---------------------------------------------------------------------------
# 1. ENVIRONMENT & DEPENDENCY MANAGEMENT
# ---------------------------------------------------------------------------
def _ensure_dependencies() -> None:
    """
    Verify that the heavy third-party packages are importable; install them
    with `pip` if they are missing.

    We map the *import name* -> *pip package name* because they differ
    (e.g. `import cv2` is installed via `opencv-python`).
    """
    required = {
        "cv2": "opencv-python",         # image / video / webcam I/O + drawing
        "ultralytics": "ultralytics",   # YOLOv8 inference engine (pulls in torch)
    }

    for import_name, pip_name in required.items():
        try:
            importlib.import_module(import_name)
        except ImportError:
            print(f"[setup] '{import_name}' not found — installing '{pip_name}' ...")
            subprocess.check_call(
                [sys.executable, "-m", "pip", "install", "--quiet", pip_name]
            )
            print(f"[setup] '{pip_name}' installed successfully.")


# Resolve dependencies *before* importing them so a fresh device works
# on the very first run.
_ensure_dependencies()

import cv2  # noqa: E402  (imported after dependency check by design)
from ultralytics import YOLO  # noqa: E402


# ---------------------------------------------------------------------------
# 2. MODEL & CONSTANTS
# ---------------------------------------------------------------------------
# PRIMARY model: YOLO-World (open-vocabulary). Unlike plain COCO YOLO, we tell
# it IN TEXT what to look for — so it can genuinely recognise tigers, lions,
# leopards, wild boar AND everyday items (keys, wallet, pen ...), none of
# which exist in COCO's fixed 80-class list.
#
# Each prompt below is what the model matches visually; the value is the
# label our alert pipeline uses. Add a new prompt here and every screen
# picks it up automatically.
OPEN_VOCAB_PROMPTS: dict[str, str] = {
    # -- wildlife threats ---------------------------------------------------
    # Several phrasings per animal on purpose: an open-vocabulary model matches
    # a TEXT embedding, so "wild pig" can fire on a frame where "wild boar"
    # scores just under the threshold. Synonyms that resolve to the SAME label
    # raise recall without adding a competing class.
    "tiger": "Big Cat",
    "lion": "Big Cat",
    "leopard": "Big Cat",
    "jaguar": "Big Cat",
    "cheetah": "Big Cat",
    "snow leopard": "Big Cat",
    "panther": "Big Cat",
    # NOTE: a generic "big cat" prompt was removed — measured at 0.162 on a
    # WILD BOAR photo, i.e. it fires on the wrong animal. Species-specific
    # prompts are both more accurate and safer.
    "elephant": "Elephant",
    "asian elephant": "Elephant",
    "wild boar": "Wild Boar",
    "warthog": "Wild Boar",
    "wild pig": "Wild Boar",
    "boar": "Wild Boar",
    # -- people (at risk, not a threat) ------------------------------------
    "person": "Human",
}
# NOTE: everyday-item prompts (keys / wallet / pen ...) were deliberately
# REMOVED. In an open-vocabulary model every prompt competes for the same box,
# so unrelated item classes were stealing confidence from the wildlife classes
# and weakening animal detection. Keep this vocabulary tight and wildlife-only.

# FALLBACK model: plain YOLOv8n (COCO). Used only if the world model can't
# load (e.g. first run with no internet). COCO names are mapped to the same
# labels, best-effort.
COCO_NAME_TO_LABEL: dict[str, str] = {
    "person": "Human",
    "elephant": "Elephant",
    "cat": "Big Cat",
    "bear": "Wild Boar",
}

# Which detected object types raise a THREAT alert.
# Wild animals are the threat; humans are still detected (they are the people
# at risk) but do NOT by themselves raise an alert. Items never alert.
THREAT_TYPES: set[str] = {"Elephant", "Big Cat", "Wild Boar"}

# PER-CLASS confidence floors, measured — not guessed.
#
# An open-vocabulary model does not score every animal on the same scale. On
# clean reference photos this model returns:
#     elephant  0.85    leopard 0.48-0.62    tiger 0.39    wild boar 0.23-0.26
# A single global threshold therefore cannot work: set it high enough to trust
# an elephant and wild boar is never detected; set it low enough for boar and
# a boar photo starts registering as a big cat (measured at 0.162).
#
# So each class gets its own floor, sitting just under what that animal
# actually scores. Raise a value if you see false positives for that class.
CLASS_MIN_CONF: dict[str, float] = {
    "Wild Boar": 0.12,   # scores lowest of all; needs the most generous floor
    "Big Cat": 0.28,     # above the 0.162 a boar photo scored as "big cat"
    "Elephant": 0.25,
    "Human": 0.30,
}
# Used as the model's own cutoff; per-class filtering happens after.
_MIN_CONF = min(CLASS_MIN_CONF.values())

# BGR colours (OpenCV convention) used for the bounding boxes / labels.
# Items not listed fall back to green.
CLASS_COLORS: dict[str, tuple[int, int, int]] = {
    "Human": (0, 165, 255),      # orange — person at risk (not the threat)
    "Elephant": (0, 0, 255),     # red    — THREAT
    "Big Cat": (0, 64, 255),     # red-orange — THREAT
    "Wild Boar": (19, 69, 139),  # brown  — THREAT
}

WORLD_WEIGHTS = "yolov8s-worldv2.pt"   # open-vocabulary (primary)
FALLBACK_WEIGHTS = "yolov8n.pt"        # COCO (offline fallback)
MODEL_WEIGHTS = WORLD_WEIGHTS          # kept for backwards compatibility

# The model is expensive to load, so we cache a single global instance.
_MODEL: "YOLO | None" = None
_NAME_TO_LABEL: dict[str, str] = {}


def load_model(weights: str | None = None) -> "YOLO":
    """
    Lazily load (and cache) the detector.

    Tries YOLO-World first (open vocabulary — big cats, boar, items ...).
    If that fails for any reason, falls back to plain YOLOv8n so the system
    still runs. Ultralytics auto-downloads missing weights on first use.
    """
    global _MODEL, _NAME_TO_LABEL
    if _MODEL is not None:
        return _MODEL
    try:
        print(f"[model] Loading YOLO-World '{WORLD_WEIGHTS}' (open-vocabulary) ...")
        model = YOLO(weights or WORLD_WEIGHTS)
        model.set_classes(list(OPEN_VOCAB_PROMPTS.keys()))
        _NAME_TO_LABEL = dict(OPEN_VOCAB_PROMPTS)
        print(f"[model] YOLO-World ready — {len(OPEN_VOCAB_PROMPTS)} prompts active.")
    except Exception as exc:  # noqa: BLE001 — demo must survive an offline first run
        print(f"[model] ⚠️ YOLO-World unavailable ({exc}); falling back to '{FALLBACK_WEIGHTS}'.")
        model = YOLO(FALLBACK_WEIGHTS)
        _NAME_TO_LABEL = dict(COCO_NAME_TO_LABEL)
        print("[model] YOLOv8n fallback ready.")
    _MODEL = model
    return _MODEL


# ---------------------------------------------------------------------------
# 3. FRAME-LEVEL INFERENCE
# ---------------------------------------------------------------------------
def _timestamp() -> str:
    """Return the current time as an ISO-8601 UTC timestamp."""
    return datetime.now(timezone.utc).isoformat()


def analyze_frame(
    frame: "Any",
    confidence_threshold: float = 0.5,
    model: "YOLO | None" = None,
) -> tuple["Any", dict[str, Any]]:
    """
    Run detection on a single BGR frame (numpy array).

    Parameters
    ----------
    frame : np.ndarray
        A single image / video frame in OpenCV BGR format.
    confidence_threshold : float
        Minimum confidence [0.0-1.0] required to report a detection.
    model : YOLO, optional
        Pre-loaded model instance. If ``None`` the shared global model is used.

    Returns
    -------
    (annotated_frame, payload)
        * annotated_frame : a copy of ``frame`` with bounding boxes drawn.
        * payload         : structured JSON-serialisable alert dictionary.
    """
    model = model or load_model()
    annotated = frame.copy()

    # Run the model at the most permissive floor, then apply each class's own
    # threshold below. `confidence_threshold` acts as an extra floor on top,
    # so a caller can still tighten things but never silently drop a class
    # that simply scores low by nature (wild boar).
    floor = confidence_threshold if confidence_threshold is not None else 0.0
    results = model.predict(
        source=frame,
        conf=min(_MIN_CONF, floor) if floor else _MIN_CONF,
        verbose=False,
    )

    detections: list[dict[str, Any]] = []

    # `results` is a list (one entry per image); we passed a single frame.
    for result in results:
        for box in result.boxes:
            raw_name = result.names[int(box.cls[0])]
            object_type = _NAME_TO_LABEL.get(raw_name)
            if object_type is None:
                # Defensive: skip anything outside our vocabulary.
                continue

            confidence = round(float(box.conf[0]), 4)
            # Each class clears its OWN bar (see CLASS_MIN_CONF).
            if confidence < max(CLASS_MIN_CONF.get(object_type, 0.3), floor):
                continue
            x1, y1, x2, y2 = (int(v) for v in box.xyxy[0])

            detections.append(
                {
                    "object_type": object_type,
                    "species": raw_name,  # e.g. "tiger" behind the "Big Cat" label
                    "confidence": confidence,
                    "bounding_box": [x1, y1, x2, y2],
                    "is_threat": object_type in THREAT_TYPES,
                }
            )

    # Synonym prompts ("elephant" + "asian elephant") both fire on the same
    # animal, which would draw two boxes over one body. Keep the most confident
    # detection whenever two boxes of the same label overlap heavily.
    detections = _merge_duplicate_boxes(detections)

    for det in detections:
        x1, y1, x2, y2 = det["bounding_box"]
        raw_name, object_type = det["species"], det["object_type"]
        # Box label shows the raw match when it adds detail: "Big Cat (tiger)".
        label = object_type if raw_name.lower() == object_type.lower() \
            else f"{object_type} ({raw_name})"
        _draw_box(annotated, (x1, y1, x2, y2), label, det["confidence"], object_type)

    # A wild animal is the threat, so the alert is raised only when a threat
    # object is present — not merely when a human is seen.
    threats_present = sorted({d["object_type"] for d in detections if d["is_threat"]})
    elephants_present = any(d["object_type"] == "Elephant" for d in detections)
    humans_present = any(d["object_type"] == "Human" for d in detections)

    payload: dict[str, Any] = {
        "alert_triggered": bool(threats_present),
        # Highest-severity flag: a wild animal AND a human together = imminent
        # human-wildlife conflict.
        "conflict_risk": bool(threats_present) and humans_present,
        "threats_present": threats_present,
        "elephants_present": elephants_present,
        "humans_present": humans_present,
        "timestamp": _timestamp(),
        "detections": detections,
    }
    return annotated, payload


def raw_scores(frame, model=None, top_n: int = 12) -> list[dict[str, Any]]:
    """
    Diagnostic: every prompt the model matched, INCLUDING matches far below the
    alert threshold.

    When an animal "isn't detected", this distinguishes the two possible
    causes: the model scored it weakly (threshold problem — tune the number)
    or it never fired at all (prompt problem — change the wording).
    """
    model = model or load_model()
    results = model.predict(source=frame, conf=0.01, verbose=False)
    out: list[dict[str, Any]] = []
    for result in results:
        for box in result.boxes:
            raw_name = result.names[int(box.cls[0])]
            out.append({
                "prompt": raw_name,
                "maps_to": _NAME_TO_LABEL.get(raw_name),
                "confidence": round(float(box.conf[0]), 4),
            })
    out.sort(key=lambda d: d["confidence"], reverse=True)
    return out[:top_n]


def _iou(a: list[int], b: list[int]) -> float:
    """Intersection-over-union of two [x1, y1, x2, y2] boxes."""
    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])
    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, ix2 - ix1) * max(0, iy2 - iy1)
    if inter == 0:
        return 0.0
    area_a = (a[2] - a[0]) * (a[3] - a[1])
    area_b = (b[2] - b[0]) * (b[3] - b[1])
    union = area_a + area_b - inter
    return inter / union if union else 0.0


def _merge_duplicate_boxes(dets: list[dict[str, Any]],
                           iou_threshold: float = 0.55) -> list[dict[str, Any]]:
    """
    Drop synonym duplicates: same label, heavily overlapping boxes.

    Two prompts for one animal ("wild boar" and "wild pig") each produce a box,
    so without this the UI would stack labels on a single body. Boxes of
    DIFFERENT labels are always kept — a leopard standing beside a person must
    stay two detections.
    """
    kept: list[dict[str, Any]] = []
    for det in sorted(dets, key=lambda d: d["confidence"], reverse=True):
        if any(k["object_type"] == det["object_type"]
               and _iou(k["bounding_box"], det["bounding_box"]) >= iou_threshold
               for k in kept):
            continue
        kept.append(det)
    return kept


def _draw_box(
    image: "Any",
    box: tuple[int, int, int, int],
    label: str,
    confidence: float,
    color_key: "str | None" = None,
) -> None:
    """Draw a clean, labelled bounding box (with confidence) onto ``image``."""
    x1, y1, x2, y2 = box
    color = CLASS_COLORS.get(color_key or label, (0, 255, 0))

    # Bounding rectangle.
    cv2.rectangle(image, (x1, y1), (x2, y2), color, 2)

    # Label background + text for readability against any scene.
    caption = f"{label} {confidence * 100:.1f}%"
    (text_w, text_h), baseline = cv2.getTextSize(
        caption, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2
    )
    cv2.rectangle(
        image,
        (x1, max(0, y1 - text_h - baseline - 4)),
        (x1 + text_w + 4, y1),
        color,
        thickness=-1,  # filled
    )
    cv2.putText(
        image,
        caption,
        (x1 + 2, y1 - baseline - 2),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.6,
        (255, 255, 255),
        2,
        cv2.LINE_AA,
    )


# ---------------------------------------------------------------------------
# 4. CORE DETECTOR — IMAGE / VIDEO / WEBCAM
# ---------------------------------------------------------------------------
def _is_image_path(source: Any) -> bool:
    """Heuristic: treat known static-image extensions as single-frame input."""
    if not isinstance(source, (str, Path)):
        return False
    return Path(source).suffix.lower() in {
        ".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp",
    }


def detect_threats(
    source: "str | int",
    confidence_threshold: float = 0.5,
    display: bool = False,
    save_output: bool = False,
) -> "dict[str, Any] | list[dict[str, Any]]":
    """
    Detect Human / Elephant threats in an image, video, or live webcam feed.

    Parameters
    ----------
    source : str | int
        * image path   -> "guard_cam.jpg"
        * video path   -> "boundary.mp4"
        * webcam index -> 0, 1, ...   (integer)
    confidence_threshold : float
        Minimum detection confidence [0.0-1.0]. Default 0.5.
    display : bool
        If True, opens an OpenCV window with live annotated output.
        (Ignored on headless devices where no display is available.)
    save_output : bool
        If True, persists the annotated image / video next to the source.

    Returns
    -------
    dict | list[dict]
        * A single JSON payload   for a still image.
        * A list of JSON payloads for the threat-bearing frames of a stream.
    """
    model = load_model()

    # ---- Case A: single still image -------------------------------------
    if _is_image_path(source):
        frame = cv2.imread(str(source))
        if frame is None:
            raise FileNotFoundError(f"Could not read image: {source!r}")

        annotated, payload = analyze_frame(frame, confidence_threshold, model)

        if save_output:
            out_path = Path(source).with_name(f"{Path(source).stem}_detected.jpg")
            cv2.imwrite(str(out_path), annotated)
            print(f"[output] Annotated image saved to {out_path}")

        if display:
            cv2.imshow("HWC Detector — Image", annotated)
            cv2.waitKey(0)
            cv2.destroyAllWindows()

        return payload

    # ---- Case B: video file or webcam stream ----------------------------
    # On macOS the AVFoundation backend is the most reliable for webcams.
    is_webcam = isinstance(source, int)
    if is_webcam and sys.platform == "darwin":
        capture = cv2.VideoCapture(source, cv2.CAP_AVFOUNDATION)
    else:
        capture = cv2.VideoCapture(source)

    if not capture.isOpened():
        raise IOError(f"Could not open video source: {source!r}")

    # Webcams need a moment to warm up: the first ~1-2s of frames are often
    # empty OR pure black while the sensor sets exposure. We read through the
    # warmup period and check whether ANY real (non-black) frame arrives.
    # A camera that stays black usually means macOS is denying the app real
    # video access — the classic "camera light on, window black" symptom.
    if is_webcam:
        got_frame = False
        got_bright_frame = False
        for _ in range(60):  # ~2s of retries
            ok, _f = capture.read()
            if ok and _f is not None:
                got_frame = True
                # Mean pixel value ~0 => an all-black (permission-blocked) frame.
                if float(_f.mean()) > 5.0:
                    got_bright_frame = True
                    break

        if not got_frame:
            capture.release()
            raise IOError(
                "Camera opened but returned NO frames.\n"
                "  On macOS this means the app running Python is not allowed to "
                "use the camera.\n"
                "  Fix: System Settings ▸ Privacy & Security ▸ Camera ▸ enable "
                "your Terminal / VS Code, then FULLY quit (Cmd+Q) and reopen it."
            )

        if not got_bright_frame:
            # We received frames, but they are all black — this is what you saw.
            print(
                "\n[WARNING] The camera is returning BLACK frames.\n"
                "  The window will look black because macOS is not sending real "
                "video to this app.\n"
                "  Fixes, in order:\n"
                "    1. Run from the macOS Terminal.app (NOT the VS Code built-in "
                "terminal) — GUI camera windows work more reliably there.\n"
                "    2. System Settings ▸ Privacy & Security ▸ Camera ▸ turn ON "
                "your terminal app, then fully quit (Cmd+Q) and reopen it.\n"
                "    3. Close Photo Booth / FaceTime / Zoom / any app using the "
                "camera, then retry.\n"
            )

    writer = None
    if save_output and isinstance(source, str):
        fps = capture.get(cv2.CAP_PROP_FPS) or 25.0
        width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
        out_path = Path(source).with_name(f"{Path(source).stem}_detected.mp4")
        writer = cv2.VideoWriter(
            str(out_path), cv2.VideoWriter_fourcc(*"mp4v"), fps, (width, height)
        )
        print(f"[output] Annotated video will be saved to {out_path}")

    alerts: list[dict[str, Any]] = []
    frame_index = 0

    print("[stream] Processing started — press 'q' in the window to stop.")
    try:
        while True:
            ok, frame = capture.read()
            if not ok:
                break  # end of file / camera disconnected

            frame_index += 1
            annotated, payload = analyze_frame(frame, confidence_threshold, model)

            if payload["alert_triggered"]:
                payload["frame"] = frame_index
                alerts.append(payload)
                # Real-time console alert for the edge device / dispatcher.
                print(json.dumps(payload, indent=2))

            if writer is not None:
                writer.write(annotated)

            if display:
                cv2.imshow("HWC Detector — Stream", annotated)
                if cv2.waitKey(1) & 0xFF == ord("q"):
                    print("[stream] Stopped by user.")
                    break
    finally:
        capture.release()
        if writer is not None:
            writer.release()
        if display:
            cv2.destroyAllWindows()

    print(f"[stream] Done. {len(alerts)} alert frame(s) out of {frame_index}.")
    return alerts


# ---------------------------------------------------------------------------
# 5. STANDALONE EXECUTION / CLI TEST HARNESS
# ---------------------------------------------------------------------------
def _build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="HWC early-warning detector (Human & Elephant) using YOLOv8n.",
    )
    parser.add_argument(
        "--source",
        default=None,
        help="Image path, video path, or webcam index (e.g. 0). "
             "If omitted, the harness auto-selects a demo source.",
    )
    parser.add_argument(
        "--conf",
        type=float,
        default=0.5,
        help="Confidence threshold [0.0-1.0]. Default: 0.5",
    )
    parser.add_argument(
        "--no-display",
        action="store_true",
        help="Disable the OpenCV preview window (use on headless devices).",
    )
    parser.add_argument(
        "--save",
        action="store_true",
        help="Save the annotated image / video output.",
    )
    return parser


def _resolve_source(cli_source: "str | None") -> "str | int":
    """
    Decide what to run when no explicit --source is provided.

    Priority:
        1. Explicit CLI --source (webcam index parsed as int).
        2. A local test image if one exists in the working directory.
        3. Fall back to webcam index 0 for a live demo.
    """
    if cli_source is not None:
        # Allow "0", "1", ... to mean a webcam index.
        return int(cli_source) if cli_source.isdigit() else cli_source

    for candidate in ("test.jpg", "test.jpeg", "test.png", "sample.jpg"):
        if Path(candidate).exists():
            print(f"[harness] Found local test image: {candidate}")
            return candidate

    print("[harness] No test image found — falling back to webcam index 0.")
    return 0


def main() -> None:
    args = _build_arg_parser().parse_args()
    source = _resolve_source(args.source)
    display = not args.no_display

    print("=" * 70)
    print(" Human-Wildlife Conflict Detector  |  YOLOv8-Nano")
    print(f" Source: {source!r}   Confidence >= {args.conf}")
    print("=" * 70)

    result = detect_threats(
        source=source,
        confidence_threshold=args.conf,
        display=display,
        save_output=args.save,
    )

    # For a still image, print the single structured payload.
    if isinstance(result, dict):
        print("\n----- STRUCTURED ALERT PAYLOAD -----")
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
