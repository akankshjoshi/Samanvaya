---
title: SAMANVAYA AI Detection Service
emoji: 🐘
colorFrom: green
colorTo: gray
sdk: docker
app_port: 8082
pinned: false
---

# SAMANVAYA

**Human–Wildlife Conflict early-warning platform for the Bannerghatta National Park border (Anekal, Karnataka).**

Farmers on the park periphery get no warning before elephants, leopards or wild
boar enter their fields. SAMANVAYA turns a camera at the forest edge into an SMS
alert in under three minutes: the model detects the animal, a Forest Guard
confirms it in one tap, and every farmer within the hazard radius is notified in
Kannada.

## Architecture

The system deploys as two independent pieces:

| Piece | Stack | Hosted on |
|---|---|---|
| Dashboard (farmer / guard / admin) | React 19 · TypeScript · Vite · Tailwind | Vercel |
| AI detection service | Python · YOLO-World · OpenCV | Hugging Face Spaces (Docker) |
| Auth, villages, reports | Supabase (Postgres) | Supabase cloud |

The frontend reaches the AI service through `VITE_AI_API`. If that is unset or
unreachable, the AI panels degrade to an "offline" state — the rest of the app
keeps working.

## The model

**YOLO-World** (`yolov8s-worldv2`), an open-vocabulary detector: classes are
supplied as *text prompts* rather than a fixed list. This matters because COCO —
what stock YOLO ships with — contains no tiger, lion, leopard or wild boar at
all, so a conventional model cannot detect the animals this project exists to
detect.

Active vocabulary:

| Prompt | Reported as | Raises an alert |
|---|---|---|
| tiger, lion, leopard, jaguar, cheetah, snow leopard | 🐆 Big Cat | yes |
| elephant | 🐘 Elephant | yes |
| wild boar, warthog | 🐗 Wild Boar | yes |
| person | 🧍 Human | no — people are who we protect |

The vocabulary is deliberately wildlife-only. Every additional prompt competes
for the same bounding box, so unrelated classes measurably degrade animal
accuracy. Measured on an M-series Mac: **57–106 ms/frame**, elephant 88–95%,
person 92–95%.

If YOLO-World cannot load (no network on a fresh machine), the service falls
back to YOLOv8n automatically rather than failing.

## Running locally

```bash
# 1. Frontend
npm install
cp .env.example .env      # fill in your Supabase + Maps keys
npm run dev               # http://localhost:5175

# 2. AI service (separate terminal)
pip install -r requirements.txt
python camera_monitor.py  # http://localhost:8082
```

Open the **AI Model** page, then either upload a photo or start the live camera.

## Environment

See [.env.example](.env.example). Never commit a real `.env` — secrets, model
weights and runtime snapshots are all gitignored.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Supabase project |
| `VITE_GOOGLE_MAPS_API_KEY` | movement map (optional) |
| `VITE_AI_API` | AI service URL; defaults to `http://localhost:8082` |
| `SAMANVAYA_PUBLIC_URL` | AI service's own public URL, for snapshot links |
| `SAMANVAYA_LIVE_HOLD` | seconds the demo feed stays muted after a real detection |

## Status

See [DEVELOPMENT_OVERVIEW.md](DEVELOPMENT_OVERVIEW.md) for the full build
write-up, including an honest ledger of what is production-ready and what is
still demo-grade (SMS runs in stub mode; alerts are held in memory, not yet
persisted; RTSP is untested against real trap-camera hardware).
