#!/usr/bin/env python3
"""
camera_monitor.py  —  SAMANVAYA Camera AI bridge (REAL YOLOv8 edition)
======================================================================

This is the "brain" the web dashboard (src/pages/Home.tsx) talks to on
http://localhost:8082. It now runs the REAL YOLOv8-Nano model (ai_detector.py)
instead of the old Haar-cascade/simulation placeholder.

HTTP contract (unchanged, so the existing UI keeps working):
    GET /detections        -> [ {id, camera, prediction, confidence, time,
                                  village, snapshot, processed}, ... ]
    GET /approve?id=<id>    -> mark approved + send the REAL MSG91 SMS
    GET /dismiss?id=<id>    -> mark dismissed (false alarm, no SMS)
    GET /snapshot?id=<id>   -> the YOLO-annotated JPEG for that detection  (NEW)

How detections are produced:
    Every ~12s a real forest-camera frame (from ./ai_samples) is run through
    YOLOv8. If a Human, Elephant, Big Cat or Wild Boar is found above
    threshold, a pending detection is queued with the model's real confidence
    and a real annotated snapshot. This is reliable for demos (no webcam-permission dependency).
    Set SAMANVAYA_RTSP=<url> to detect on a live CCTV/RTSP stream instead.

SMS: on /approve the real MSG91 sender in alerts.py runs. Without MSG91
credentials it logs the SMS (test mode) so everything works today.

Run:
    cd ~/demoprojectmba && python camera_monitor.py
"""

import os
import time
import base64
import random
import socket
import threading
import mimetypes
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

# Hosting platforms (Render / Railway / Fly) inject the port to bind on.
PORT = int(os.environ.get("PORT", "8082"))
# Public URL of THIS server, used to build snapshot links. Locally that is
# localhost; when deployed it must be the platform's public HTTPS URL, or the
# browser will try to load snapshots from the viewer's own machine.
PUBLIC_BASE = os.environ.get("SAMANVAYA_PUBLIC_URL", f"http://localhost:{PORT}").rstrip("/")
SAMPLE_DIR = os.path.join(os.path.dirname(__file__), "ai_samples")
# Built React app, present only in the single-container (Hugging Face) deploy.
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
SNAP_DIR = os.path.join(os.path.dirname(__file__), "ai_snapshots")
DETECT_INTERVAL = float(os.environ.get("SAMANVAYA_INTERVAL", "12"))
# Open-vocabulary matches (especially small items like keys/pen) score a bit
# lower than COCO classes, so the default threshold is slightly relaxed.
# Detection thresholds now live per-class in ai_detector.CLASS_MIN_CONF,
# because the model scores an elephant (~0.85) and a wild boar (~0.25) on
# completely different scales. These stay only as optional extra floors —
# unset by default so each class uses its own measured value.
CONFIDENCE = float(os.environ["SAMANVAYA_CONFIDENCE"]) if os.environ.get("SAMANVAYA_CONFIDENCE") else None
LIVE_CONFIDENCE = float(os.environ["SAMANVAYA_LIVE_CONFIDENCE"]) if os.environ.get("SAMANVAYA_LIVE_CONFIDENCE") else None
VILLAGES = ["Kalkere", "Ragihalli", "Bannerghatta"]

os.makedirs(SNAP_DIR, exist_ok=True)

# Bail out early (before loading the heavy model) if a server is already up.
if __name__ == "__main__":
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as _probe:
        if _probe.connect_ex(("127.0.0.1", PORT)) == 0:
            print(f"\n✅ A SAMANVAYA camera server is already running on :{PORT}.")
            print("   Your dashboard is already being served — nothing else to do.")
            print(f"   To restart fresh:  lsof -ti :{PORT} | xargs kill   then run again.")
            raise SystemExit(0)

# In-memory detection queue shared with the HTTP handler.
pending_detections = []
processed_detections = {}

# The YOLO model is NOT thread-safe — serialize all inference through this lock
# so the background scanner and an upload request never run the model at once.
INFER_LOCK = threading.Lock()

# Timestamp of the last REAL detection request (live camera or upload).
# While a human is actively demonstrating the model, the synthetic background
# sample loop must stay silent — otherwise its canned elephant frames keep
# appearing in the feed and look like the model ignoring what's on camera.
LAST_LIVE_TS = 0.0
LIVE_HOLD_SECONDS = float(os.environ.get("SAMANVAYA_LIVE_HOLD", "90"))

