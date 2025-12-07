# Integration Test Scripts

Use these scripts to test your Gumloop integrations after setup.

---

## Test 1: Claude API

### Using curl
```bash
curl -X POST https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-3-5-sonnet-20241022",
    "max_tokens": 100,
    "messages": [
      {
        "role": "user",
        "content": "Summarize the concept of legal precedent in 2 sentences."
      }
    ]
  }'
```

### Expected Response
```json
{
  "id": "msg_...",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Legal precedent refers to..."
    }
  ],
  "model": "claude-3-5-sonnet-20241022",
  "stop_reason": "end_turn"
}
```

### Success Criteria
- HTTP 200 status
- Response contains "content" array
- Text is coherent legal explanation

---

## Test 2: CourtListener API

### Using curl
```bash
curl -X GET "https://www.courtlistener.com/api/rest/v3/search/?q=Brown+v+Board+of+Education&type=o" \
  -H "Authorization: Token YOUR_COURTLISTENER_API_KEY"
```

### Expected Response
```json
{
  "count": 100,
  "next": "...",
  "previous": null,
  "results": [
    {
      "id": 111111,
      "case_name": "Brown v. Board of Education",
      "court": "scotus",
      "date_filed": "1954-05-17",
      ...
    }
  ]
}
```

### Success Criteria
- HTTP 200 status
- Response contains "results" array
- At least one result returned
- Results contain Brown v. Board of Education case

---

## Test 3: Firebase REST API

### Using curl (List Cases)
```bash
curl -X GET "https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=5&key=YOUR_FIREBASE_API_KEY"
```

### Alternative: Using Bearer Token
If API key in query param doesn't work, try OAuth:
```bash
# First, get access token (requires service account)
# Then use:
curl -X GET "https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=5" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Expected Response
```json
{
  "documents": [
    {
      "name": "projects/laww-aecab/databases/(default)/documents/cases/CASE_ID",
      "fields": {
        "caseId": {"stringValue": "..."},
        "title": {"stringValue": "..."},
        "status": {"stringValue": "active"}
      },
      "createTime": "...",
      "updateTime": "..."
    }
  ]
}
```

### Success Criteria
- HTTP 200 status
- Response contains "documents" array
- Can read case data from Firestore

---

## Test 4: Webhook Endpoint

### Using curl
```bash
curl -X POST YOUR_GUMLOOP_WEBHOOK_URL \
  -H "x-api-key: laww-webhook-secret" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "test",
    "message": "Integration test for LAWW legal assistant",
    "timestamp": "2025-11-30T12:00:00Z"
  }'
```

### Using PowerShell (Windows)
```powershell
$headers = @{
    "x-api-key" = "laww-webhook-secret"
    "Content-Type" = "application/json"
}

$body = @{
    type = "test"
    message = "Integration test for LAWW legal assistant"
    timestamp = (Get-Date -Format "o")
} | ConvertTo-Json

Invoke-RestMethod -Uri "YOUR_GUMLOOP_WEBHOOK_URL" -Method Post -Headers $headers -Body $body
```

### Expected Response
```json
{
  "success": true,
  "workflowId": "...",
  "executionId": "...",
  "message": "Workflow triggered successfully"
}
```

### Success Criteria
- HTTP 200 or 202 status
- Workflow appears in Gumloop execution logs
- No authentication errors

---

## Test 5: Webhook Security (Negative Test)

### Test without API key (should fail)
```bash
curl -X POST YOUR_GUMLOOP_WEBHOOK_URL \
  -H "Content-Type: application/json" \
  -d '{"type": "test"}'
```

### Expected Response
```json
{
  "error": "Unauthorized",
  "message": "Missing or invalid API key"
}
```

### Success Criteria
- HTTP 401 or 403 status
- Request is rejected
- Error message indicates authentication failure

---

## Test 6: End-to-End Integration Test

Create a Gumloop workflow that:
1. Receives webhook request
2. Calls Claude to analyze a legal query
3. Searches CourtListener for relevant cases
4. Stores results in Firebase
5. Returns response

### Test Request
```bash
curl -X POST YOUR_GUMLOOP_WEBHOOK_URL \
  -H "x-api-key: laww-webhook-secret" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "research",
    "query": "What is the legal precedent for educational segregation?",
    "user_id": "test-user-123"
  }'
```

### Expected Workflow Steps
1. ✓ Webhook receives request
2. ✓ Claude analyzes query
3. ✓ CourtListener search executes
4. ✓ Results stored in Firebase
5. ✓ Response returned

### Success Criteria
- All integrations work together
- Data flows through pipeline
- Results stored in Firebase
- Response is coherent and relevant

---

## Monitoring and Debugging

### Check Gumloop Workflow Logs
1. Go to Gumloop workspace
2. Navigate to "Workflows" or "Executions"
3. Find your test workflow runs
4. Review execution details for each step
5. Check for errors or failures

### Common Error Messages

**Claude API**
- `authentication_error`: API key is invalid
- `rate_limit_error`: Too many requests
- `invalid_request_error`: Malformed request

**CourtListener**
- `401 Unauthorized`: Invalid API token
- `429 Too Many Requests`: Rate limit exceeded
- `404 Not Found`: Invalid endpoint

**Firebase**
- `403 Permission Denied`: Security rules or auth issue
- `404 Not Found`: Collection/document doesn't exist
- `400 Bad Request`: Malformed query

**Webhook**
- `401/403`: Missing or invalid x-api-key header
- `404`: Webhook URL incorrect
- `500`: Workflow error (check Gumloop logs)

---

## Performance Benchmarks

Record these metrics for baseline:

| Integration | Response Time | Success Rate | Notes |
|-------------|--------------|--------------|-------|
| Claude API | [TODO: ms] | [TODO: %] | [TODO] |
| CourtListener | [TODO: ms] | [TODO: %] | [TODO] |
| Firebase | [TODO: ms] | [TODO: %] | [TODO] |
| Webhook | [TODO: ms] | [TODO: %] | [TODO] |

---

## Test Data Sets

### Sample Legal Queries for Testing
1. "What is the legal precedent for educational segregation?"
2. "Explain the concept of probable cause in criminal law"
3. "What are the requirements for a valid contract?"
4. "Summarize the Miranda rights decision"
5. "What is the legal definition of negligence?"

### Sample Case Searches
1. "Brown v. Board of Education"
2. "Miranda v. Arizona"
3. "Roe v. Wade"
4. "Marbury v. Madison"
5. "Gideon v. Wainwright"

---

**Update GUMLOOP_SETUP.md with your test results!**
