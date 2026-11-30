# Cloud Run container — sync uvicorn is fine at demo scale.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Uploads go to a scratch dir in local mode; Cloud Run uses GCS when
# GCS_BUCKET is set (the mounted volume is only a fallback).
ENV UPLOAD_DIR=/tmp/uploads
EXPOSE 8080

CMD exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}