# ---------------------------------------------------------------------------
# Real model + alert core (imported from the files copied into this folder)
# ---------------------------------------------------------------------------
MODEL = None
_MODEL_ERR = None
try:
    import cv2
    from ai_detector import analyze_frame, load_model
    from alerts import send_sms_msg91, numbers_for_zone, _to_local_str
    from notify import notify_alert, alert_phones, alert_emails, send_email
    from ai_detector import CLASS_MIN_CONF
    MODEL = load_model()
    print("[camera_monitor] Real YOLOv8 model loaded ✅")
except Exception as exc:  # noqa: BLE001
    _MODEL_ERR = str(exc)
    print(f"[camera_monitor] ⚠️ Could not load real model ({exc}). "
          f"Falling back to simulation.")


# ---------------------------------------------------------------------------
# HTTP server
# ---------------------------------------------------------------------------
class ReusableHTTPServer(ThreadingHTTPServer):
    """
    Threaded so a slow YOLO inference on one request never blocks the
    dashboard's polling (with the old single-threaded server, live-camera
    POSTs + three pages polling every 2-3s serialized behind inference and
    the UI kept flapping "offline"). Inference itself is still serialized
    through INFER_LOCK, so threading here is safe.
    """
    # Let the socket be re-bound quickly after a restart (avoids TIME_WAIT hangs).
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request, client_address):
        # Browsers routinely cancel in-flight polls/snapshot loads (tab switch,
        # reload). That surfaces here as BrokenPipe/ConnectionReset — normal,
        # not a crash. Keep the console clean and the server alive.
        import sys as _sys
        exc = _sys.exc_info()[1]
        if isinstance(exc, (BrokenPipeError, ConnectionResetError, TimeoutError)):
            return
        super().handle_error(request, client_address)


def _port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(("127.0.0.1", port)) == 0


class CameraAIServer(BaseHTTPRequestHandler):
    def log_message(self, *args):
        return  # keep the console clean

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        # POST matters: the live camera and uploads both POST image bytes, and a
        # stricter browser (Safari) will refuse the preflight without it.
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        path, query = _parse(self.path)
        if path == "/detect":
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length) if length else b""
            village = query.get("village", ["Kalkere"])[0]
            queue = query.get("queue", ["1"])[0] != "0"
            if query.get("debug", ["0"])[0] == "1":
                self._json(_debug_scores(raw))
            else:
                self._json(_detect_uploaded(raw, village, queue))
        else:
            self.send_response(404)
            self.end_headers()

    def _json(self, obj, code=200):
        import json
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(obj).encode("utf-8"))
        except (BrokenPipeError, ConnectionResetError):
            pass  # client went away mid-response — harmless

    def do_GET(self):
        path, query = _parse(self.path)

        if path == "/detections":
            active = [d for d in pending_detections if not d.get("processed")]
            # strip internal fields the UI doesn't need
            public = [{k: v for k, v in d.items() if not k.startswith("_")} for d in active]
            self._json(public)

        elif path == "/approve":
            det_id = query.get("id", [None])[0]
            self._json(_resolve(det_id, approve=True))

        elif path == "/dismiss":
            det_id = query.get("id", [None])[0]
            self._json(_resolve(det_id, approve=False))

        elif path == "/broadcast":
            # Guard presses "Send SMS to everyone" — alert all villages at once.
            self._json(_broadcast_all())

        elif path == "/snapshot":
            det_id = query.get("id", [None])[0]
            self._send_snapshot(det_id)

        else:
            # Anything else: serve the built React app, when one is bundled
            # alongside us (single-container deploy). Falls back to 404 in
            # local dev, where Vite serves the frontend on its own port.
            self._send_static(path)

    def _send_static(self, path):
        """Serve the built frontend from ./static (created by the Docker build)."""
        if not os.path.isdir(STATIC_DIR):
            self.send_response(404)
            self.end_headers()
            return
        rel = path.lstrip("/") or "index.html"
        target = os.path.normpath(os.path.join(STATIC_DIR, rel))
        # Never let a crafted path escape the static directory.
        if not target.startswith(STATIC_DIR) or not os.path.isfile(target):
            target = os.path.join(STATIC_DIR, "index.html")  # SPA fallback
        try:
            with open(target, "rb") as fh:
                body = fh.read()
            ctype = mimetypes.guess_type(target)[0] or "application/octet-stream"
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except OSError:
            self.send_response(404)
            self.end_headers()

    def _send_snapshot(self, det_id):
        det = next((d for d in pending_detections if d["id"] == det_id), None)
        snap = det and det.get("_snapshot_path")
        try:
            if not snap or not os.path.exists(snap):
                self.send_response(404)
                self.end_headers()
                return
            with open(snap, "rb") as fh:
                data = fh.read()
            self.send_response(200)
            self.send_header("Content-Type", "image/jpeg")
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass  # client cancelled the image load — harmless


