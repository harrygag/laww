# Webhook Testing Guide

## Webhook Payload Format

All 9 webhooks accept POST requests with the following structure:

### Request Headers
```
Content-Type: application/json
x-api-key: laww-webhook-secret-2025
```

### Request Body Schema
```json
{
  "caseId": "string (required) - Firestore case document ID",
  "userId": "string (required) - User making the request",
  "workflowData": {
    // Workflow-specific data (optional)
    // See individual workflow sections below
  }
}
```

### Response Schema
```json
{
  "status": "success",
  "result": {
    // Workflow-specific result data
  },
  "factChecker": {
    "status": "APPROVED" | "REVISION_NEEDED" | "ERROR",
    "issues": ["array of issues found"],
    "suggestions": ["array of suggestions"],
    "confidence": 85
  }
}
```

---

## Test Scripts

### Prerequisites
Create a test case in Firestore first:
```json
// Firestore: cases/test-case-001
{
  "clientName": "John Doe",
  "clientEmail": "johndoe@example.com",
  "caseType": "Personal Injury - Auto Accident",
  "description": "Client rear-ended at intersection on 2024-01-15",
  "dateCreated": "2024-01-20T10:00:00Z",
  "incidentDate": "2024-01-15",
  "defendantName": "Jane Smith",
  "claims": ["Negligence", "Failure to yield"],
  "documents": ["police-report.pdf", "medical-records.pdf"],
  "parties": ["John Doe (Plaintiff)", "Jane Smith (Defendant)"],
  "keyFacts": [
    "Defendant failed to stop at red light",
    "Client sustained whiplash injury",
    "Police report confirms defendant at fault"
  ],
  "medicalRecords": ["Initial ER visit 1/15/2024", "Follow-up with orthopedist 1/22/2024"],
  "medicalBills": [
    { "provider": "Memorial Hospital ER", "date": "2024-01-15", "amount": 3500 },
    { "provider": "North Texas Orthopedics", "date": "2024-01-22", "amount": 850 }
  ],
  "economicDamages": 15000,
  "nonEconomicDamages": 50000,
  "liability": "Defendant 100% at fault per police report"
}
```

---

## Individual Workflow Tests

### 1. Letter Drafting

**Endpoint:** `POST http://localhost:5678/webhook/letter-drafting`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "recipient": "Opposing Counsel - Smith & Associates",
    "purpose": "Settlement Demand Letter",
    "tone": "professional but firm",
    "deadline": "2024-12-15"
  }
}
```

**cURL Command:**
```bash
curl -X POST http://localhost:5678/webhook/letter-drafting \
  -H "Content-Type: application/json" \
  -H "x-api-key: laww-webhook-secret-2025" \
  -d @- <<'EOF'
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "recipient": "Opposing Counsel - Smith & Associates",
    "purpose": "Settlement Demand Letter"
  }
}
EOF
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "letterContent": "Dear Counsel,\n\nRe: John Doe v. Jane Smith...",
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "issues": [],
    "suggestions": [],
    "confidence": 95
  }
}
```

---

### 2. Calendar Scheduling

**Endpoint:** `POST http://localhost:5678/webhook/calendar-scheduling`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "eventType": "deposition",
    "participants": ["client", "opposing-counsel"],
    "preferredDates": ["2024-12-15", "2024-12-16"],
    "duration": 120
  }
}
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "events": [
      {
        "title": "Deposition of John Doe",
        "date": "2024-12-15",
        "time": "10:00",
        "duration": 120,
        "description": "Deposition scheduled for client John Doe",
        "location": "Law Office Conference Room A",
        "attendees": ["johndoe@example.com", "opposing@smithlaw.com"]
      }
    ],
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "conflicts": [],
    "suggestions": [],
    "confidence": 90
  }
}
```

---

### 3. Email Composer

**Endpoint:** `POST http://localhost:5678/webhook/email-composer`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "purpose": "case update",
    "keyPoints": [
      "Received medical records",
      "Scheduling deposition",
      "Settlement discussions ongoing"
    ]
  }
}
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "email": {
      "subject": "Case Update: John Doe v. Jane Smith",
      "body": "Dear Mr. Doe,\n\nI wanted to provide you with an update...",
      "to": "johndoe@example.com",
      "cc": [],
      "priority": "normal"
    },
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "issues": [],
    "suggestions": [],
    "confidence": 88
  }
}
```

---

### 4. Deposition Prep

**Endpoint:** `POST http://localhost:5678/webhook/depo-prep`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "depositionType": "defendant",
    "topics": ["accident scene", "injuries", "damages"]
  }
}
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "script": {
      "opening": [
        "Please state your full name for the record.",
        "What is your current address?"
      ],
      "topicSequences": [
        {
          "topic": "accident scene",
          "questions": [
            "Where were you at the time of the accident?",
            "What was the weather like that day?"
          ]
        }
      ],
      "documentQuestions": [],
      "closing": [],
      "anticipatedObjections": []
    },
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "issues": [],
    "suggestions": [],
    "confidence": 92
  }
}
```

---

### 5. Discovery Drafting

**Endpoint:** `POST http://localhost:5678/webhook/discovery-drafting`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "discoveryType": "Interrogatories",
    "targetParty": "defendant"
  }
}
```

---

### 6. Claim Analysis

**Endpoint:** `POST http://localhost:5678/webhook/claim-analysis`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "focusArea": "contradictions",
    "compareDocuments": ["statement-1", "deposition-transcript"]
  }
}
```

---

### 7. Medical Records

**Endpoint:** `POST http://localhost:5678/webhook/medical-records`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "summaryType": "chronological",
    "includeCosts": true
  }
}
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "summary": {
      "timeline": [
        {
          "date": "2024-01-15",
          "provider": "Memorial Hospital ER",
          "treatment": "Initial evaluation for whiplash",
          "cost": 3500
        }
      ],
      "diagnoses": ["Cervical strain (whiplash)", "Soft tissue injury"],
      "procedures": ["X-rays", "CT scan"],
      "ongoingCare": ["Physical therapy recommended"],
      "totalCost": 4350,
      "causationAnalysis": "Medical records confirm injuries consistent with rear-end collision"
    },
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "dateAccuracy": true,
    "costAccuracy": true,
    "issues": [],
    "suggestions": [],
    "confidence": 94
  }
}
```

---

### 8. Mediation Position

**Endpoint:** `POST http://localhost:5678/webhook/mediation-position`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "settlementDemand": 65000,
    "mediationDate": "2024-12-20",
    "strengths": ["Clear liability", "Medical documentation"],
    "weaknesses": ["Minor property damage"]
  }
}
```

---

### 9. Case Intake

**Endpoint:** `POST http://localhost:5678/webhook/case-intake`

