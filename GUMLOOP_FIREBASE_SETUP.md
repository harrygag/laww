# Gumloop + Firebase Integration Setup Guide

## Quick Reference

**Gumloop Project ID:** `fdb6f9e9e1d541deb80dc7192fc4e0dc`
**Firebase Project:** `laww-aecab`

---

## Step 1: Get Firebase Service Account Key (5 minutes)

1. **Go to Firebase Console**
   ```
   https://console.firebase.google.com/project/laww-aecab/settings/serviceaccounts/adminsdk
   ```

2. **Generate New Private Key**
   - Click "Generate New Private Key"
   - Confirm by clicking "Generate Key"
   - A JSON file will download: `laww-aecab-firebase-adminsdk-xxxxx.json`

3. **Save the Service Account Key**
   ```bash
   # Move the downloaded JSON file to your functions directory
   # Rename it to: serviceAccountKey.json

   mv ~/Downloads/laww-aecab-firebase-adminsdk-*.json c:\Users\mickk\laww-1\functions\serviceAccountKey.json
   ```

4. **Add to .gitignore**
   ```bash
   # Already done! The file is in .gitignore
   # Verify:
   cat .gitignore | grep serviceAccountKey
   ```

---

## Step 2: Set Gumloop Environment Variables (3 minutes)

### Option A: Local Development (.env file)

1. **Copy .env.example to .env**
   ```bash
   cd c:\Users\mickk\laww-1
   copy .env.example .env
   ```

2. **Edit .env file**
   Open `.env` and update:
   ```bash
   # Gumloop Configuration
   GUMLOOP_API_KEY=<your_gumloop_api_key>
   GUMLOOP_USER_ID=<your_gumloop_user_id>
   GUMLOOP_PROJECT_ID=fdb6f9e9e1d541deb80dc7192fc4e0dc

   # Firebase Admin SDK
   FIREBASE_SERVICE_ACCOUNT_PATH=functions/serviceAccountKey.json
   ```

3. **Get Gumloop Credentials**
   - Go to: https://gumloop.com/settings/api
   - Copy your:
     - API Key
     - User ID
   - Paste into `.env`

### Option B: Firebase Functions Environment (Production)

```bash
# Set environment variables for deployed functions
firebase functions:config:set \
  gumloop.api_key="your_api_key" \
  gumloop.user_id="your_user_id" \
  gumloop.project_id="fdb6f9e9e1d541deb80dc7192fc4e0dc"

# Verify
firebase functions:config:get
```

---

## Step 3: Initialize Firebase Admin in Python Functions

The Firebase Admin SDK is already configured in `functions/run_workflow.py`:

```python
from firebase_admin import firestore, initialize_app, credentials

# For local development with service account
import os
service_account_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_PATH')
if service_account_path:
    cred = credentials.Certificate(service_account_path)
    initialize_app(cred)
else:
    # For deployed functions (uses default credentials)
    initialize_app()
```

**No changes needed!** The code automatically detects whether to use:
- **Local**: Service account JSON file
- **Deployed**: Default Firebase credentials

---

## Step 4: Install Python Dependencies (2 minutes)

```bash
cd c:\Users\mickk\laww-1\functions
pip install -r requirements.txt
```

**Requirements:**
- firebase-admin==6.2.0
- gumloop (SDK for Gumloop API)
- functions-framework==3.5.0

---

## Step 5: Test the Integration (5 minutes)

### Test Firebase Admin Connection

```python
# Run this in functions/ directory
python -c "
from firebase_admin import credentials, firestore, initialize_app
import os

cred = credentials.Certificate('serviceAccountKey.json')
initialize_app(cred)
db = firestore.client()

# Test query
cases = db.collection('cases').limit(1).get()
print(f'Firebase connection: OK')
print(f'Found {len(list(cases))} test cases')
"
```

### Test Gumloop Connection

```python
# Test Gumloop SDK
python -c "
import os
os.environ['GUMLOOP_API_KEY'] = 'your_api_key'
os.environ['GUMLOOP_USER_ID'] = 'your_user_id'
os.environ['GUMLOOP_PROJECT_ID'] = 'fdb6f9e9e1d541deb80dc7192fc4e0dc'

from gumloop import GumloopWrapper
client = GumloopWrapper()
print('Gumloop connection: OK')
"
```

### Test Full Workflow Execution

```bash
# Use the test script
cd c:\Users\mickk\laww-1\functions
python test_workflows.py validate
```

Expected output:
```
✓ Firebase Admin SDK initialized
✓ Gumloop client initialized
✓ All 9 workflows validated
✓ Test passed: 9/9 workflows
```

---

## Step 6: Deploy to Firebase (Optional, for Production)