def _resolve(det_id, approve):
    """Mark a detection approved (send SMS) or dismissed (nothing sent)."""
    for d in pending_detections:
        if d["id"] == det_id:
            d["processed"] = True
            processed_detections[det_id] = "approved" if approve else "dismissed"
            if approve:
                _send_real_sms(d)
            else:
                print(f"\n[DISMISSED] Guard rejected {det_id} "
                      f"({d['prediction']}). No SMS sent.")
            break
    return {"status": "success", "action": "approved" if approve else "dismissed"}


def _send_real_sms(det):
    """Fan an approved detection out over every notification channel."""
    print(f"\n[APPROVED] Guard confirmed {det['prediction']} "
          f"({det['confidence']}%) at {det['camera']} / {det['village']}")
    if MODEL is None:
        print(" >>> (model offline — simulated broadcast only)")
        return
    try:
        zone = det["village"].lower()
        village, numbers = numbers_for_zone(zone)
        # Village numbers from recipients.json, plus any operator on ALERT_PHONES.
        numbers = list(dict.fromkeys(numbers + alert_phones()))

        out = notify_alert(det["prediction"], village, det["confidence"],
                           numbers=numbers)

        sms, mail = out["sms"], out["email"]
        if sms.get("stub"):
            print(f" >>> SMS (test mode) queued for {len(numbers)} resident(s) of {village}")
        elif sms.get("ok"):
            print(f" >>> ✅ SMS sent to {len(numbers)} resident(s) of {village}")
        else:
            print(f" >>> ⚠️ SMS failed: {sms.get('error')}")

        if mail.get("stub"):
            print(" >>> EMAIL (test mode — set SMTP_USER/SMTP_PASSWORD to send for real)")
        elif mail.get("ok"):
            print(f" >>> ✅ Email sent to {', '.join(mail.get('recipients', []))}")
        else:
            print(f" >>> ⚠️ Email failed: {mail.get('error')}")
    except Exception as exc:  # noqa: BLE001 — a notification must never kill the server
        print(f" >>> ⚠️ Notification error: {exc}")


def _broadcast_all():
    """Send an SMS alert to residents of EVERY registered village."""
    print("\n[BROADCAST] Guard triggered a village-wide SMS broadcast!")
    total = 0
    villages_hit = []
    if MODEL is None:
        # Model/alerts unavailable — report a simulated broadcast.
        for v in VILLAGES:
            villages_hit.append(v)
        return {"status": "success", "sent": 0, "villages": villages_hit, "simulated": True}
    try:
        from alerts import load_recipients
        when = _to_local_str(__import__("datetime").datetime.now(
            __import__("datetime").timezone.utc).isoformat())
        for zone_id, info in load_recipients().items():
            numbers = info.get("numbers", [])
            if not numbers:
                continue
            send_sms_msg91(numbers, {"var1": info.get("village", zone_id), "var2": when})
            total += len(numbers)
            villages_hit.append(info.get("village", zone_id))
        print(f" >>> Broadcast queued to {total} resident(s) across "
              f"{len(villages_hit)} village(s).")

        # Email the operator one summary of the whole broadcast.
        mail = send_email(
            alert_emails(),
            "🐘 SAMANVAYA: village-wide alert broadcast",
            f"A range-wide wildlife alert was broadcast at {when}.\n\n"
            f"Villages notified: {', '.join(villages_hit)}\n"
            f"Residents reached: {total}\n\n"
            f"-- SAMANVAYA early-warning system\n",
        )
        if mail.get("ok") and not mail.get("stub"):
            print(f" >>> ✅ Broadcast summary emailed to {', '.join(mail.get('recipients', []))}")

        return {"status": "success", "sent": total, "villages": villages_hit}
    except Exception as exc:  # noqa: BLE001
        print(f" >>> ⚠️ Broadcast error: {exc}")
        return {"status": "error", "error": str(exc)}


