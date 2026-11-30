# moustaqbili backend (visit counts and feedback)

A small Python program (built with Flask) that does two jobs:

1. **Serves the website**, the same files as before.
2. **Counts visits anonymously** and **saves the "Was this helpful?" answers**.

Online it saves to **Firestore** (Google Cloud's database). On your computer it saves to `backend/local-data.json`, so you can test without Google Cloud.

## What gets saved

| Saved | Not saved |
| :--- | :--- |
| Page name, language (en/ar), the day (Kuwait time) | Names, emails, IP addresses |
| A scrambled (hashed) form of a random cookie, so each visitor counts once per page per day | Scores, profile answers, searches |
| Feedback: yes/no and the comment, one per visitor per page (sending again replaces it) | |

The cookie is called `mq_vid`. It is a random number and lasts a year. Visitors whose browser sends "Do Not Track" are not counted. The About page explains this to visitors in English and Arabic.

| File | What it does |
| :--- | :--- |
| `main.py` | The web server: website files plus the `/api/...` addresses |
| `store.py` | Saving: `LocalStore` (a file) or `FirestoreStore` (Google Cloud) |
| `requirements.txt` | Python libraries the backend needs |
| `../Dockerfile` | Packing recipe Google Cloud uses when you upload |
| `../.gcloudignore` | Files that are not uploaded |
| `../assets/js/layout.js` | `sendStat()` at the bottom: the page side that sends the counts |

## Run it on your computer

Once, from the `moustaqbiliproject` folder:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install flask
```

Then each time:

```powershell
backend/.venv/Scripts/python backend/main.py
```

Open http://localhost:8080. To see the totals, open http://localhost:8080/stats.html and type the password (locally it is `local`). Or ask for them directly:

```powershell
Invoke-RestMethod http://localhost:8080/api/stats -Headers @{ "X-Stats-Key" = "local" } | ConvertTo-Json -Depth 5
```

## Put it on Google Cloud

The site runs on **Cloud Run** (Google runs the program for you and gives it a web address) and saves to **Firestore**. Both have a free tier that a school site should stay inside, but Google still needs a billing account linked to the project.

The project goes in the **students fall 2026** folder.

### 1. Sign in (you)

```powershell
gcloud auth login
```

A browser window opens. Sign in with the school Google account that can see the **students fall 2026** folder.

### 2. Create the project in the folder (you, in the console)

1. Go to https://console.cloud.google.com/projectcreate
2. **Project name:** `moustaqbili`. Note the **Project ID** under it (for example `moustaqbili-123456`).
3. **Location:** click **Browse** and pick the **students fall 2026** folder.
4. Click **Create**.

If the folder is not in the list, or you get "permission denied", ask the person who manages the school's Google Cloud to give you the **Project Creator** role on that folder.

### 3. Turn on billing (you)

Go to https://console.cloud.google.com/billing/linkedaccount, choose the project and link the school's billing account. Then add a budget alert (Billing > Budgets & alerts, for example 5 USD) so you get an email if costs ever start.

### 4. Switch on the services and the database (Claude can run these)

```powershell
gcloud config set project PROJECT_ID
```

```powershell
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com
```

```powershell
gcloud firestore databases create --location=me-central1
```

Firestore deletes the short-lived "seen" records by itself after two days:

```powershell
gcloud firestore fields ttls update expires --collection-group=seen --enable-ttl
```

Let the website program write to the database (PROJECT_NUMBER is on the project's dashboard):

```powershell
gcloud projects add-iam-policy-binding PROJECT_ID --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" --role="roles/datastore.user"
```

### 5. Upload the site (Claude can run this)

From the `moustaqbiliproject` folder. Make up two long random passwords first and keep them somewhere safe, **not** in Git:

- `VISITOR_SALT`: scrambles visitor IDs. Never change it, or everyone counts as new.
- `STATS_KEY`: the password for reading the totals.

```powershell
gcloud run deploy moustaqbili --source . --region me-central1 --allow-unauthenticated --max-instances 2 --set-env-vars "VISITOR_SALT=YOUR_SALT,STATS_KEY=YOUR_KEY"
```

It prints the site's address (`https://moustaqbili-....run.app`). `--max-instances 2` caps how many copies Google runs, which also caps the cost. Run the same command again (without `--set-env-vars`) to upload a new version of the site.

### 6. Read the totals

Open `https://YOUR-ADDRESS.run.app/stats.html` and type your `STATS_KEY`. Or ask for them directly:

```powershell
Invoke-RestMethod https://YOUR-ADDRESS.run.app/api/stats?days=30 -Headers @{ "X-Stats-Key" = "YOUR_KEY" } | ConvertTo-Json -Depth 5
```

You can also browse the raw data in the console: **Firestore > Data**.
