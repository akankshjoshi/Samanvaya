# SAMANVAYA — Development Overview
### Human–Elephant Conflict Early-Warning System · Bannerghatta (Anekal) Range

---

## 1. CORE PROBLEM & SOLUTION

**In points**
- Bannerghatta National Park has an unfenced ~180 km human-settlement boundary; elephants cross into Kalkere, Ragihalli and Bannerghatta village farmland mostly between dusk and dawn.
- The existing warning chain is informal — a farmer sees an elephant, phones a neighbour or the range office. Warnings arrive late, reach few people, and are never recorded.
- Consequences: crop loss, property damage, human injury/death, and retaliatory harm to elephants — a loss on both sides.
- **Our solution:** a camera → AI → forest-guard → SMS pipeline. A boundary camera frame is analysed by an on-device AI model; if an elephant or a human intruder is detected, a *pending* alert with an annotated snapshot is raised.
- **The guard is the gatekeeper.** Nothing reaches the public automatically. A forest guard reviews the snapshot in a console and either **Approves** (villagers get an SMS) or **Dismisses** (false alarm, nothing sent).
- On approval the system also generates **evacuation guidance** — Safe / Risk / Easy corridors computed away from the elephant's position — and shows them on a live conflict map.
- Everything is bilingual (English + ಕನ್ನಡ) and designed to degrade gracefully: SMS works on feature phones, the dashboard works offline on mock data.

**In paragraph**

SAMANVAYA addresses the core failure in human–wildlife conflict management on the Bannerghatta boundary: the warning does not travel faster than the elephant. Detection today is human, ad hoc and unrecorded, so villagers learn of a herd only when it is already in the field. Our system closes that loop by placing a lightweight computer-vision model on the boundary camera feed, so an elephant or a human intrusion is detected within seconds of appearing in frame. Crucially, we deliberately did **not** build a fully automatic alarm. A false alarm broadcast to a village destroys trust in the system permanently, so every AI detection is queued as a *pending* alert and surfaced to a forest guard with the annotated snapshot, confidence score, camera, village and timestamp. Only on the guard's approval does an SMS go out to the registered villagers of that zone, and only then does the platform compute and render evacuation corridors on the live map. The result is a system that is fast where speed matters (detection) and human where judgement matters (broadcast) — which is also what makes it defensible to a Forest Department that must answer for every alert it sends.

---

## 2. FRONT END

**In points**
- Built as a **React 19 + TypeScript** single-page application, bundled by **Vite**, styled with **Tailwind CSS** and **MUI**, animated with **Framer Motion**, routed by **react-router-dom (HashRouter)**.
- **Public landing page (`Welcome.tsx`)** — the problem statement, solution, impact and brand identity for a funding/jury audience; ~1,500 lines, fully responsive.
- **Auth screens (`Login.tsx`, `Signup.tsx`)** — Supabase-backed sign-in/sign-up carrying the official SAMANVAYA identity mark.
- **Signed-in shell (`AppLayout.tsx`)** — persistent header with the brand lockup, quick links (AI Model, Guard console), language toggle, dark mode, and mobile bottom navigation.
- **Home dashboard (`Home.tsx`)** — real-time alert feed, live camera detection panel, risk summary; the largest screen in the app (~1,775 lines).
- **Guard Approval console (`GuardApproval.tsx`)** — the human-in-the-loop screen: pending detections with snapshots, Approve / Dismiss actions, and an embedded live conflict map.
- **Interactive map (`InteractiveMap.tsx`)** — Leaflet map with alert markers, village markers, volunteer positions, safe zones, movement trails and colour-coded evacuation routes; auto-fits to the Bannerghatta cluster.
- **Prediction / Live Detection (`Prediction.tsx`, `LiveDetection.tsx`)** — streams detections and annotated frames from the AI service.
- **Supporting screens** — `MapScreen`, `ReportScreen` (citizen sighting report), `Emergency` (one-tap helplines), `Community`, `Profile`, plus an in-app `AIAssistant`.
- **Bilingual by construction** — every user-facing string resolves through a locale switch (`en` / `kn`), not a bolt-on translation layer.
- Shared brand component (`SamanvayaLogo.tsx`) so the identity is identical on the landing page, login and inside the app.

**In paragraph**

