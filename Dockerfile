# SAMANVAYA AI detection service.
# Deploy this to Render / Railway / Fly — NOT to Vercel, which only runs
# short-lived serverless functions and cannot host a long-running YOLO process.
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

# Bake the weights into the image so the container does NOT download ~360MB on
# every cold start (and still works if the platform blocks outbound traffic).
RUN python -c "from ultralytics import YOLO; m = YOLO('yolov8s-worldv2.pt'); m.set_classes(['elephant'])"

ENV PORT=8082
EXPOSE 8082
CMD ["python", "-u", "camera_monitor.py"]