def _parse(url_path):
    query = {}
    path = url_path
    if "?" in url_path:
        path, qs = url_path.split("?", 1)
        for part in qs.split("&"):
            if "=" in part:
                k, v = part.split("=", 1)
                query[k] = [v]
    return path, query


# ---------------------------------------------------------------------------
# Detection producer (real YOLO on real frames / RTSP)
# ---------------------------------------------------------------------------
MAX_KEPT_DETECTIONS = 60  # cap memory/snapshots during long demo sessions


def _prune_old_detections():
    """Keep the queue from growing forever during a long-running demo."""
    global pending_detections
    if len(pending_detections) <= MAX_KEPT_DETECTIONS:
        return
    processed = [d for d in pending_detections if d.get("processed")]
    overflow = len(pending_detections) - MAX_KEPT_DETECTIONS
    for d in processed[:overflow]:
        pending_detections.remove(d)
        snap = d.get("_snapshot_path")
        if snap and os.path.exists(snap):
            try:
                os.remove(snap)
            except OSError:
                pass


# How long an existing unresolved sighting keeps absorbing repeats of the same
# animal in the same village, instead of filing a new card each time.
DEDUPE_WINDOW_SECONDS = float(os.environ.get("SAMANVAYA_DEDUPE_WINDOW", "600"))


def _queue_detection(prediction, confidence, snapshot_path, village, species=None,
                     synthetic=False):
    _prune_old_detections()
    if not synthetic:
        # A REAL frame (live camera / upload) wins the screen: retire any canned
        # background detections still sitting in the feed, so the presenter only
        # ever sees what they actually showed the camera.
        for d in pending_detections:
            if d.get("_synthetic") and not d.get("processed"):
                d["processed"] = True

    # DEDUPE: the live camera re-reports the same animal every few seconds. One
    # leopard standing in front of the lens is ONE sighting, not forty cards.
    # Fold a repeat into the existing unresolved card — refresh its time and
    # keep the best frame — instead of filing another one.
    now = time.time()
    for d in pending_detections:
        if (not d.get("processed")
                and d["prediction"] == prediction
                and d["village"] == village
                and now - d.get("_last_seen", 0) < DEDUPE_WINDOW_SECONDS):
            d["_last_seen"] = now
            d["time"] = time.strftime("%I:%M %p")
            d["sightings"] = d.get("sightings", 1) + 1
            new_conf = int(round(confidence * 100))
            if new_conf > d["confidence"]:
                # Keep the most confident frame as the evidence shown to the guard.
                d["confidence"] = new_conf
                if snapshot_path:
                    old = d.get("_snapshot_path")
                    d["_snapshot_path"] = snapshot_path
                    if old and old != snapshot_path and os.path.exists(old):
                        try:
                            os.remove(old)
                        except OSError:
                            pass
            elif snapshot_path and os.path.exists(snapshot_path):
                try:
                    os.remove(snapshot_path)  # weaker frame — don't keep the file
                except OSError:
                    pass
            return d

    det = {
        "id": f"det-{int(time.time() * 1000)}",
        "camera": "Camera 3 - Border East",
        "prediction": prediction,
        "species": species,  # raw model match, e.g. "tiger" behind "Big Cat"
        "confidence": int(round(confidence * 100)),
        "time": time.strftime("%I:%M %p"),
        "village": village,
        "snapshot": None,  # filled below once we have the id
        "processed": False,
        "sightings": 1,  # how many times this same animal has been re-seen
        "_snapshot_path": snapshot_path,
        "_last_seen": time.time(),
        "_synthetic": synthetic,  # canned background frame, not a real camera hit
    }
    det["snapshot"] = f"{PUBLIC_BASE}/snapshot?id={det['id']}"
    pending_detections.append(det)
    print(f"\n[AI DETECTION] {prediction} ({det['confidence']}%) -> "
          f"queued for guard approval ({village})")
    return det


def _infer(frame, threshold=None):
    """Thread-safe single-frame inference.

    Returns (annotated_bgr, chosen_det|None, all_dets).
    """
    with INFER_LOCK:
        annotated, payload = analyze_frame(
            frame, confidence_threshold=threshold if threshold is not None else CONFIDENCE,
            model=MODEL)
    dets = payload.get("detections", [])
    if not dets:
        return annotated, None, []
    # Prefer the wild-animal threat (Elephant / Big Cat / Wild Boar); else the top human.
    threats = [d for d in dets if d.get("is_threat")]
    chosen = max(threats or dets, key=lambda d: d["confidence"])
    return annotated, chosen, dets


