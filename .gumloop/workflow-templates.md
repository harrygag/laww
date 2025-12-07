# Gumloop Workflow Templates for LAWW

These templates will be used in GGG-14. Keep for reference.

---

## Template 1: Basic Legal Research

**Name**: Legal Research Assistant
**Trigger**: Webhook POST /webhook/legal-assistant
**Required Input**: `{ "query": "legal question" }`

### Workflow Steps:
1. **Trigger**: Webhook receives POST request
2. **Extract**: Get `query` from request body
3. **Validate**: Check query is not empty
4. **Claude Analysis**:
   - Credential: Anthropic API
   - Prompt: "Analyze this legal query and provide relevant legal concepts: {query}"
   - Max tokens: 1000
5. **CourtListener Search**:
   - Credential: CourtListener API
   - Endpoint: `/search/?q={extracted_concepts}&type=o`
   - Limit: 10 results
6. **Format Results**: Combine Claude analysis + case results
7. **Store in Firebase**:
   - Collection: `research_queries`
   - Document: Auto-generated ID
   - Fields: query, analysis, cases, timestamp
8. **Return Response**: JSON with analysis and cases

---

## Template 2: Case Retrieval

**Name**: Case Retrieval by ID
**Trigger**: Webhook POST /webhook/get-case
**Required Input**: `{ "case_id": "string" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `case_id` from body
3. **Firebase Query**:
   - Collection: `cases`
   - Document ID: `{case_id}`
4. **Error Handling**: If not found, return 404
5. **Return**: Case document

---

## Template 3: Document Analysis

**Name**: Legal Document Analyzer
**Trigger**: Webhook POST /webhook/analyze-document
**Required Input**: `{ "document_text": "string", "analysis_type": "string" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `document_text` and `analysis_type`
3. **Validate**: Check document is not empty
4. **Claude Analysis**:
   - Credential: Anthropic API
   - Prompt: "As a legal expert, analyze this document for {analysis_type}: {document_text}"
   - Max tokens: 4000
5. **Extract Key Points**: Parse Claude response
6. **Store Results**:
   - Firebase collection: `document_analyses`
   - Fields: document_snippet, analysis_type, results, timestamp
7. **Return**: Analysis results

---

## Template 4: Similar Case Finder

**Name**: Find Similar Cases
**Trigger**: Webhook POST /webhook/similar-cases
**Required Input**: `{ "case_description": "string", "limit": number }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `case_description` and `limit`
3. **Claude Keyword Extraction**:
   - Prompt: "Extract legal keywords and concepts from: {case_description}"
4. **CourtListener Search**:
   - Use extracted keywords
   - Limit: {limit} or default 5
5. **Claude Relevance Ranking**:
   - Prompt: "Rank these cases by relevance to: {case_description}"
   - Input: CourtListener results
6. **Store Results**: Firebase `similar_cases` collection
7. **Return**: Ranked list of similar cases

---

## Template 5: Legal Concept Explanation

**Name**: Legal Concept Explainer
**Trigger**: Webhook POST /webhook/explain-concept
**Required Input**: `{ "concept": "string", "complexity": "simple|intermediate|advanced" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `concept` and `complexity`
3. **Claude Explanation**:
   - Prompt: "Explain the legal concept '{concept}' at a {complexity} level. Include definition, examples, and relevant cases."
   - Max tokens: 2000
4. **CourtListener Examples**:
   - Search for cases involving the concept
   - Limit: 3 cases
5. **Combine Results**: Explanation + case examples
6. **Store**: Firebase `explanations` collection
7. **Return**: Formatted explanation with examples

---

## Template 6: Citation Verification

**Name**: Legal Citation Verifier
**Trigger**: Webhook POST /webhook/verify-citation
**Required Input**: `{ "citation": "string" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `citation`
3. **Parse Citation**: Extract case name, court, year
4. **CourtListener Lookup**:
   - Search by citation components
5. **Verify Match**: Check if case exists
6. **Claude Validation**:
   - Prompt: "Is this a valid legal citation format: {citation}?"
7. **Store Result**: Firebase `citations` collection
8. **Return**: Validation result + case info if found

---

## Template 7: Timeline Generator

**Name**: Legal Timeline Generator
**Trigger**: Webhook POST /webhook/generate-timeline
**Required Input**: `{ "case_events": [array of events] }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `case_events` array
3. **Sort Events**: By date
4. **Claude Analysis**:
   - Prompt: "Analyze this timeline of legal events and identify key milestones: {events}"
5. **Generate Visual Data**: Format for timeline visualization
6. **Store**: Firebase `timelines` collection
7. **Return**: Formatted timeline with analysis

---

## Template 8: Argument Strength Analyzer

**Name**: Legal Argument Analyzer
**Trigger**: Webhook POST /webhook/analyze-argument
**Required Input**: `{ "argument": "string", "counter_argument": "string" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get both arguments
3. **Claude Analysis**:
   - Prompt: "Analyze the strength of this legal argument and counter-argument. Identify strengths, weaknesses, and supporting precedents."
4. **CourtListener Precedent Search**:
   - Search for relevant supporting cases
5. **Strength Score**: Claude assigns scores (0-10)
6. **Store**: Firebase `argument_analyses` collection
7. **Return**: Analysis with strength scores and precedents

---

## Template 9: Brief Summarizer

**Name**: Legal Brief Summarizer
**Trigger**: Webhook POST /webhook/summarize-brief
**Required Input**: `{ "brief_text": "string", "summary_length": "short|medium|long" }`

### Workflow Steps:
1. **Trigger**: Webhook receives request
2. **Extract**: Get `brief_text` and `summary_length`
3. **Determine Token Limit**:
   - short: 500 tokens
   - medium: 1000 tokens
   - long: 2000 tokens
4. **Claude Summarization**:
   - Prompt: "Summarize this legal brief, focusing on key arguments, facts, and conclusions: {brief_text}"
   - Max tokens: Based on length
5. **Extract Key Sections**:
   - Facts
   - Arguments
   - Conclusions
6. **Store**: Firebase `brief_summaries` collection
7. **Return**: Structured summary

---

## Error Handling Pattern (Apply to All)

Add these steps to every workflow:

1. **Try-Catch**: Wrap API calls
2. **Log Errors**: Store in Firebase `error_logs` collection
3. **User-Friendly Response**: Don't expose internal errors
4. **Retry Logic**: For transient failures
5. **Fallback**: Return partial results if possible

### Example Error Response:
```json
{
  "success": false,
  "error": {
    "code": "API_ERROR",
    "message": "Unable to complete analysis at this time",
    "suggestion": "Please try again in a moment"
  }
}
```

---

## Common Variables to Use

Define these in Gumloop for reuse:

- `FIREBASE_PROJECT_ID`: laww-aecab
- `FIRESTORE_BASE_URL`: https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents
- `CLAUDE_MODEL`: claude-3-5-sonnet-20241022
- `DEFAULT_MAX_TOKENS`: 2000
- `COURTLISTENER_BASE_URL`: https://www.courtlistener.com/api/rest/v3

---

## Testing Each Template

For each workflow:
1. Create test request
2. Verify all steps execute
3. Check Firebase storage
4. Validate response format
5. Test error cases
6. Measure performance

---

**Use these templates when implementing GGG-14.**
