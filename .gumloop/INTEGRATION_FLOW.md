# Gumloop Integration Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         LAWW Legal Assistant                     │
│                    (Gumloop Workspace: laww-legal)              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         EXTERNAL SYSTEMS                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Web App / Mobile App / Third-party System                      │
│                                                                  │
│  Sends POST request with:                                       │
│  - Header: x-api-key: laww-webhook-secret                       │
│  - Body: JSON payload                                           │
│                                                                  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ HTTPS POST
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GUMLOOP WEBHOOK ENDPOINT                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  URL: https://api.gumloop.com/workflows/[ID]/webhook/           │
│       legal-assistant                                           │
│                                                                  │
│  Authentication: Header-based (x-api-key)                       │
│  Method: POST                                                   │
│                                                                  │
│  ✓ Validates API key                                            │
│  ✓ Parses JSON payload                                          │
│  ✓ Triggers workflow                                            │
│                                                                  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ Triggers
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GUMLOOP WORKFLOW ENGINE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Orchestrates integration calls and data flow                   │
│  Manages error handling and retries                             │
│  Logs execution details                                         │
│                                                                  │
└───┬──────────────┬──────────────────┬─────────────────────────┬─┘
    │              │                  │                         │
    │              │                  │                         │
    ▼              ▼                  ▼                         ▼

┌──────────┐  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐
│ Claude   │  │ CourtListener│  │   Firebase   │  │  Slack       │
│ API      │  │ API          │  │ REST API     │  │  (Optional)  │
└──────────┘  └─────────────┘  └──────────────┘  └──────────────┘
```

---

## Integration Details

### 1. Claude API Integration

```
Gumloop Workflow
    │
    │ Uses Credential: "Anthropic API"
    │
    ▼
┌─────────────────────────────────────────────┐
│  POST https://api.anthropic.com/v1/messages │
├─────────────────────────────────────────────┤
│  Headers:                                   │
│  - x-api-key: [STORED IN GUMLOOP]           │
│  - anthropic-version: 2023-06-01            │
│  - content-type: application/json           │
│                                             │
│  Body:                                      │
│  {                                          │
│    "model": "claude-3-5-sonnet-20241022",   │
│    "max_tokens": 1000-4000,                 │
│    "messages": [...]                        │
│  }                                          │
└─────────────────────────────────────────────┘
    │
    │ Response
    ▼
┌─────────────────────────────────────────────┐
│  Legal analysis, research, or explanation   │
│  Structured as text or JSON                 │
└─────────────────────────────────────────────┘
```

**Use Cases:**
- Legal research and analysis
- Document summarization
- Concept explanation
- Argument evaluation
- Brief writing assistance

---

### 2. CourtListener API Integration

```
Gumloop Workflow
    │
    │ Uses Credential: "CourtListener API"
    │
    ▼
┌────────────────────────────────────────────────┐
│  GET https://www.courtlistener.com/api/       │
│      rest/v3/search/                           │
├────────────────────────────────────────────────┤
│  Headers:                                      │
│  - Authorization: Token [STORED IN GUMLOOP]    │
│                                                │
│  Query Parameters:                             │
│  - q: search query                             │
│  - type: o (opinions)                          │
│  - order_by: relevance                         │
│  - page_size: 10                               │
└────────────────────────────────────────────────┘
    │
    │ Response
    ▼
┌────────────────────────────────────────────────┐
│  {                                             │
│    "count": 100,                               │
│    "results": [                                │
│      {                                         │
│        "id": 12345,                            │
│        "case_name": "...",                     │
│        "court": "...",                         │
│        "date_filed": "...",                    │
│        ...                                     │
│      }                                         │
│    ]                                           │
│  }                                             │
└────────────────────────────────────────────────┘
```

**Use Cases:**
- Case search and retrieval
- Citation verification
- Finding similar cases
- Precedent research
- Court opinion analysis

---

### 3. Firebase REST API Integration

```
Gumloop Workflow
    │
    │ Uses Credential: "Firebase REST API"
    │
    ▼