The front end is a modern React 19 + TypeScript single-page application built with Vite and styled with Tailwind and MUI, totalling roughly 8,000 lines across twelve screens. It is deliberately split into two faces. The public face is a landing page that carries the pitch — problem, solution, technology and impact — for jury, department and funding audiences. The private face, reached after Supabase authentication, is the operational product: a live alert dashboard, a guard approval console where pending AI detections are judged one by one against their annotated snapshots, an interactive Leaflet conflict map layering alerts, villages, volunteers, safe zones, elephant movement trails and evacuation corridors, a live camera/AI detection view, and citizen-facing report and emergency screens. Two design decisions run through all of it. First, the interface is bilingual English–Kannada at the string level rather than as a translation patch, because the actual operators are Karnataka forest staff and village volunteers. Second, it is mobile-first and verified at 375 px as well as desktop widths, because a guard uses this on a phone in the field, not at a desk.

---

## 3. BACK END

**In points**
- A **Python AI service** (`camera_monitor.py`, 424 lines) runs on `http://localhost:8082` as the bridge between the camera/model and the dashboard.
- Clean HTTP contract: `GET /detections` (queue), `GET /approve?id=` (approve + send SMS), `GET /dismiss?id=` (false alarm), `GET /snapshot?id=` (annotated JPEG).
- **Detection engine** (`ai_detector.py`, 494 lines) — YOLOv8-Nano inference over an image, video file, webcam index, or a live **RTSP** CCTV stream (`SAMANVAYA_RTSP`); auto-installs dependencies, lazily downloads weights, draws labelled boxes and emits a structured JSON alert payload.
- Detects exactly the two classes that matter: **Human** (COCO class 0) and **Elephant** (COCO class 20).
- Configurable at runtime by environment variable — detection interval, confidence threshold, video source — so no code change is needed to retune in the field.
- **Alerting core** (`alerts.py`, 330 lines) — a thread-safe `AlertStore` of pending / approved / dismissed alerts, plus a DLT-compliant **MSG91 v5 Flow API** SMS sender.
- Recipients are resolved per camera zone from `recipients.json`, so the right village is warned rather than a blanket broadcast.
- **No secrets in code** — MSG91 auth key, template ID and sender ID all come from environment variables; with none set, the sender runs in **stub/test mode** and logs the SMS, so the full pipeline is demonstrable today without a live telecom account.
- The service self-checks its own port on startup and exits cleanly if an instance is already running — a small but real operational safeguard.

**In paragraph**

The back end is a purpose-built Python service rather than a general web framework, because its job is narrow and hard: pull frames, run inference, hold a queue, and fan out SMS on human approval. `ai_detector.py` wraps YOLOv8-Nano — the lightest Ultralytics model, chosen so it can run on a Raspberry Pi, Jetson Nano or a ruggedised trap camera at the forest boundary instead of requiring cloud round-trips over patchy rural connectivity. It accepts an image, a video file, a webcam or a live RTSP CCTV stream, detects the person and elephant classes, annotates the frame and emits a structured alert payload. `camera_monitor.py` wraps that in a small HTTP service on port 8082 exposing four endpoints the dashboard consumes, and `alerts.py` holds the thread-safe alert store and the MSG91 v5 Flow SMS sender, which is DLT-template compliant as Indian regulation requires. The architecture's most important property is that approval and dispatch are one atomic path: an SMS can only originate from a guard's `/approve` call, never from the model. Configuration — thresholds, intervals, video source, telecom credentials — is entirely environment-driven, so the same binary moves from demo laptop to field device without edits. At present the SMS layer runs in stub mode, logging each message end-to-end; switching it live requires only a DLT-approved template ID and the department's registered numbers.

---

## 4. DATABASE

**In points**
- **Supabase (managed PostgreSQL)** is the system of record, accessed from the client via `@supabase/supabase-js`.
- Tables in use today: **`users`** (identity, role, village, language preference), **`villages`** (name, coordinates, population at risk), **`alerts`** (detection, status, location, timestamps), **`elephant_reports`** (citizen-submitted sightings), **`emergency_contacts`** (per-zone helplines and officers).
- **Supabase Auth** handles sign-up, sign-in and session persistence (`AuthContext.tsx`, 451 lines); the app profile row in `users` is linked to the auth identity.
- All data access is centralised in `AppContext.tsx` (595 lines) — a single read/write layer rather than queries scattered across screens.
- **Graceful offline fallback**: `supabaseClient.ts` validates the configured URL and key, and if they are missing or still placeholders the entire app transparently falls back to high-fidelity local mock data. The demo never dies because of a network or credential failure.
- **Known gaps we are honest about:** the AI service's detection queue is currently in-memory (lost on restart) and not yet persisted to Supabase, and Row-Level Security policies still need to be authored and audited before any real citizen phone numbers are stored.

