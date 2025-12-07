# n8n Legal Workflow Automation - 9 Workflows

This directory contains 9 pre-configured n8n workflow templates for legal automation.

## Workflows Overview

### Group 1: Outlook & Scheduling
1. **01-letter-drafting.json** - Draft professional legal letters with fact-checking
2. **02-calendar-scheduling.json** - Create calendar events with conflict checking
3. **03-email-composer.json** - Compose client emails with tone verification

### Group 2: Deposition Helpers
4. **04-depo-prep.json** - Generate deposition scripts with citation verification
5. **05-discovery-drafting.json** - Draft discovery requests with TX Rules compliance
6. **06-claim-analysis.json** - Find contradictions with quote verification

### Group 3: Client Helpers
7. **07-medical-records.json** - Summarize medical records with date/cost verification
8. **08-mediation-position.json** - Draft mediation positions with damage verification
9. **09-case-intake.json** - Create case files with statute of limitations checking

## Common Features

All workflows include:
- Webhook trigger with API key security
- Firestore case data integration
- Claude AI primary agent
- Claude AI fact checker
- Structured JSON responses
- Error handling

## Import Instructions

1. Start n8n: `docker-compose up -d`
2. Access: http://localhost:5678
3. Login with admin/laww-admin-2025
4. Click "Workflows" → "Add Workflow" → "Import from File"
5. Select each JSON file and import
6. Configure credentials (see below)
7. Activate each workflow

## Required Credentials

### 1. Anthropic (Claude) API
The workflows use HTTP Request nodes to call Claude API. You'll need to:
- Update the `x-api-key` header in each "Primary Agent" and "Fact Checker" node
- OR create a credential in n8n Settings and reference it

### 2. Firebase/Google Service Account
For Firestore data access:
- Add "Google Service Account" credential in n8n
- Upload your Firebase service account JSON
- Select this credential in "Fetch Case Data" nodes

### 3. Webhook Security
- API key is currently: `laww-webhook-secret-2025`
- Change this in production (see .env.n8n file)

## Webhook Endpoints

Once activated, endpoints will be:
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

## Request Format

All endpoints accept POST requests:

**Headers:**
```
Content-Type: application/json
x-api-key: laww-webhook-secret-2025
```

**Body:**
```json
{
  "caseId": "firestore-case-id",
  "userId": "user-id",
  "workflowData": {
    // Workflow-specific data
  }
}
```

## Response Format

```json
{
  "status": "success",
  "result": {
    // Workflow-specific result
  },
  "factChecker": {
    "status": "APPROVED" | "REVISION_NEEDED",
    "issues": [],
    "suggestions": [],
    "confidence": 0-100
  }
}
```

## Testing

See `WEBHOOK_TESTING.md` in the root directory for:
- Sample payloads for each workflow
- cURL commands
- Automated test scripts
- Expected responses

## Customization

### Modifying Prompts
Each workflow has Claude API prompts in the HTTP Request nodes. To customize:
1. Open workflow in n8n
2. Click on "Primary Agent" or "Fact Checker" node
3. Edit the message content in the body parameters
4. Save and test

### Adding Nodes
You can extend workflows by adding:
- Conditional logic (IF nodes)
- Data transformation (Function nodes)
- External API calls (HTTP Request nodes)
- Email sending (Email nodes)
- Database storage (Database nodes)

### Error Handling
Current error handling:
- API key validation in "Validate Input" node
- Try/catch for JSON parsing
- Fallback responses on errors

Add more robust error handling as needed.

## Architecture

Each workflow follows this pattern:

```
Webhook Trigger
    ↓
Validate Input (API key check)
    ↓
Fetch Case Data (Firestore)
    ↓
Transform Data
    ↓
Primary Agent (Claude API)
    ↓
Extract Result
    ↓
Fact Checker (Claude API)
    ↓
Format Response
    ↓
Webhook Response
```

## Performance Notes

- Average execution time: 5-15 seconds
- Claude API calls: 2 per workflow (primary + fact checker)
- Firestore read: 1 per workflow
- Consider caching for frequently accessed cases

## Security Considerations

1. **Change default credentials** before production
2. **Use HTTPS** in production (configure reverse proxy)
3. **Rate limiting** - consider adding to prevent abuse
4. **API key rotation** - rotate webhook and Claude API keys regularly
5. **Firestore security rules** - ensure proper access controls

## Troubleshooting

### Workflow fails immediately
- Check if workflow is activated (toggle in top right)
- Verify credentials are configured
- Check n8n execution logs

### Firestore connection fails
- Verify service account has Firestore access
- Check project ID matches (laww-aecab)
- Ensure Firestore security rules allow access

### Claude API errors
- Verify API key is correct
- Check rate limits
- Ensure sufficient credits

### JSON parsing errors
- The workflows have fallback JSON extraction
- Check Claude response format
- May need to adjust prompts for clearer JSON

## Next Steps

1. Import all 9 workflows
2. Configure credentials
3. Test each endpoint
4. Build React UI to call webhooks
5. Add error monitoring
6. Deploy to production

## Support

- n8n Docs: https://docs.n8n.io
- Claude API: https://docs.anthropic.com
- Firebase: https://firebase.google.com/docs

## Version History

- v1.0 - Initial 9 workflows created
- All workflows use Claude 3.5 Sonnet
- Firestore integration for case data
- Webhook-based triggers with API key security
