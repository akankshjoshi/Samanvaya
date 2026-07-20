#!/usr/bin/env python3
"""
alerts.py
=========

The "human-in-the-loop alerting" core for the Human-Wildlife Conflict system.

Flow this implements (framework-agnostic — call it from ANY UI: Gradio,
FastAPI, Flask, Streamlit, a desktop app ...):

    AI sees an elephant  ->  create a PENDING alert (snapshot + details)
                             |
        Forest guard reviews the pending alert in the dashboard
                             |
              +--------------+--------------+
              |                             |
        ✅ APPROVE                     ❌ DISMISS
     (send SMS to villagers)        (false alarm, nothing sent)

Nothing is ever sent to the public automatically — an SMS goes out ONLY when a
guard approves. That is the whole point: the guard is the gatekeeper.

Two things live here:
    1. `send_sms_msg91()` — sends a DLT-compliant template SMS via MSG91's v5
       Flow API. If no MSG91 auth key is configured it runs in STUB mode and
       just logs the SMS, so the whole system works end-to-end today without
       any credentials.
    2. `AlertStore` — a small, thread-safe store of pending / approved /
       dismissed alerts that your dashboard reads from and acts on.

Configuration (all via environment variables, so no secrets in code):
    MSG91_AUTHKEY      your MSG91 auth key            (required for real SMS)
    MSG91_TEMPLATE_ID  your DLT-approved template id  (required for real SMS)
    MSG91_SENDER_ID    6-char DLT sender/header       (optional; provider default used otherwise)

Recipients per camera zone are read from  recipients.json  (see the sample this
file writes on first run).
"""

from __future__ import annotations

import json
import os
import threading
import urllib.error
import urllib.request
import uuid
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# ---------------------------------------------------------------------------
# Paths / config
# ---------------------------------------------------------------------------
_HERE = Path(__file__).parent
RECIPIENTS_FILE = _HERE / "recipients.json"
SNAPSHOT_DIR = _HERE / "alert_snapshots"

MSG91_FLOW_URL = "https://control.msg91.com/api/v5/flow/"


# ---------------------------------------------------------------------------
# Recipients: which phone numbers to alert for each camera zone
# ---------------------------------------------------------------------------
def _write_sample_recipients() -> None:
    """Create a starter recipients.json the first time this runs.

    Zones are keyed by the SAMANVAYA village ids (see the Next.js app's
    constants/villages.js) so the guard picks a village and the SMS goes to
    that village's residents.
    """
    sample = {
        "_comment": (
            "Map each village zone to its display name and the mobile numbers to "
            "alert. Numbers MUST include the country code and no '+' "
            "(e.g. 919876543210 for India). Replace the placeholder numbers with "
            "the real resident/volunteer numbers for each village."
        ),
        "zones": {
            "ragihalli":     {"village": "Ragihalli",     "numbers": ["919000000001"]},
            "shivanahalli":  {"village": "Shivanahalli",  "numbers": ["919000000002"]},
            "bilwaradahalli":{"village": "Bilwaradahalli", "numbers": ["919000000003"]},
            "gollahalli":    {"village": "Gollahalli",    "numbers": ["919000000004"]},
            "muthanallur":   {"village": "Muthanallur",   "numbers": ["919000000005"]},
            "handenahalli":  {"village": "Handenahalli",  "numbers": ["919000000006"]},
            "kaggalipura":   {"village": "Kaggalipura",   "numbers": ["919000000007"]},
        },
    }
    RECIPIENTS_FILE.write_text(json.dumps(sample, indent=2, ensure_ascii=False))


def load_recipients() -> dict[str, Any]:
    """Load the zone -> {village, numbers} map, creating a sample if missing."""
    if not RECIPIENTS_FILE.exists():
        _write_sample_recipients()
    data = json.loads(RECIPIENTS_FILE.read_text())
    return data.get("zones", {})


def numbers_for_zone(zone: str) -> tuple[str, list[str]]:
    """Return (village_name, [numbers]) for a camera zone. Empty if unknown."""
    zones = load_recipients()
    entry = zones.get(zone, {})
    return entry.get("village", zone), list(entry.get("numbers", []))