**Test Payload:**
```json
{
  "caseId": "test-case-001",
  "userId": "attorney-001",
  "workflowData": {
    "intakeSource": "phone consultation",
    "urgency": "standard"
  }
}
```

**Expected Result:**
```json
{
  "status": "success",
  "result": {
    "caseFile": {
      "summary": "Auto accident case with clear liability...",
      "keyDates": [
        {
          "type": "incident",
          "date": "2024-01-15",
          "description": "Date of accident"
        }
      ],
      "parties": [
        {
          "name": "John Doe",
          "role": "plaintiff",
          "contact": "johndoe@example.com"
        }
      ],
      "assessment": {
        "liability": "Strong - defendant at fault",
        "damages": "Moderate - medical expenses plus pain/suffering",
        "viability": "high"
      },
      "nextSteps": [
        "Obtain complete medical records",
        "Send preservation letter",
        "File initial pleadings"
      ],
      "documentChecklist": [
        "Police report",
        "Medical records",
        "Insurance information"
      ],
      "statuteOfLimitations": {
        "date": "2026-01-15",
        "daysRemaining": 730,
        "urgency": "low"
      }
    },
    "caseId": "test-case-001"
  },
  "factChecker": {
    "status": "APPROVED",
    "solAccurate": true,
    "solExplanation": "Texas personal injury SOL is 2 years from incident",
    "issues": [],
    "suggestions": [],
    "confidence": 96
  }
}
```

---

## Automated Testing Script

Save as `test-all-webhooks.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:5678/webhook"
API_KEY="laww-webhook-secret-2025"

ENDPOINTS=(
  "letter-drafting"
  "calendar-scheduling"
  "email-composer"
  "depo-prep"
  "discovery-drafting"
  "claim-analysis"
  "medical-records"
  "mediation-position"
  "case-intake"
)

PAYLOAD='{
  "caseId": "test-case-001",
  "userId": "test-user",
  "workflowData": {
    "test": true
  }
}'

echo "Testing all 9 webhook endpoints..."
echo "=================================="

for endpoint in "${ENDPOINTS[@]}"; do
  echo ""
  echo "Testing: $endpoint"
  echo "---"

  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$endpoint" \
    -H "Content-Type: application/json" \
    -H "x-api-key: $API_KEY" \
    -d "$PAYLOAD")

  http_code=$(echo "$response" | tail -n 1)
  body=$(echo "$response" | sed '$d')

  if [ "$http_code" == "200" ]; then
    echo "✓ SUCCESS (HTTP $http_code)"
    echo "$body" | jq -r '.status' 2>/dev/null || echo "$body"
  else
    echo "✗ FAILED (HTTP $http_code)"
    echo "$body"
  fi
done

echo ""
echo "=================================="
echo "Testing complete!"
```

Run with:
```bash
chmod +x test-all-webhooks.sh
./test-all-webhooks.sh
```

---

## Error Testing

### Invalid API Key
```bash
curl -X POST http://localhost:5678/webhook/letter-drafting \
  -H "Content-Type: application/json" \
  -H "x-api-key: wrong-key" \
  -d '{"caseId": "test", "userId": "test"}'

# Expected: HTTP 500 with error message
```

### Missing Required Fields
```bash
curl -X POST http://localhost:5678/webhook/letter-drafting \
  -H "Content-Type: application/json" \
  -H "x-api-key: laww-webhook-secret-2025" \
  -d '{"caseId": "test"}'

# Expected: Error about missing userId
```

### Non-existent Case
```bash
curl -X POST http://localhost:5678/webhook/letter-drafting \
  -H "Content-Type: application/json" \
  -H "x-api-key: laww-webhook-secret-2025" \
  -d '{"caseId": "does-not-exist", "userId": "test"}'

# Expected: Firestore 404 error
```

---

## Performance Testing

Use Apache Bench or similar:

```bash
# Test 100 requests with 10 concurrent
ab -n 100 -c 10 -p payload.json -T application/json \
  -H "x-api-key: laww-webhook-secret-2025" \
  http://localhost:5678/webhook/letter-drafting
```

---

## Monitoring & Logging

Check n8n execution logs:
1. Go to http://localhost:5678
2. Click "Executions" in left sidebar
3. View detailed logs for each workflow run

Docker logs:
```bash
docker logs laww-n8n -f
```
