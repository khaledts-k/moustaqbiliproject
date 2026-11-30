# Recipe Google Cloud follows to package the site + backend into one "container"
# (a sealed box with Python, the backend and the website files inside).
# You never run this yourself: "gcloud run deploy --source ." uses it. See backend/README.md.
FROM python:3.12-slim

WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# The website files and the backend (.gcloudignore leaves out the big and private ones)
COPY . .

ENV STATS_STORE=firestore PYTHONUNBUFFERED=1
CMD exec gunicorn --chdir backend --bind :$PORT --workers 1 --threads 8 --timeout 0 main:app