**In paragraph**

Persistence is handled by Supabase, a managed PostgreSQL platform that gives us a relational database, authentication and row-level security in one dependency — an appropriate choice for a two-person build that must nonetheless look credible to a government department. Five tables are live: `users` for identity, role, village and language preference; `villages` for coordinates and population at risk; `alerts` for detections and their approval state; `elephant_reports` for citizen-submitted sightings; and `emergency_contacts` for zone-wise helplines. Authentication runs on Supabase Auth with session persistence, and every read and write is funnelled through a single application context rather than being scattered across screens, so the data layer can be swapped or hardened in one place. A deliberate resilience feature is that the client validates its credentials at startup and silently falls back to rich local mock data if they are absent, meaning the product demonstrates identically with or without connectivity. Two gaps remain open and we state them plainly: the AI service's detection queue is still in-memory and is not yet written back to Supabase, so there is no durable audit trail of who approved what; and Row-Level Security policies must be written and reviewed before real villager phone numbers are stored, since that is personally identifiable data belonging to citizens.

---

## 5. SYSTEM INTEGRATION

**In points**
- **Camera → AI:** frame source (sample set, video, webcam, or live RTSP CCTV) is polled on a fixed interval and passed to YOLOv8 inference.
- **AI → Dashboard:** detections are exposed over HTTP on port 8082 and polled by the React app; annotated JPEG snapshots are served per detection ID.
- **Dashboard → Guard:** each detection is rendered in the approval console with snapshot, class, confidence, camera, village and time.
- **Guard → Villagers:** an approve action calls back into the Python service, which resolves the zone's recipients and dispatches the DLT-compliant SMS through MSG91.
- **Alert → Map:** an approved alert drops a marker on the Leaflet conflict map and triggers offline route generation (`safeRoutes.ts`) — Haversine distance, bearing and point projection produce colour-coded **Risk (red) / Safe (green) / Easy (blue)** corridors classified by whether they lead away from the elephant.
- **App → Database:** Supabase carries users, villages, alerts, reports and contacts, with automatic fallback to local data if unreachable.
- **Maps:** Leaflet with OpenStreetMap / CartoDB tiles — no paid mapping licence, and works with a local tile cache if needed.
- **Deliberately layered for degradation:** the dashboard runs without the AI service, the AI service runs without SMS credentials, and route generation runs entirely offline with no routing API. Each layer fails without taking the others down.

**In paragraph**

Integration is the part of this project that had to be engineered rather than assembled, because the components speak different languages and live in different runtimes. The chain runs camera → YOLOv8 inference → HTTP detection queue → React guard console → guard decision → MSG91 SMS → villager, with a parallel branch from the approved alert into the Leaflet map and the evacuation-route generator. Each hop uses the simplest contract that works: plain HTTP JSON between the Python service and the React app, environment variables for configuration, and a local module for route mathematics so that evacuation guidance is computed with Haversine distance and bearing projection rather than depending on a commercial routing API that would fail exactly when rural connectivity does. The organising principle throughout is graceful degradation. The dashboard runs without the AI service; the AI service runs without telecom credentials; routes are generated with no network at all; and the database falls back to local data. A boundary early-warning system whose value is highest during storms, power cuts and night operations cannot be built as a chain that breaks at its weakest link, so we built it as layers that fail independently.

---

## 6. TECHNOLOGY USED

**In points**
- **AI / Computer Vision:** YOLOv8-Nano (Ultralytics), OpenCV, Python 3 — edge-deployable object detection for Human and Elephant classes.
- **Front end:** React 19, TypeScript, Vite, Tailwind CSS, MUI, Framer Motion, Lucide icons, react-router-dom.
- **Mapping:** Leaflet + OpenStreetMap / CartoDB tiles; custom `divIcon` markers, layer groups, polylines and bounds fitting.
- **Backend service:** Python standard-library HTTP server, threaded alert store, environment-driven configuration.
- **Database & Auth:** Supabase (managed PostgreSQL + Auth + RLS).
- **Messaging:** MSG91 v5 Flow API with DLT-registered templates — the compliant route for transactional SMS in India.
- **Geospatial logic:** custom TypeScript module implementing Haversine distance, bearing and point projection for offline evacuation-route generation.
- **Tooling:** Node/npm, oxlint, TypeScript strict build, Git version control.
- **Cost posture:** every component is open-source or free-tier except SMS, which is paid per message — a genuinely low-cost stack for a department budget.

**In paragraph**

