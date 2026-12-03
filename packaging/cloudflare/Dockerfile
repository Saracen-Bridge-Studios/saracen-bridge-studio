# Saracen Bridge Studio, web version, in a Cloudflare Container (1.3.13). Built from the repository root:
#   docker build -f packaging/cloudflare/Dockerfile .
FROM python:3.12-slim

RUN apt-get update -q && apt-get install -yq --no-install-recommends tesseract-ocr sqlite3 rclone ca-certificates tini \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY engine /app/engine
COPY ui /app/ui
COPY data /app/data
COPY sources /app/sources
COPY tools /app/tools
COPY projects /app/projects
COPY studio_launcher.py /app/studio_launcher.py
COPY packaging/cloudflare/entrypoint.sh /app/entrypoint.sh
COPY packaging/cloudflare/cloud_sync.py /app/cloud_sync.py

ENV STUDIO_WEB=1 STUDIO_CLOUD=1 STUDIO_HOME=/data/studio STUDIO_BIND=0.0.0.0 PYTHONUNBUFFERED=1 PYTHONPATH=/app/engine
EXPOSE 8080
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["sh", "/app/entrypoint.sh"]
