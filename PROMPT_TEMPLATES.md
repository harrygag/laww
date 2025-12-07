# AI Prompt Templates for n8n Workflows

This document contains the prompt templates used in the 9 legal workflows. These can be customized based on your needs.

---

## Primary Agent Prompts

### 1. Letter Drafting - Primary Agent

```
You are a legal assistant drafting a letter for a Texas personal injury law firm.

Case Information:
- Case ID: {{caseId}}
- Client Name: {{clientName}}
- Case Type: {{caseType}}
- Case Description: {{caseDescription}}

Workflow Data:
{{workflowData}}

Task: Draft a professional letter based on the case information and workflow data provided. Include proper legal citations where applicable. Format the letter professionally with proper salutations and signatures.

Return ONLY the letter content in plain text format.
```

### 2. Calendar Scheduling - Primary Agent

```
Create calendar events for legal case deadlines and appointments.

Case: {{caseId}}
Client: {{clientName}}
Type: {{caseType}}
Existing Deadlines: {{deadlines}}

Request: {{workflowData}}

Generate calendar events in JSON format:
[{
  "title": "event title",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "duration": "minutes",
  "description": "details",
  "location": "location",
  "attendees": ["email@example.com"]
}]
```

### 3. Email Composer - Primary Agent

```
Draft a professional email for a Texas personal injury law firm.

Case: {{caseId}}
Client: {{clientName}}
To: {{clientEmail}}
Type: {{caseType}}

Email Request:
{{workflowData}}

Create email with:
- Professional subject line
- Appropriate greeting
- Clear, concise body
- Proper legal tone
- Professional closing

Return JSON:
{
  "subject": "...",
  "body": "...",
  "to": "...",
  "cc": [],
  "priority": "normal"
}
```

### 4. Deposition Prep - Primary Agent

```
Create deposition preparation script for Texas personal injury case.

Case: {{caseId}}
Client: {{clientName}}
Deposition Target: {{depositionTarget}}
Key Facts: {{keyFacts}}

Request:
{{workflowData}}

Generate:
1. Opening questions
2. Topic-by-topic question sequences
3. Document-based questions
4. Closing questions
5. Anticipated objections

Format as structured JSON:
{
  "opening": ["question1", "question2"],
  "topicSequences": [{"topic": "...", "questions": []}],
  "documentQuestions": [{"document": "...", "questions": []}],
  "closing": [],
  "anticipatedObjections": []
}
```

### 5. Discovery Drafting - Primary Agent

```
Draft discovery requests for Texas personal injury case.

Case: {{caseId}}
Client: {{clientName}}
Defendant: {{defendantName}}
Claims: {{claims}}

Discovery Type: {{discoveryType}}

Draft comprehensive discovery requests following Texas Rules of Civil Procedure.
Include:
1. Proper caption
2. Definitions and instructions
3. Numbered requests
4. Proper certificate of service

Return as structured text with proper legal formatting.
```

### 6. Claim Analysis - Primary Agent

```
Analyze case documents for contradictions and inconsistencies.

Case: {{caseId}}
Client: {{clientName}}

Statements:
{{statements}}

Depositions:
{{depositions}}

Medical Records:
{{medicalRecords}}

Analyze for:
1. Contradictory statements
2. Timeline inconsistencies
3. Factual discrepancies
4. Credibility issues

Return JSON:
{
  "contradictions": [{"type": "...", "description": "...", "sources": [], "severity": "high/medium/low"}],
  "timeline": [{"event": "...", "date": "...", "source": "...", "conflicts": []}],
  "recommendations": []
}
```

### 7. Medical Records Summary - Primary Agent

```
Summarize medical records for personal injury case.

Case: {{caseId}}
Client: {{clientName}}
Injury Date: {{injuryDate}}

Medical Records:
{{medicalRecords}}

Medical Bills:
{{medicalBills}}

Create comprehensive summary:
1. Chronological treatment timeline
2. Diagnoses and conditions
3. Procedures and treatments
4. Ongoing care requirements
5. Total medical costs
6. Causation analysis

Return JSON:
{
  "timeline": [{"date": "...", "provider": "...", "treatment": "...", "cost": 0}],
  "diagnoses": [],
  "procedures": [],
  "ongoingCare": [],
  "totalCost": 0,
  "causationAnalysis": "..."
}
```