def _detect_on_frame(frame, village, synthetic=False):
    """Run the real model on one BGR frame; queue a pending guard alert if relevant."""
    annotated, chosen, _ = _infer(frame)
    if chosen is None:
        return None
    det_id = f"det-{int(time.time() * 1000)}"
    snap_path = os.path.join(SNAP_DIR, f"{det_id}.jpg")
    cv2.imwrite(snap_path, annotated)
    return _queue_detection(chosen["object_type"], chosen["confidence"], snap_path,
                            village, species=chosen.get("species"), synthetic=synthetic)


def _debug_scores(raw):
    """Show every prompt match for one image, including sub-threshold ones."""
    if MODEL is None:
        return {"status": "error", "error": "AI model offline"}
    try:
        import numpy as np
        from ai_detector import raw_scores
        frame = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
        if frame is None:
            return {"status": "error", "error": "Could not read that image"}
        scores = raw_scores(frame, model=MODEL)
        return {
            "status": "ok",
            "per_class_thresholds": CLASS_MIN_CONF,
            "matches": scores,
            "verdict": ("nothing matched at all — the prompts need rewording"
                        if not scores else
                        f"top match '{scores[0]['prompt']}' at {scores[0]['confidence']:.0%}"),
        }
    except Exception as exc:  # noqa: BLE001
        return {"status": "error", "error": str(exc)}


def _detect_uploaded(raw, village, queue=True):
    """
    Run the real model on an uploaded image (raw bytes).

    queue=True  -> file a pending guard alert (upload/one-shot); returns snapshot URL.
    queue=False -> LIVE-STREAM mode: just infer and return the annotated frame as a
                   base64 data URL, WITHOUT flooding the guard queue.
    """
    if MODEL is None:
        return {"status": "error", "error": "AI model offline"}
    # A real frame just arrived — mute the synthetic sample loop for a while so
    # the feed shows ONLY what the presenter is actually holding up.
    global LAST_LIVE_TS
    LAST_LIVE_TS = time.time()
    try:
        import numpy as np
        arr = np.frombuffer(raw, np.uint8)
        frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if frame is None:
            return {"status": "error", "error": "Could not read that image"}

        if queue:
            det = _detect_on_frame(frame, village)
            if det is None:
                return {"status": "ok", "found": False,
                        "message": "No wildlife or person detected — try an elephant, big cat, wild boar or a person."}
            return {
                "status": "ok", "found": True, "id": det["id"],
                "prediction": det["prediction"], "species": det.get("species"),
                "confidence": det["confidence"],
                "village": det["village"], "snapshot": det["snapshot"],
            }

        # LIVE mode: return box COORDINATES, not a rendered frame.
        #
        # We used to ship back a base64 JPEG with the boxes burned in, which the
        # UI painted over the webcam — so the "live camera" was really a 1 fps
        # slideshow that looked frozen. Sending coordinates lets the browser keep
        # showing its own smooth video and draw the boxes on top, and cuts the
        # response from ~100KB per frame to a few hundred bytes.
        _annotated, chosen, dets = _infer(frame, threshold=LIVE_CONFIDENCE)
        h, w = frame.shape[:2]
        boxes = [
            {
                "x1": d["bounding_box"][0], "y1": d["bounding_box"][1],
                "x2": d["bounding_box"][2], "y2": d["bounding_box"][3],
                "label": d["object_type"],
                "species": d.get("species"),
                "confidence": int(round(d["confidence"] * 100)),
                "threat": bool(d.get("is_threat")),
            }
            for d in dets
        ]
        if chosen is None:
            return {"status": "ok", "found": False, "boxes": [], "w": w, "h": h}
        return {
            "status": "ok", "found": True,
            "prediction": chosen["object_type"],
            "species": chosen.get("species"),
            "confidence": int(round(chosen["confidence"] * 100)),
            "boxes": boxes, "w": w, "h": h,
        }
    except Exception as exc:  # noqa: BLE001
        return {"status": "error", "error": str(exc)}