The stack was chosen for two constraints that a government deployment imposes and a startup demo does not: it must run at the forest edge on cheap hardware with unreliable power and connectivity, and it must cost almost nothing to operate at scale. On the intelligence side that meant YOLOv8-Nano with OpenCV in Python — the lightest credible detection model, deployable on a Raspberry Pi or Jetson Nano at the camera itself instead of streaming video to a cloud GPU. On the interface side it meant React 19 with TypeScript, Vite, Tailwind and Framer Motion, which produces a fast, responsive, statically-servable application that runs on any phone a guard already owns. Mapping uses Leaflet over OpenStreetMap tiles rather than a commercial maps API, avoiding both licence cost and a hard network dependency. Supabase provides PostgreSQL, authentication and row-level security as one managed dependency. The only paid component in the entire system is the SMS itself, sent through MSG91's DLT-compliant v5 Flow API because Indian telecom regulation permits no other route for transactional messaging. Every other layer is open-source or free-tier, which is the difference between a pilot a department can fund and a prototype it cannot.

---

## 7. EXPECTED IMPACT

**In points**
- **Time-to-warning falls from tens of minutes to under a minute** — detection is instant; the only delay is the guard's deliberate review.
- **Reach widens from a phone tree to a whole zone** — one approval SMSes every registered household in the affected village simultaneously.
- **Crop and property loss reduced** — earlier warning means farmers can secure fields, livestock and family before a herd arrives.
- **Human injury and death reduced** — the highest-risk scenario is an unwarned night encounter; that is precisely what the system removes.
- **Elephant deaths reduced** — fewer surprise encounters mean fewer panicked, retaliatory responses, protecting a Schedule I species.
- **False-alarm control preserves trust** — because a guard vets every alert, the village learns that a SAMANVAYA SMS always means a real elephant. Trust is the asset that makes the system usable in year three, not just week one.
- **Institutional memory created** — once alerts are persisted, the department gains a searchable record of crossing points, times and seasons: evidence for where to focus barriers, patrols and compensation.
- **Cost per village is low** — an edge camera plus a few paise of SMS, against crop-compensation claims that run into lakhs per season.
- **Directly replicable** — Bannerghatta is a template; the same stack transfers to any HWC boundary in Karnataka and beyond by changing camera locations, village coordinates and recipient lists.
- **Alignment with policy** — supports Forest Department objectives under Project Elephant and state HWC mitigation guidelines.

**In paragraph**

The expected impact is best measured on one axis: how much warning a village gets. Today that is often zero, and occasionally a few minutes passed along by phone. With SAMANVAYA it becomes a zone-wide SMS within roughly a minute of an elephant entering the camera frame — fast enough to secure a field, move livestock and keep children indoors. That single change propagates outward. Fewer surprise encounters mean fewer human injuries and deaths, which in turn means fewer retaliatory killings of a protected species, so the same intervention protects both sides of the conflict rather than trading one against the other. Because a forest guard vets every alert before it is broadcast, the system also protects the thing most early-warning projects lose within months — credibility. A village that has learned an alert always means a real elephant will act on it; one that has been woken three times by a false positive will not. Financially the case is straightforward: an edge camera and a few paise of SMS per alert, measured against crop-compensation claims running into lakhs per season and against damages no compensation covers. And once alerts are persisted, the Forest Department accumulates something it currently lacks entirely — a searchable record of where, when and how often elephants cross, which converts reactive compensation into evidence-based placement of barriers and patrols. Bannerghatta is the pilot, not the ceiling; the same stack transfers to any human–wildlife conflict boundary by changing camera locations, village coordinates and recipient lists.

---

## Current Build Status — an honest ledger

| Component | Status |
|---|---|
| YOLOv8 detection (Human / Elephant) | ✅ Working on real frames |
| HTTP AI service on :8082 | ✅ Working |
| Guard approval console + snapshots | ✅ Working |
| Live conflict map + Safe/Risk/Easy routes | ✅ Working |
| Bilingual English / Kannada UI | ✅ Working |
| Supabase auth + data layer | ✅ Working (with offline fallback) |
| MSG91 SMS dispatch | ⚠️ Test/stub mode — needs DLT template ID + registered numbers |
| Alert persistence & audit trail | ⚠️ In-memory only — Supabase write-back pending |
| Live RTSP CCTV input | ⚠️ Implemented, not yet field-tested on department hardware |
| Night / infrared detection | ⚠️ Unproven — needs IR-camera trial data |
| Row-Level Security policies | ⚠️ To be authored before storing real citizen numbers |
| Per-camera GPS for elephant position | ⚠️ Currently derived from village centroid |
