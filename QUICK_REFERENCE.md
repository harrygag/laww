# n8n Workflows - Quick Reference Card

## Quick Start (3 Steps)

1. **Start n8n:**
   ```bash
   docker-compose up -d
   ```

2. **Access UI:**
   - URL: http://localhost:5678
   - Login: admin / laww-admin-2025

3. **Import Workflows:**
   - Click "Workflows" → "Import from File"
   - Import all 9 JSON files from `n8n-workflows/`

---

## 9 Webhook Endpoints

```
POST http://localhost:5678/webhook/letter-drafting
POST http://localhost:5678/webhook/calendar-scheduling
POST http://localhost:5678/webhook/email-composer
POST http://localhost:5678/webhook/depo-prep
POST http://localhost:5678/webhook/discovery-drafting
POST http://localhost:5678/webhook/claim-analysis
POST http://localhost:5678/webhook/medical-records
POST http://localhost:5678/webhook/mediation-position
POST http://localhost:5678/webhook/case-intake
```

**All require:**
- Header: `x-api-key: laww-webhook-secret-2025`
- Body: `{ caseId, userId, workflowData }`

---

## Test Command Template

```bash
curl -X POST http://localhost:5678/webhook/[ENDPOINT] \
  -H "Content-Type: application/json" \
  -H "x-api-key: laww-webhook-secret-2025" \
  -d '{
    "caseId": "test-case-001",
    "userId": "test-user",
    "workflowData": {}
  }'
```

---

## Required API Keys

1. **Claude API** (Anthropic)
   - Get from: https://console.anthropic.com
   - Add to: Each workflow's HTTP Request nodes

2. **Firebase Service Account**
   - Get from: Firebase Console → Project Settings → Service Accounts
   - Add to: n8n Settings → Credentials → Google Service Account

3. **Webhook Security**
   - Current: `laww-webhook-secret-2025`
   - Change in: Each workflow's "Validate Input" node

---

## Workflow Groups

### Group 1: Outlook & Scheduling
- Letter Drafting
- Calendar Scheduling
- Email Composer

### Group 2: Deposition Helpers
- Depo Prep
- Discovery Drafting
- Claim Analysis

### Group 3: Client Helpers
- Medical Records
- Mediation Position
- Case Intake

---

## Common Response Format

```json
{
  "status": "success",
  "result": { /* workflow output */ },
  "factChecker": {
    "status": "APPROVED",
    "issues": [],
    "suggestions": [],
    "confidence": 95
  }
}
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| n8n won't start | Check Docker is running |
| Workflow fails | Check credentials configured |
| 404 error | Ensure workflow is activated |
| Auth error | Check API keys are correct |

---

## File Locations

- **Workflows:** `c:\Users\mickk\laww-1\n8n-workflows\`
- **Config:** `c:\Users\mickk\laww-1\docker-compose.yml`
- **Docs:** `c:\Users\mickk\laww-1\N8N_SETUP_GUIDE.md`
- **Tests:** `c:\Users\mickk\laww-1\WEBHOOK_TESTING.md`

---

## Docker Commands

```bash
# Start n8n
docker-compose up -d

# Stop n8n
docker-compose down

# View logs
docker logs laww-n8n -f

# Restart n8n
docker-compose restart

# Check status
docker ps
```

---

## Next Steps Checklist

- [ ] Start n8n Docker container
- [ ] Login to http://localhost:5678
- [ ] Import all 9 workflow JSON files
- [ ] Add Claude API key to workflows
- [ ] Add Firebase credentials to n8n
- [ ] Activate all 9 workflows
- [ ] Create test case in Firestore
- [ ] Test one webhook with curl
- [ ] Build React UI to call webhooks
- [ ] Deploy to production

---

## Support

- **Setup Guide:** N8N_SETUP_GUIDE.md
- **Testing Guide:** WEBHOOK_TESTING.md
- **Prompts:** PROMPT_TEMPLATES.md
- **Summary:** N8N_PROJECT_SUMMARY.md