# ---------------------------------------------------------------------------
# MSG91 SMS sender (DLT-compliant template / "Flow" API)
# ---------------------------------------------------------------------------
def _msg91_configured() -> bool:
    return bool(os.environ.get("MSG91_AUTHKEY") and os.environ.get("MSG91_TEMPLATE_ID"))


def send_sms_msg91(numbers: list[str], variables: dict[str, str]) -> dict[str, Any]:
    """
    Send a template SMS to `numbers` via MSG91's v5 Flow API.

    `variables` fills the ##placeholders## in your DLT-approved template, e.g.
    {"var1": "Rampur", "var2": "07:42 PM"} for a template like:
        "Alert: Elephant spotted near ##var1## at ##var2##. Please stay indoors."

    If MSG91 is not configured, this logs the SMS (STUB mode) and returns
    {"stub": True, ...} so the rest of the system keeps working.
    """
    if not numbers:
        return {"ok": False, "error": "no recipient numbers for this zone"}

    if not _msg91_configured():
        # --- STUB MODE: no credentials yet, just show what WOULD be sent ---
        print("\n[SMS-STUB] (MSG91 not configured — logging instead of sending)")
        print(f"[SMS-STUB]   to      : {', '.join(numbers)}")
        print(f"[SMS-STUB]   template: {os.environ.get('MSG91_TEMPLATE_ID', '<unset>')}")
        print(f"[SMS-STUB]   vars    : {variables}\n")
        return {"stub": True, "ok": True, "recipients": numbers, "variables": variables}

    # --- REAL SEND via MSG91 v5 Flow API ---
    recipients = [{"mobiles": n, **variables} for n in numbers]
    payload: dict[str, Any] = {
        "template_id": os.environ["MSG91_TEMPLATE_ID"],
        "short_url": "0",
        "recipients": recipients,
    }
    if os.environ.get("MSG91_SENDER_ID"):
        payload["sender"] = os.environ["MSG91_SENDER_ID"]

    req = urllib.request.Request(
        MSG91_FLOW_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "authkey": os.environ["MSG91_AUTHKEY"],
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read().decode("utf-8", "replace")
        return {"ok": True, "recipients": numbers, "response": body}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        return {"ok": False, "error": f"HTTP {exc.code}", "detail": detail}
    except Exception as exc:  # noqa: BLE001  (network, DNS, timeout ...)
        return {"ok": False, "error": str(exc)}


# ---------------------------------------------------------------------------
# Pending-alert store  (what the guard dashboard reads and acts on)
# ---------------------------------------------------------------------------
@dataclass
class PendingAlert:
    """One elephant sighting awaiting a guard's decision."""

    id: str
    camera: str                       # e.g. "cam-3"
    zone: str                         # e.g. "north-gate" (maps to recipients)
    confidence: float                 # top elephant confidence 0..1
    detected_at: str                  # ISO timestamp
    snapshot_path: str | None = None  # annotated frame saved to disk
    conflict: bool = False            # elephant AND human in frame
    status: str = "pending"           # pending | approved | dismissed
    resolved_at: str | None = None
    sms_result: dict[str, Any] | None = None

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


class AlertStore:
    """
    Thread-safe in-memory store of alerts.

    Swap the internals for a database later if you need history across
    restarts — the method surface (create / list_pending / approve / dismiss)
    is what your dashboard depends on, so it won't have to change.
    """

    def __init__(self) -> None:
        self._alerts: dict[str, PendingAlert] = {}
        self._lock = threading.Lock()

    def create(self, camera: str, zone: str, confidence: float,
               snapshot_path: str | None = None, conflict: bool = False) -> PendingAlert:
        alert = PendingAlert(
            id=uuid.uuid4().hex[:10],
            camera=camera,
            zone=zone,
            confidence=round(float(confidence), 4),
            detected_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
            snapshot_path=snapshot_path,
            conflict=conflict,
        )
        with self._lock:
            self._alerts[alert.id] = alert
        return alert

    def get(self, alert_id: str) -> PendingAlert | None:
        with self._lock:
            return self._alerts.get(alert_id)

    def list_pending(self) -> list[PendingAlert]:
        with self._lock:
            pend = [a for a in self._alerts.values() if a.status == "pending"]
        return sorted(pend, key=lambda a: a.detected_at, reverse=True)

    def list_all(self) -> list[PendingAlert]:
        with self._lock:
            return sorted(self._alerts.values(), key=lambda a: a.detected_at, reverse=True)

    def dismiss(self, alert_id: str) -> PendingAlert | None:
        """Guard marks it a false alarm — nothing is sent."""
        with self._lock:
            alert = self._alerts.get(alert_id)
            if alert and alert.status == "pending":
                alert.status = "dismissed"
                alert.resolved_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
            return alert

    def approve(self, alert_id: str) -> PendingAlert | None:
        """
        Guard confirms a real elephant — THIS is the only path that sends SMS.
        Looks up the villager numbers for the alert's zone and dispatches the
        DLT template via MSG91.
        """
        with self._lock:
            alert = self._alerts.get(alert_id)
            if alert is None or alert.status != "pending":
                return alert

        village, numbers = numbers_for_zone(alert.zone)
        local_time = _to_local_str(alert.detected_at)
        variables = {"var1": village, "var2": local_time}
        result = send_sms_msg91(numbers, variables)

        with self._lock:
            alert.status = "approved"
            alert.resolved_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
            alert.sms_result = result
        return alert


# ---------------------------------------------------------------------------
# Bridge from a detection payload -> a pending alert
# ---------------------------------------------------------------------------
def raise_alert_if_elephant(payload: dict[str, Any], store: AlertStore,
                            camera: str, zone: str,
                            snapshot_path: str | None = None) -> PendingAlert | None:
    """
    Call this with the payload from `ai_detector.analyze_frame`. If an elephant
    was detected it files a PENDING alert (for the guard to approve) and returns
    it; otherwise returns None. It never sends SMS by itself.
    """
    if not payload.get("elephants_present"):
        return None

    elephant_conf = max(
        (d["confidence"] for d in payload.get("detections", [])
         if d.get("object_type") == "Elephant"),
        default=0.0,
    )
    return store.create(
        camera=camera,
        zone=zone,
        confidence=elephant_conf,
        snapshot_path=snapshot_path,
        conflict=bool(payload.get("conflict_risk")),
    )


def _to_local_str(iso_ts: str) -> str:
    """Format an ISO UTC timestamp as a friendly local-ish time for the SMS."""
    try:
        dt = datetime.fromisoformat(iso_ts)
        return dt.astimezone().strftime("%d %b %I:%M %p")
    except Exception:  # noqa: BLE001
        return iso_ts


# ---------------------------------------------------------------------------
# Self-test / demo — proves the whole flow without a camera or credentials
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("=" * 70)
    print(" ALERT CORE SELF-TEST (stub SMS — no credentials needed)")
    print("=" * 70)

    store = AlertStore()

    # Simulate a detection payload like ai_detector.analyze_frame() returns.
    fake_payload = {
        "elephants_present": True,
        "conflict_risk": False,
        "detections": [
            {"object_type": "Elephant", "confidence": 0.91},
        ],
    }

    alert = raise_alert_if_elephant(fake_payload, store, camera="cam-3", zone="north-gate")
    print(f"\n1) AI raised a PENDING alert: id={alert.id}, "
          f"zone={alert.zone}, conf={alert.confidence:.2%}")

    print(f"2) Guard dashboard sees {len(store.list_pending())} pending alert(s).")

    print("3) Guard clicks APPROVE  -> SMS dispatch:")
    approved = store.approve(alert.id)
    print(f"   status now: {approved.status};  sms ok: {approved.sms_result.get('ok')}")

    print(f"4) Pending alerts remaining: {len(store.list_pending())}")
    print("\nDone. Set MSG91_AUTHKEY + MSG91_TEMPLATE_ID to send real SMS.")