def run_real_samples():
    """Cycle real forest frames through YOLO on a timer."""
    os.makedirs(SAMPLE_DIR, exist_ok=True)
    samples = [os.path.join(SAMPLE_DIR, f) for f in sorted(os.listdir(SAMPLE_DIR))
               if f.lower().endswith((".jpg", ".jpeg", ".png"))]
    print(f"[camera_monitor] Real-inference mode on {len(samples)} sample frame(s).")
    i = 0
    while True:
        time.sleep(DETECT_INTERVAL)
        try:
            # Someone is demoing the live camera / uploads right now — stay out
            # of the way. Canned frames must never contradict the real one.
            if time.time() - LAST_LIVE_TS < LIVE_HOLD_SECONDS:
                continue
            active = [d for d in pending_detections if not d.get("processed")]
            if len(active) >= 3 or not samples:
                continue
            frame = cv2.imread(samples[i % len(samples)])
            i += 1
            if frame is None:
                continue
            _detect_on_frame(frame, random.choice(VILLAGES), synthetic=True)
        except Exception as exc:  # noqa: BLE001 — one bad frame must never kill the demo
            print(f"[camera_monitor] ⚠️ sample-frame error (skipped): {exc}")


def run_rtsp(url):
    """Detect on a live CCTV/RTSP stream."""
    print(f"[camera_monitor] RTSP mode: {url}")
    while True:
        cap = cv2.VideoCapture(url)
        if not cap.isOpened():
            print("[camera_monitor] RTSP not reachable, retrying in 10s")
            time.sleep(10)
            continue
        try:
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                try:
                    active = [d for d in pending_detections if not d.get("processed")]
                    if len(active) < 3:
                        _detect_on_frame(frame, VILLAGES[0])
                except Exception as exc:  # noqa: BLE001 — a bad RTSP frame must not kill the loop
                    print(f"[camera_monitor] ⚠️ RTSP frame error (skipped): {exc}")
                time.sleep(DETECT_INTERVAL)
        finally:
            cap.release()
        time.sleep(3)


def run_simulation():
    """Fallback if the real model can't load — keeps the UI populated."""
    print("[camera_monitor] Simulation fallback (model unavailable).")
    while True:
        time.sleep(random.randint(15, 25))
        if time.time() - LAST_LIVE_TS < LIVE_HOLD_SECONDS:
            continue  # a real camera/upload is driving the demo — stay quiet
        active = [d for d in pending_detections if not d.get("processed")]
        if len(active) < 3:
            species = random.choices(
                ["Elephant", "Human", "Big Cat", "Wild Boar"],
                weights=[45, 25, 15, 15],
            )[0]
            _queue_detection(species, random.randint(89, 97) / 100.0, None,
                             random.choice(VILLAGES), synthetic=True)


def producer():
    """
    Supervised producer loop. If the detection producer ever throws, log it,
    wait a few seconds and restart — the HTTP server (and the demo) must
    NEVER die because of one bad frame, file or model hiccup.
    """
    while True:
        try:
            if MODEL is None:
                run_simulation()
            elif os.environ.get("SAMANVAYA_RTSP"):
                run_rtsp(os.environ["SAMANVAYA_RTSP"])
            else:
                run_real_samples()
        except KeyboardInterrupt:
            raise
        except Exception as exc:  # noqa: BLE001
            print(f"[camera_monitor] ⚠️ producer crashed ({exc}) — restarting in 5s")
            time.sleep(5)


def start_server():
    httpd = ReusableHTTPServer(("", PORT), CameraAIServer)
    print(f"\n📶 SAMANVAYA Camera AI server listening on http://localhost:{PORT}")
    print("   GET /detections  /approve?id=  /dismiss?id=  /snapshot?id=")
    httpd.serve_forever()


if __name__ == "__main__":
    # If a Samanvaya server is already running, don't crash with a scary
    # traceback — just tell the user and exit cleanly.
    if _port_in_use(PORT):
        print(f"\n✅ A SAMANVAYA camera server is already running on :{PORT}.")
        print("   Your dashboard is already being served — nothing else to do.")
        print(f"   To restart fresh:  lsof -ti :{PORT} | xargs kill   then run again.")
        raise SystemExit(0)

    threading.Thread(target=start_server, daemon=True).start()
    try:
        producer()
    except KeyboardInterrupt:
        print("\nExiting SAMANVAYA Camera AI. Goodbye!")
