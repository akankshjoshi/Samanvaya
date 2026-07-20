#!/usr/bin/env python3
"""
notify.py — outbound notification layer for SAMANVAYA.

Two channels, one entry point:

    * EMAIL — real SMTP (Gmail, Outlook, or any provider). Works today, free.
    * SMS   — delegated to alerts.send_sms_msg91 (DLT template via MSG91).

Both degrade to STUB mode when unconfigured: they log exactly what WOULD be
sent and report success, so the demo never breaks on a missing credential.

Configuration (all via environment / .env — never hardcode a password):

    SMTP_HOST       smtp.gmail.com                (default)
    SMTP_PORT       587                           (default, STARTTLS)
    SMTP_USER       your.address@gmail.com
    SMTP_PASSWORD   a Gmail APP PASSWORD, not your account password
    SMTP_FROM       display sender (defaults to SMTP_USER)
    ALERT_EMAILS    comma-separated recipients
    ALERT_PHONES    comma-separated numbers with country code, no '+'

Gmail note: a normal account password will NOT work. Turn on 2-Step
Verification, then create an App Password at
https://myaccount.google.com/apppasswords and put that 16-character value in
SMTP_PASSWORD.

Self-test:

    python notify.py                # stub or real, depending on your .env
    python notify.py --test         # send one real test alert to yourself
"""

from __future__ import annotations

import os
import smtplib
import ssl
from datetime import datetime
from email.message import EmailMessage
from typing import Any

try:
    from alerts import send_sms_msg91
except Exception:  # noqa: BLE001 — alerts.py is optional for email-only use
    send_sms_msg91 = None  # type: ignore[assignment]


# ---------------------------------------------------------------------------
# .env loading
#
# Vite reads .env for the frontend, but Python never did — so SMTP settings
# put there would silently never arrive. This reads it at import time without
# a third-party dependency. Real environment variables always win, so a
# hosting platform's config still overrides the file.
# ---------------------------------------------------------------------------
def _load_dotenv(path: str | None = None) -> None:
    path = path or os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.isfile(path):
        return
    try:
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, _, value = line.partition("=")
                key, value = key.strip(), value.strip().strip('"').strip("'")
                os.environ.setdefault(key, value)
    except OSError:
        pass  # unreadable .env must never stop the service


_load_dotenv()


# ---------------------------------------------------------------------------
# Config helpers
# ---------------------------------------------------------------------------
def _csv_env(name: str) -> list[str]:
    """Read a comma-separated env var into a clean list."""
    return [v.strip() for v in os.environ.get(name, "").split(",") if v.strip()]


def smtp_configured() -> bool:
    return bool(os.environ.get("SMTP_USER") and os.environ.get("SMTP_PASSWORD"))


def alert_emails() -> list[str]:
    return _csv_env("ALERT_EMAILS")


def alert_phones() -> list[str]:
    return _csv_env("ALERT_PHONES")


# ---------------------------------------------------------------------------
# Email
# ---------------------------------------------------------------------------
def send_email(to: list[str], subject: str, text: str,
               html: str | None = None) -> dict[str, Any]:
    """
    Send one email over SMTP with STARTTLS.

    Returns {"ok": bool, ...}. Never raises — a failed notification must not
    take down the detection service.
    """
    if not to:
        return {"ok": False, "error": "no recipients configured (ALERT_EMAILS)"}

    if not smtp_configured():
        print("\n[EMAIL-STUB] (SMTP not configured — logging instead of sending)")
        print(f"[EMAIL-STUB]   to     : {', '.join(to)}")
        print(f"[EMAIL-STUB]   subject: {subject}")
        print(f"[EMAIL-STUB]   body   : {text.strip()[:200]}\n")
        return {"ok": True, "stub": True, "recipients": to}

    host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    port = int(os.environ.get("SMTP_PORT", "587"))
    user = os.environ["SMTP_USER"]
    password = os.environ["SMTP_PASSWORD"]
    sender = os.environ.get("SMTP_FROM", user)

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"SAMANVAYA Alerts <{sender}>"
    msg["To"] = ", ".join(to)
    msg.set_content(text)
    if html:
        msg.add_alternative(html, subtype="html")

    try:
        ctx = ssl.create_default_context()
        with smtplib.SMTP(host, port, timeout=20) as server:
            server.starttls(context=ctx)
            server.login(user, password)
            server.send_message(msg)
        return {"ok": True, "recipients": to}
    except smtplib.SMTPAuthenticationError:
        return {"ok": False, "error": "SMTP login rejected — for Gmail you must "
                                      "use an App Password, not your account password"}
    except Exception as exc:  # noqa: BLE001 — network, DNS, TLS, timeout ...
        return {"ok": False, "error": str(exc)}