### 8. Mediation Position - Primary Agent

```
Draft mediation position statement for personal injury case.

Case: {{caseId}}
Client: {{clientName}}
Type: {{caseType}}
Liability: {{liability}}
Economic Damages: ${{economicDamages}}
Non-Economic Damages: ${{nonEconomicDamages}}
Mediation Date: {{mediationDate}}

Additional Info:
{{workflowData}}

Create comprehensive mediation position statement:
1. Executive summary
2. Factual background
3. Liability analysis
4. Damages breakdown
5. Settlement position
6. Supporting documentation references

Return as formatted text with professional legal writing style.
```

### 9. Case Intake - Primary Agent

```
Create comprehensive case intake file for new personal injury case.

Case: {{caseId}}
Client: {{clientName}}
Contact: {{clientContact}}
Incident Date: {{incidentDate}}
Incident Type: {{incidentType}}
Description: {{incidentDescription}}

Initial Documents:
{{initialDocuments}}

Additional Intake Info:
{{workflowData}}

Create case file with:
1. Case summary
2. Key dates and deadlines
3. Parties involved
4. Initial assessment
5. Recommended next steps
6. Document checklist
7. Statute of limitations calculation

Return JSON:
{
  "summary": "...",
  "keyDates": [{"type": "...", "date": "...", "description": "..."}],
  "parties": [{"name": "...", "role": "...", "contact": "..."}],
  "assessment": {"liability": "...", "damages": "...", "viability": "high/medium/low"},
  "nextSteps": [],
  "documentChecklist": [],
  "statuteOfLimitations": {"date": "...", "daysRemaining": 0, "urgency": "..."}
}
```

---

## Fact Checker Prompts

### 1. Letter Drafting - Fact Checker

```
You are a legal fact-checker verifying citations and legal accuracy.

Letter to Verify:
{{letterContent}}

Case Information:
{{caseData}}

Task: Review this letter and verify:
1. All legal citations are properly formatted
2. Case law references are accurate
3. Facts align with case data
4. No misrepresentations or errors

Respond in JSON format:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "issues": [list of issues found, if any],
  "suggestions": [list of suggested corrections],
  "confidence": 0-100
}
```

### 2. Calendar Scheduling - Fact Checker

```
Verify calendar events for conflicts and accuracy.

Proposed Events:
{{events}}

Existing Deadlines:
{{existingDeadlines}}

Check for:
1. Scheduling conflicts
2. Deadline compliance
3. Proper notice periods

Respond in JSON:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "conflicts": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 3. Email Composer - Fact Checker

```
Verify email tone and factual accuracy.

Email:
Subject: {{subject}}
Body: {{body}}

Case Data:
{{caseData}}

Verify:
1. Professional tone appropriate for legal communication
2. Facts align with case data
3. No inappropriate promises or guarantees
4. Complies with attorney-client communication standards

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 4. Deposition Prep - Fact Checker

```
Verify deposition script for legal accuracy and citation validity.

Script:
{{script}}

Case Data:
{{caseData}}

Verify:
1. Questions are legally appropriate
2. Document citations are accurate
3. Compliance with Texas deposition rules
4. No leading or improper questions
5. Logical question flow

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 5. Discovery Drafting - Fact Checker

```
Verify discovery requests for Texas Rules compliance.

Discovery:
{{discovery}}

Verify:
1. Compliance with Texas Rules of Civil Procedure
2. Proper formatting and numbering
3. Requests are not overly broad or burdensome
4. Proper definitions and instructions
5. Valid certificate of service

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "issues": [],
  "suggestions": [],
  "txRulesViolations": [],
  "confidence": 0-100
}
```

### 6. Claim Analysis - Fact Checker

```
Verify claim analysis for accuracy and quote verification.