┌────────────────────────────────────────────────┐
│  GET/POST/PATCH/DELETE                         │
│  https://firestore.googleapis.com/v1/          │
│  projects/laww-aecab/databases/(default)/      │
│  documents/{collection}/{document}             │
├────────────────────────────────────────────────┤
│  Authentication: One of:                       │
│  - Query param: ?key=[API_KEY]                 │
│  - Header: Authorization: Bearer [TOKEN]       │
│                                                │
│  Operations:                                   │
│  - List: GET /documents/cases                  │
│  - Get: GET /documents/cases/{id}              │
│  - Create: POST /documents/cases               │
│  - Update: PATCH /documents/cases/{id}         │
│  - Delete: DELETE /documents/cases/{id}        │
└────────────────────────────────────────────────┘
    │
    │ Response
    ▼
┌────────────────────────────────────────────────┐
│  {                                             │
│    "name": "projects/laww-aecab/.../cases/...",│
│    "fields": {                                 │
│      "caseId": {"stringValue": "..."},         │
│      "title": {"stringValue": "..."},          │
│      "status": {"stringValue": "..."}          │
│    },                                          │
│    "createTime": "...",                        │
│    "updateTime": "..."                         │
│  }                                             │
└────────────────────────────────────────────────┘
```

**Use Cases:**
- Store user queries and results
- Save legal research findings
- Manage case database
- Track document analyses
- User data persistence

---

## Workflow Execution Flow

### Example: Legal Research Workflow

```
1. REQUEST RECEIVED
   │
   │ POST /webhook/legal-assistant
   │ { "query": "What is legal precedent?" }
   │
   ▼

2. VALIDATE INPUT
   │
   │ Check: query not empty
   │ Check: valid API key
   │
   ▼

3. CLAUDE ANALYSIS
   │
   │ POST to Claude API
   │ Prompt: "Analyze this legal query: {query}"
   │
   │ ┌─────────────────────────────┐
   │ │ Claude Response:            │
   │ │ "Legal precedent refers to..│
   │ │ Key concepts: stare decisis,│
   │ │ binding vs persuasive..."   │
   │ └─────────────────────────────┘
   │
   ▼

4. EXTRACT KEYWORDS
   │
   │ Parse Claude response
   │ Extract: ["precedent", "stare decisis"]
   │
   ▼

5. COURTLISTENER SEARCH
   │
   │ GET CourtListener API
   │ Query: "legal precedent stare decisis"
   │
   │ ┌─────────────────────────────┐
   │ │ CourtListener Response:     │
   │ │ [                           │
   │ │   {                         │
   │ │     "case_name": "...",     │
   │ │     "court": "...",         │
   │ │     ...                     │
   │ │   }                         │
   │ │ ]                           │
   │ └─────────────────────────────┘
   │
   ▼

6. COMBINE RESULTS
   │
   │ Merge:
   │ - Claude's analysis
   │ - CourtListener cases
   │ - Relevant citations
   │
   ▼

7. STORE IN FIREBASE
   │
   │ POST to Firebase
   │ Collection: research_queries
   │ Document: {
   │   query: "...",
   │   analysis: "...",
   │   cases: [...],
   │   timestamp: "..."
   │ }
   │
   ▼

8. RETURN RESPONSE
   │
   │ {
   │   "success": true,
   │   "analysis": "...",
   │   "cases": [...],
   │   "stored_id": "..."
   │ }
   │
   ▼

9. END
```

---

## Error Handling Flow

```
Any Step
   │
   │ Error occurs?
   │
   ▼
┌─────────────────────────┐
│  Error Handler          │
├─────────────────────────┤
│  1. Log error to        │
│     Firebase            │
│  2. Determine error     │
│     type                │
│  3. Retry if transient  │
│  4. Return user-friendly│
│     error message       │
└─────────────────────────┘
   │
   ▼
Return to caller:
{
  "success": false,
  "error": {
    "code": "API_ERROR",
    "message": "Unable to complete request",
    "suggestion": "Please try again"
  }
}
```

---

## Data Flow Diagram

```
┌──────────────┐
│ User Request │
└──────┬───────┘
       │
       │ {"query": "..."}
       │
       ▼
┌──────────────┐
│   Webhook    │
└──────┬───────┘
       │
       │ Extract query
       │
       ▼