# ---------------------------------------------------------------------------
# Message bodies
# ---------------------------------------------------------------------------
def _bodies(species: str, village: str, confidence: int,
            when: str) -> tuple[str, str]:
    """Plain-text and HTML versions of the alert email."""
    text = (
        f"SAMANVAYA WILDLIFE ALERT\n"
        f"{'=' * 40}\n\n"
        f"{species} detected near {village}.\n\n"
        f"Confidence : {confidence}%\n"
        f"Time       : {when}\n"
        f"Verified by: Forest Guard, Bannerghatta Range\n\n"
        f"Please stay indoors and keep livestock secured.\n"
        f"Do not approach or attempt to drive the animal away.\n"
        f"Forest Department helpline: 1926\n\n"
        f"-- SAMANVAYA early-warning system\n"
    )
    html = f"""\
<html><body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;padding:24px">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;
              border:1px solid #e2e8f0">
    <div style="background:#166534;color:#fff;padding:20px 24px">
      <div style="font-size:12px;letter-spacing:.08em;opacity:.85">SAMANVAYA · BANNERGHATTA RANGE</div>
      <div style="font-size:22px;font-weight:800;margin-top:4px">Wildlife Alert</div>
    </div>
    <div style="padding:24px">
      <p style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 16px">
        {species} detected near {village}
      </p>
      <table style="width:100%;font-size:14px;color:#334155;border-collapse:collapse">
        <tr><td style="padding:6px 0;color:#64748b">Confidence</td>
            <td style="padding:6px 0;font-weight:700">{confidence}%</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Time</td>
            <td style="padding:6px 0;font-weight:700">{when}</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Verified by</td>
            <td style="padding:6px 0;font-weight:700">Forest Guard</td></tr>
      </table>
      <div style="margin-top:20px;padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;
                  border-radius:12px;color:#991b1b;font-size:13px;line-height:1.6">
        Stay indoors and keep livestock secured. Do not approach the animal or
        attempt to drive it away.<br><b>Forest Department helpline: 1926</b>
      </div>
    </div>
    <div style="padding:14px 24px;background:#f8fafc;color:#94a3b8;font-size:11px">
      Sent by the SAMANVAYA early-warning system.
    </div>
  </div>
</body></html>"""
    return text, html


# ---------------------------------------------------------------------------
# The one entry point the rest of the system calls
# ---------------------------------------------------------------------------
def notify_alert(species: str, village: str, confidence: int,
                 numbers: list[str] | None = None,
                 emails: list[str] | None = None) -> dict[str, Any]:
    """
    Fan one confirmed detection out to every channel.

    Returns {"email": {...}, "sms": {...}} — each with its own ok/stub flag, so
    one channel failing never hides the other's result.
    """
    when = datetime.now().astimezone().strftime("%d %b %Y, %I:%M %p")
    to = emails if emails is not None else alert_emails()
    phones = numbers if numbers is not None else alert_phones()

    text, html = _bodies(species, village, confidence, when)
    email_result = send_email(
        to, f"🐘 SAMANVAYA Alert: {species} near {village}", text, html
    )

    if send_sms_msg91 is not None and phones:
        sms_result = send_sms_msg91(phones, {"var1": village, "var2": when})
    else:
        sms_result = {"ok": False, "error": "no phone numbers configured (ALERT_PHONES)"}

    return {"email": email_result, "sms": sms_result}


# ---------------------------------------------------------------------------
# Self-test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import sys

    print("=" * 66)
    print(" SAMANVAYA NOTIFICATION SELF-TEST")
    print("=" * 66)
    print(f" SMTP configured : {smtp_configured()}"
          f"{'' if smtp_configured() else '  -> running in STUB mode'}")
    print(f" Email recipients: {alert_emails() or '(none — set ALERT_EMAILS)'}")
    print(f" SMS recipients  : {alert_phones() or '(none — set ALERT_PHONES)'}")
    print("-" * 66)

    if "--test" in sys.argv and not smtp_configured():
        print("\n Cannot send a real test: SMTP_USER / SMTP_PASSWORD are not set.")
        print(" Add them to .env (see .env.example) and re-run.\n")
        raise SystemExit(1)

    out = notify_alert("Elephant", "Kalkere", 91)

    print(f"\n EMAIL -> {out['email']}")
    print(f" SMS   -> {out['sms']}\n")
    if out["email"].get("ok") and not out["email"].get("stub"):
        print(" ✅ Real email sent. Check your inbox (and the spam folder).")
