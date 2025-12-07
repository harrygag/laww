# Firebase Functions - Python (GGG-17)

## Overview

This directory contains Python-based Firebase Cloud Functions that integrate with the Gumloop Python SDK to run legal workflows programmatically.

## Files

### Core Files

- **gumloop.py** - Gumloop client wrapper class
- **workflow_mapping.py** - Maps workflow types to Gumloop flow IDs
- **run_workflow.py** - Main Firebase Functions (HTTP endpoints)
- **requirements.txt** - Python dependencies

### Test Files

- **test_workflows.py** - Validation and testing utilities

### Legacy Files

- **auth.ts** - TypeScript authentication functions (from GGG-7)

## Setup Instructions

### 1. Install Python Dependencies

```bash
cd functions
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Add the following to your `.env` file:

```bash
GUMLOOP_API_KEY=your_gumloop_api_key_here
GUMLOOP_USER_ID=your_gumloop_user_id_here
GUMLOOP_PROJECT_ID=your_gumloop_project_id_here
```

Get these values from your Gumloop dashboard:
- Log in to https://gumloop.com
- Go to Settings > API Keys
- Copy your API Key, User ID, and Project ID

### 3. Update Flow IDs

After creating workflows in Gumloop (GGG-14), update the flow IDs in `workflow_mapping.py`:

```python
WORKFLOW_MAPPING = {
    'letter-drafting': 'your_actual_flow_id_here',
    'calendar-scheduling': 'your_actual_flow_id_here',
    # ... etc
}
```

### 4. Deploy to Firebase

```bash
# Login to Firebase
firebase login

# Deploy functions
firebase deploy --only functions
```

## Available Functions

### 1. run_legal_workflow

**Endpoint:** `POST /run_legal_workflow`

Executes a legal workflow via Gumloop.

**Request:**
```json
{
  "caseId": "case-123",
  "workflowType": "letter-drafting",
  "userId": "user-abc",
  "inputs": {
    "recipientType": "opposing_counsel",
    "purpose": "Settlement Demand"
  }
}
```

**Response:**
```json
{
  "status": "success",
  "resultId": "result-xyz",
  "executionTime": 5234,
  "output": { ... },
  "workflowStatus": "APPROVED",
  "factChecker": { ... }
}
```

### 2. list_workflows

**Endpoint:** `GET /list_workflows`

Returns all available workflows with metadata.

**Response:**
```json
{
  "status": "success",
  "count": 9,
  "workflows": [
    {
      "type": "letter-drafting",
      "name": "Letter Drafting",
      "description": "Generate professional legal letters",
      "category": "document-generation",
      "requiredInputs": ["recipientType", "purpose"],
      "optionalInputs": ["caseContext", "tone", "deadline"]
    }
  ]
}
```

### 3. get_workflow_result

**Endpoint:** `GET /get_workflow_result?resultId=<id>`

Retrieves a specific workflow result from Firestore.

**Response:**
```json
{
  "status": "success",
  "resultId": "result-xyz",
  "result": {
    "userId": "user-123",
    "caseId": "case-456",
    "workflowType": "letter-drafting",
    "output": { ... }
  }
}
```

## Workflow Types

The system supports 9 legal workflow types:

1. **letter-drafting** - Generate professional legal letters
2. **calendar-scheduling** - Schedule court dates and appointments
3. **email-composer** - Compose professional legal emails
4. **depo-prep** - Prepare deposition questions
5. **discovery-drafting** - Draft discovery requests
6. **claim-analysis** - Analyze legal claims
7. **medical-records** - Review medical records
8. **mediation-position** - Draft mediation statements
9. **case-intake** - Process new case intake

## Testing

### Validate Test Payloads

```bash
python test_workflows.py validate
```

### Generate Curl Commands

```bash
python test_workflows.py curl
```

### Generate Postman Collection

```bash
python test_workflows.py postman > postman_collection.json
```

## Security

### Authentication

All functions require Firebase Authentication:

```javascript
// Client-side example
const idToken = await firebase.auth().currentUser.getIdToken();

fetch('https://YOUR-FUNCTION-URL/run_legal_workflow', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
```

### Environment Variables

- Never commit `.env` files
- Store sensitive credentials in Firebase Secret Manager
- Rotate API keys every 90 days

### Error Handling

Functions include comprehensive error handling:

- Invalid request format → 400 Bad Request
- Missing required fields → 400 Bad Request
- Workflow execution failure → 500 Internal Server Error
- Timeout (>300s) → 504 Gateway Timeout

## Firestore Schema

Workflow results are stored in `workflowResults/{resultId}`:

```json
{
  "userId": "user-123",
  "caseId": "case-456",
  "workflowType": "letter-drafting",
  "workflowName": "Letter Drafting",
  "inputs": { ... },
  "output": { ... },
  "status": "APPROVED",
  "factChecker": { ... },
  "executionTime": 5234,
  "executionId": "exec-xyz",
  "flowId": "flow_letter_drafting_001",
  "createdAt": "2025-11-30T12:00:00Z",
  "metadata": {
    "category": "document-generation",
    "estimatedTime": 5000,
    "version": "1.0.0"
  }
}
```

## Architecture

```
Client App (React/TypeScript)
    ↓
Firebase Authentication
    ↓
Cloud Function (Python)
    ↓
Gumloop Wrapper
    ↓
Gumloop API
    ↓
Legal Workflows (Claude, CourtListener, etc.)
    ↓
Results stored in Firestore
```

## Troubleshooting

### "GUMLOOP_API_KEY not found"

- Ensure `.env` file exists in functions directory
- Verify environment variables are set in Firebase Console
- Check that `firebase deploy` includes environment config

### "Invalid workflow type"

- Check that workflow type matches one of the 9 supported types
- Ensure case-sensitive matching (use lowercase with hyphens)

### "Workflow execution failed"

- Verify flow IDs in `workflow_mapping.py` are correct
- Check Gumloop dashboard for workflow errors
- Ensure all required inputs are provided

### "Permission denied" on Firestore

- Check Firestore security rules
- Verify user is authenticated
- Ensure user has access to the case

## Next Steps

1. Complete GGG-14: Build workflows in Gumloop
2. Update flow IDs in `workflow_mapping.py`
3. Test each workflow with sample data
4. Deploy to production
5. Monitor execution logs and errors

## Support

For issues or questions:
- Check Firebase Functions logs: `firebase functions:log`
- Review Gumloop execution history
- Consult GGG-17 completion report

## Version

- **Version:** 1.0.0
- **Created:** 2025-11-30
- **Task:** GGG-17
- **Developer:** Morgan (Backend)
