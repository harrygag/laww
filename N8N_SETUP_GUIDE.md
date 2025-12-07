# n8n Workflow Infrastructure Setup Guide

## Overview
This guide will help you set up the n8n workflow automation platform for the LAWW legal workflow system with 9 webhook-based AI workflows.

## Prerequisites
- Docker Desktop installed and running
- Anthropic Claude API key
- CourtListener API key (optional for now)
- Firebase project configured (laww-aecab)

---

## Step 1: Start n8n Instance

### Option A: Using Docker Compose (Recommended)

1. Navigate to the project directory:
```bash
cd c:\Users\mickk\laww-1
```

2. Start n8n:
```bash
docker-compose up -d
```

3. Verify n8n is running:
```bash
docker ps
```

4. Access n8n web interface:
```
http://localhost:5678
```

5. Login credentials:
- Username: `admin`
- Password: `laww-admin-2025`

### Option B: Using Docker Run Command

```bash
docker run -d \
  --name laww-n8n \
  -p 5678:5678 \
  -e N8N_BASIC_AUTH_ACTIVE=true \
  -e N8N_BASIC_AUTH_USER=admin \
  -e N8N_BASIC_AUTH_PASSWORD=laww-admin-2025 \
  -v c:/Users/mickk/laww-1/n8n-data:/home/node/.n8n \
  n8nio/n8n:latest
```

---

## Step 2: Configure API Credentials in n8n

Once logged into n8n (http://localhost:5678):

### A. Add Anthropic (Claude) API Credentials

1. Click on your profile icon (top right)
2. Select "Settings" > "Credentials"
3. Click "Add Credential"
4. Search for "HTTP Request" or create custom credential
5. For Claude API, create a header-based authentication:
   - Name: `Anthropic API`
   - Header Name: `x-api-key`
   - Header Value: `your-anthropic-api-key-here`

**Note:** The workflows are configured to use HTTP Request nodes with manual header configuration. You can also set up a generic credential type.

### B. Add Google/Firebase Credentials

1. In n8n Settings > Credentials
2. Add "Google Service Account" credential
3. Upload your Firebase service account JSON file
4. Name it: `Firebase - laww-aecab`

This will be used for Firestore data access.

### C. Add CourtListener API (Optional)

1. Create another HTTP Request credential
2. Header Name: `Authorization`
3. Header Value: `Token your-courtlistener-api-key`

---

## Step 3: Import Workflows

### Import all 9 workflows:

1. In n8n, click "Workflows" in the left sidebar
2. Click "Add Workflow" > "Import from File"
3. Import each workflow file:
   - `n8n-workflows/01-letter-drafting.json`
   - `n8n-workflows/02-calendar-scheduling.json`
   - `n8n-workflows/03-email-composer.json`
   - `n8n-workflows/04-depo-prep.json`
   - `n8n-workflows/05-discovery-drafting.json`
   - `n8n-workflows/06-claim-analysis.json`
   - `n8n-workflows/07-medical-records.json`
   - `n8n-workflows/08-mediation-position.json`
   - `n8n-workflows/09-case-intake.json`

### Activate each workflow:

After importing, click the toggle switch to activate each workflow. The webhook endpoints will become active.

---

## Step 4: Configure Credentials in Workflows

For each workflow, you need to update the credential references:

1. Open each workflow
2. Click on nodes that say "Select credential" or show a red error icon
3. For **Fetch Case Data from Firestore** nodes:
   - Select your Firebase/Google Service Account credential
4. For **Primary Agent** and **Fact Checker** nodes:
   - These use HTTP Request nodes to call Claude API
   - Update the `x-api-key` header value to use your Anthropic API key

---

## Step 5: Webhook Endpoints

Once workflows are activated, your webhook endpoints will be:

```
http://localhost:5678/webhook/letter-drafting
http://localhost:5678/webhook/calendar-scheduling
http://localhost:5678/webhook/email-composer
http://localhost:5678/webhook/depo-prep
http://localhost:5678/webhook/discovery-drafting
http://localhost:5678/webhook/claim-analysis
http://localhost:5678/webhook/medical-records
http://localhost:5678/webhook/mediation-position
http://localhost:5678/webhook/case-intake
```

All endpoints:
- Accept `POST` requests
- Require `x-api-key` header: `laww-webhook-secret-2025`
- Expect JSON body with: `{ caseId, userId, workflowData }`

---

## Step 6: Test Webhooks

See `WEBHOOK_TESTING.md` for test scripts and sample payloads.

Quick test using curl:

```bash
curl -X POST http://localhost:5678/webhook/letter-drafting \
  -H "Content-Type: application/json" \
  -H "x-api-key: laww-webhook-secret-2025" \
  -d '{
    "caseId": "test-case-001",
    "userId": "user-123",
    "workflowData": {
      "recipient": "opposing counsel",
      "purpose": "settlement demand"
    }
  }'
```

---

## Architecture Overview

Each workflow follows this pattern:

```
[Webhook Trigger]
    ↓
[Validate Input & API Key]
    ↓
[Fetch Case Data from Firestore]
    ↓
[Transform Firestore Data]
    ↓
[Primary Agent - Claude API Call]
    ↓
[Extract Primary Result]
    ↓
[Fact Checker - Claude API Call]
    ↓
[Format Response]
    ↓
[Webhook Response]
```

---

## Security Notes

1. **Change default passwords** in production:
   - Update `N8N_BASIC_AUTH_PASSWORD` in docker-compose.yml
   - Update `WEBHOOK_API_KEY` in .env.n8n

2. **Protect API keys**:
   - Never commit actual API keys to git
   - Use environment variables
   - Rotate keys regularly

3. **Network security**:
   - In production, use HTTPS
   - Consider VPN or firewall rules
   - Use rate limiting

---

## Troubleshooting

### n8n won't start
- Check if port 5678 is already in use
- Verify Docker is running
- Check Docker logs: `docker logs laww-n8n`

### Workflows fail with authentication errors
- Verify API keys are correct
- Check credential configuration in n8n
- Ensure headers are properly set

### Firestore connection fails
- Verify Firebase service account JSON is correct
- Check Firestore security rules
- Verify project ID matches (laww-aecab)

### Webhook returns 404
- Ensure workflow is activated
- Check webhook path matches exactly
- Verify n8n is running

---

## Next Steps

1. Set up Firestore test data
2. Configure Claude API credentials
3. Test each workflow endpoint
4. Build React UI components to call these webhooks
5. Set up error monitoring and logging
6. Configure production deployment

---

## Support

For n8n documentation: https://docs.n8n.io
For Claude API: https://docs.anthropic.com/claude/reference/getting-started-with-the-api
For Firebase: https://firebase.google.com/docs