┌──────────────┐     ┌─────────────┐
│   Claude     │────▶│  Analysis   │
└──────────────┘     └──────┬──────┘
                            │
                            │ Keywords
                            │
                            ▼
                     ┌─────────────┐     ┌─────────────┐
                     │CourtListener│────▶│   Cases     │
                     └─────────────┘     └──────┬──────┘
                                                │
                                                │ Results
                                                │
                                                ▼
                                         ┌─────────────┐
                                         │   Combine   │
                                         └──────┬──────┘
                                                │
                                    ┌───────────┴───────────┐
                                    │                       │
                                    ▼                       ▼
                             ┌─────────────┐       ┌──────────────┐
                             │   Firebase  │       │   Response   │
                             │   (Store)   │       │  (to User)   │
                             └─────────────┘       └──────────────┘
```

---

## Security Flow

```
1. Request arrives at webhook
   │
   ▼
2. Check x-api-key header
   │
   ├─ Valid? ──▶ Continue
   │
   └─ Invalid? ──▶ Return 401 Unauthorized


3. Workflow executes
   │
   ▼
4. Retrieve credentials from Gumloop secure store
   │
   ├─ Anthropic API key
   ├─ CourtListener API token
   └─ Firebase API key
   │
   ▼
5. Make authenticated API calls
   │
   ├─ Claude: x-api-key header
   ├─ CourtListener: Authorization header
   └─ Firebase: Query param or Bearer token
   │
   ▼
6. Return results (no credentials exposed)
```

---

## Credential Storage

```
┌───────────────────────────────────┐
│   Gumloop Credential Store        │
├───────────────────────────────────┤
│                                   │
│  ┌─────────────────────────────┐ │
│  │ Anthropic API               │ │
│  │ - Name: Anthropic API       │ │
│  │ - Type: API Key             │ │
│  │ - Key: sk-ant-...   [HIDDEN]│ │
│  └─────────────────────────────┘ │
│                                   │
│  ┌─────────────────────────────┐ │
│  │ CourtListener API           │ │
│  │ - Name: CourtListener API   │ │
│  │ - Type: API Key             │ │
│  │ - Token: xxxxxx...  [HIDDEN]│ │
│  └─────────────────────────────┘ │
│                                   │
│  ┌─────────────────────────────┐ │
│  │ Firebase REST API           │ │
│  │ - Name: Firebase REST API   │ │
│  │ - Type: API Key             │ │
│  │ - Key: AIzaSy...    [HIDDEN]│ │
│  └─────────────────────────────┘ │
│                                   │
└───────────────────────────────────┘
         │
         │ Referenced by workflows
         │ (never exposed)
         ▼
    Workflow Steps
```

---

## Monitoring & Logging

```
Each Workflow Execution:

┌────────────────────────────────┐
│  Gumloop Execution Log         │
├────────────────────────────────┤
│  - Workflow ID                 │
│  - Execution ID                │
│  - Timestamp                   │
│  - Input payload               │
│  - Each step's result          │
│  - Error details (if any)      │
│  - Execution time              │
│  - Output response             │
└────────────────────────────────┘
         │
         │ Critical errors also logged to:
         ▼
┌────────────────────────────────┐
│  Firebase (error_logs)         │
├────────────────────────────────┤
│  {                             │
│    workflow_id: "...",         │
│    error_type: "...",          │
│    error_message: "...",       │
│    timestamp: "...",           │
│    stack_trace: "..."          │
│  }                             │
└────────────────────────────────┘
```

---

## Integration Summary

| Integration | Protocol | Auth Method | Primary Use |
|------------|----------|-------------|-------------|
| Claude API | HTTPS/REST | API Key (header) | AI analysis |
| CourtListener | HTTPS/REST | Token (header) | Case search |
| Firebase | HTTPS/REST | API Key (query) | Data storage |
| Webhook | HTTPS | API Key (header) | Trigger entry |

---

## Next: Building Workflows (GGG-14)

Once integrations are set up, use them to build:

1. **Legal Research Assistant** - Claude + CourtListener + Firebase
2. **Case Retrieval** - Firebase only
3. **Document Analysis** - Claude + Firebase
4. **Similar Case Finder** - Claude + CourtListener
5. **Legal Concept Explainer** - Claude + CourtListener
6. **Citation Verifier** - CourtListener + Firebase
7. **Timeline Generator** - Claude + Firebase
8. **Argument Analyzer** - Claude + CourtListener + Firebase
9. **Brief Summarizer** - Claude + Firebase

---

**All workflows will follow this basic pattern:**
1. Webhook receives request
2. Validate input
3. Call integrations as needed
4. Combine results
5. Store in Firebase
6. Return response