```bash
# Build frontend
cd c:\Users\mickk\laww-1
npm run build

# Deploy everything
firebase deploy

# Or deploy only functions
firebase deploy --only functions

# Or deploy only hosting
firebase deploy --only hosting
```

**Deployment Checklist:**
- ✅ Service account key uploaded to Firebase (not needed, uses default)
- ✅ Environment variables set (`firebase functions:config:set`)
- ✅ Python dependencies in requirements.txt
- ✅ Firestore security rules deployed
- ✅ Firebase Storage rules deployed

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                          │
│              (React App on Vercel/Firebase Hosting)          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓ HTTP Request
┌─────────────────────────────────────────────────────────────┐
│              Firebase Cloud Functions (Python)               │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ run_legal_workflow()                                    │ │
│  │  - Validates request                                    │ │
│  │  - Initializes Firebase Admin SDK                       │ │
│  │  - Calls Gumloop SDK                                    │ │
│  └────────────────┬───────────────────────────────────────┘ │
└───────────────────┼─────────────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ↓           ↓           ↓
   ┌────────┐  ┌────────┐  ┌────────────┐
   │Firebase│  │Gumloop │  │ Firestore  │
   │ Admin  │  │  API   │  │  (Results) │
   │  SDK   │  │        │  │            │
   └────────┘  └───┬────┘  └────────────┘
                   │
                   ↓
           ┌──────────────┐
           │ Gumloop      │
           │ Workspace    │
           │ (Workflows)  │
           │              │
           │ Project ID:  │
           │ fdb6f9e...   │
           └──────────────┘
```

---

## Environment Variables Summary

| Variable | Value | Location |
|----------|-------|----------|
| **GUMLOOP_PROJECT_ID** | `fdb6f9e9e1d541deb80dc7192fc4e0dc` | `.env` or Firebase config |
| **GUMLOOP_API_KEY** | `<your_api_key>` | Get from Gumloop dashboard |
| **GUMLOOP_USER_ID** | `<your_user_id>` | Get from Gumloop dashboard |
| **FIREBASE_SERVICE_ACCOUNT_PATH** | `functions/serviceAccountKey.json` | Local dev only |

---

## Troubleshooting

### Error: "GUMLOOP_API_KEY environment variable is required"

**Solution:**
```bash
# Check if .env file exists
ls .env

# If not, copy from example
copy .env.example .env

# Edit and add your Gumloop credentials
```

### Error: "Could not load default credentials"

**Solution:**
```bash
# Make sure serviceAccountKey.json exists
ls functions/serviceAccountKey.json

# If not, download from Firebase Console
```

### Error: "Flow ID not found"

**Solution:**
- You need to create the actual workflows in Gumloop UI first
- Follow GGG-14 to create the 9 workflows
- Then update `functions/workflow_mapping.py` with real flow IDs

---

## Next Steps

1. ✅ **Configure Gumloop** (GGG-13)
   - Create account at gumloop.com
   - Get API key and user ID
   - Set environment variables

2. ✅ **Build Workflows** (GGG-14)
   - Create 9 legal workflows in Gumloop UI
   - Get flow IDs for each workflow
   - Update `workflow_mapping.py`

3. ✅ **Test Integration** (GGG-17)
   - Run `python test_workflows.py`
   - Verify Firebase + Gumloop connection

4. ✅ **Deploy** (GGG-18)
   - Deploy functions: `firebase deploy --only functions`
   - Deploy frontend: `vercel deploy` or `firebase deploy --only hosting`

---

## Security Notes

🔒 **NEVER commit these files:**
- `.env` (contains API keys)
- `functions/serviceAccountKey.json` (contains Firebase credentials)
- Both are already in `.gitignore`

🔒 **Rotate keys regularly:**
- Gumloop API keys: Every 90 days
- Firebase service accounts: Annually

🔒 **Use environment-specific credentials:**
- Development: `.env` file
- Production: Firebase Functions config

---

## Quick Command Reference

```bash
# Local development
npm run dev                          # Start React dev server
firebase emulators:start            # Start Firebase emulators

# Testing
python functions/test_workflows.py  # Test workflow integration
firebase functions:shell            # Test functions locally

# Deployment
npm run build                       # Build React app
firebase deploy --only functions    # Deploy functions only
firebase deploy --only hosting      # Deploy frontend only
firebase deploy                     # Deploy everything

# Environment
firebase functions:config:set KEY=VALUE  # Set function env var
firebase functions:config:get            # View all env vars
```

---

**Status:** ✅ Gumloop Project ID configured (`fdb6f9e9e1d541deb80dc7192fc4e0dc`)
**Next:** Download Firebase service account key and add Gumloop API credentials