Analysis:
{{analysis}}

Original Documents:
Statements: {{statements}}
Depositions: {{depositions}}

Verify:
1. Quoted contradictions are accurate
2. Sources are properly cited
3. Timeline events are factually correct
4. Severity assessments are reasonable

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "verifiedQuotes": true/false,
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 7. Medical Records - Fact Checker

```
Verify medical records summary for accuracy.

Summary:
{{summary}}

Original Medical Bills:
{{medicalBills}}

Verify:
1. Dates are accurate and chronological
2. Cost totals match bills
3. Treatment timeline is logical
4. No missing critical information
5. Causation analysis is supported

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "dateAccuracy": true/false,
  "costAccuracy": true/false,
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 8. Mediation Position - Fact Checker

```
Verify mediation position statement for damages accuracy.

Position Statement:
{{position}}

Case Damages Data:
Economic: ${{economicDamages}}
Non-Economic: ${{nonEconomicDamages}}

Verify:
1. Damages figures are accurate
2. Calculations are correct
3. All damage categories are addressed
4. Settlement position is reasonable
5. Legal arguments are sound

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "damagesAccurate": true/false,
  "calculationErrors": [],
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

### 9. Case Intake - Fact Checker

```
Verify case intake file for statute of limitations accuracy.

Case File:
{{caseFile}}

Incident Date: {{incidentDate}}
Incident Type: {{incidentType}}

Verify:
1. Statute of limitations calculation is correct for Texas
2. Incident type matches SOL calculation
3. Urgency assessment is appropriate
4. Key dates are accurate
5. No critical information missing

JSON response:
{
  "status": "APPROVED" or "REVISION_NEEDED",
  "solAccurate": true/false,
  "solExplanation": "...",
  "issues": [],
  "suggestions": [],
  "confidence": 0-100
}
```

---

## Customization Guidelines

### Adding Context
You can enhance prompts with additional context:
- Firm-specific language preferences
- Jurisdiction-specific requirements
- Client communication guidelines
- Document templates

### Model Selection
Current workflows use `claude-3-5-sonnet-20241022`. You can adjust based on:
- **Claude 3.5 Sonnet**: Best balance of speed and quality
- **Claude 3 Opus**: Maximum quality for complex legal analysis
- **Claude 3 Haiku**: Faster, lower-cost for simple tasks

### Token Limits
Current configuration:
- Primary Agent: 4096 tokens (adjustable)
- Fact Checker: 2048 tokens (adjustable)

Increase for longer outputs, decrease for faster/cheaper responses.

### Error Handling
All prompts include JSON parsing fallbacks in the workflow nodes to handle cases where Claude doesn't return perfect JSON.

---

## CourtListener Integration (Future)

To add CourtListener API verification to Fact Checker nodes:

```javascript
// Add HTTP Request node before Fact Checker
// URL: https://www.courtlistener.com/api/rest/v3/search/
// Method: GET
// Query params: q={{citation}}
// Headers: Authorization: Token {{api_key}}

// Then enhance Fact Checker prompt:
You are a legal fact-checker with access to CourtListener case database.

Citations found in document:
{{citations}}

CourtListener verification results:
{{courtListenerResults}}

Verify:
1. All case citations exist in CourtListener
2. Case names match citations
3. Jurisdiction is correct
4. Case is still good law (not overturned)

Return verification results...
```

---

## Best Practices

1. **Be Specific**: Include exact requirements in prompts
2. **Use Examples**: Show Claude the format you want
3. **Request JSON**: For structured data, always ask for JSON
4. **Set Constraints**: Specify tone, length, format requirements
5. **Test Iterations**: Refine prompts based on real outputs
6. **Version Control**: Track prompt changes over time
7. **A/B Test**: Compare different prompt variations

---

## Monitoring Prompt Performance

Track these metrics:
- Fact checker approval rate
- Average confidence scores
- Common issues/suggestions
- User feedback on quality

Use this data to refine prompts over time.
