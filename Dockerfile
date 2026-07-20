# SAMANVAYA — single-container deploy (Hugging Face Spaces).
#
# Stage 1 builds the React dashboard; stage 2 runs the Python AI service and
# serves that build from the SAME port. One URL, one deployment, and the AI
# genuinely works because the model lives in the same container as the site.

# ---------- Stage 1: build the frontend ----------
FROM node:20-slim AS web

WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci

# Vite bakes env vars into the bundle at BUILD time, so the keys must be
# present here. On Hugging Face these come from the Space's secrets.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_GOOGLE_MAPS_API_KEY
# Empty on purpose: the AI server is the same origin as the site, so the
# frontend calls /detections directly instead of a cross-origin localhost URL.
ENV VITE_AI_API=""

COPY . .
RUN npm run build


# ---------- Stage 2: the AI service ----------
FROM python:3.11-slim

# OpenCV needs these even in headless mode.
RUN apt-get update && apt-get install -y --no-install-recommends \
        libglib2.0-0 libgl1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install deps first so code edits don't invalidate the (slow) torch layer.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ai_detector.py camera_monitor.py alerts.py ./
COPY ai_samples ./ai_samples

# The built dashboard, served by camera_monitor.py at "/".
COPY --from=web /web/dist ./static

# Bake the weights into the image so the container does NOT download ~360MB on
# every cold start (and still works if the platform blocks outbound traffic).
RUN python -c "from ultralytics import YOLO; m = YOLO('yolov8s-worldv2.pt'); m.set_classes(['elephant'])"

# Hugging Face routes to 7860 by default.
ENV PORT=7860
EXPOSE 7860
CMD ["python", "-u", "camera_monitor.py"]
