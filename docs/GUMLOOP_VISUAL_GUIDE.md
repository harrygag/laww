# Gumloop Workflows - Complete Visual Implementation Guide

## 📋 Table of Contents

1. [Overview & Architecture](#overview--architecture)
2. [Getting Started with Gumloop](#getting-started-with-gumloop)
3. [Workflow Creation Step-by-Step](#workflow-creation-step-by-step)
4. [All 9 Workflows Detailed](#all-9-workflows-detailed)
5. [Integration with Firebase](#integration-with-firebase)
6. [Testing & Deployment](#testing--deployment)

---

## 🏗️ Overview & Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Law Firm AI Assistant                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐      ┌────────────────┐     ┌────────────────┐
│   Frontend    │      │    Firebase    │     │    Gumloop     │
│  React + Vite │◄────►│   Functions    │◄───►│   Workflows    │
│               │      │   (Python)     │     │   (18 Total)   │
└───────────────┘      └────────────────┘     └────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       │
┌───────────────┐      ┌────────────────┐              │
│   Firebase    │      │   Firestore    │              │
│     Auth      │      │   "laww" DB    │              │
└───────────────┘      └────────────────┘              │
                                │                       │
                                ▼                       │
                       ┌────────────────┐               │
                       │  CourtListener │◄──────────────┘
                       │      API       │
                       └────────────────┘
```

### Workflow Execution Flow

```
User Action (Frontend)
        │
        ▼
┌───────────────────────────────────────────┐
│  1. User triggers workflow                │
│     (e.g., "Draft Discovery Request")     │
└───────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│  2. Firebase Function receives request    │
│     - Validates user authentication       │
│     - Prepares workflow inputs            │
└───────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│  3. Primary Agent (Gumloop)               │
│     - Executes main workflow              │
│     - Generates draft output              │
└───────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│  4. Fact Checker Agent (Gumloop)          │
│     - Verifies citations                  │
│     - Checks legal accuracy               │
│     - Validates compliance                │
└───────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│  5. Store results in Firestore            │
│     - Save workflow output                │
│     - Record validation results           │
└───────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│  6. Display to user (Frontend)            │
│     - Show generated document             │
│     - Display fact-check report           │
└───────────────────────────────────────────┘
```

### Dual-Agent Pattern

Each workflow uses TWO agents:

```
┌─────────────────────────────────────────────────────────────┐
│                    DUAL-AGENT PATTERN                       │
└─────────────────────────────────────────────────────────────┘

Primary Agent                          Fact Checker Agent
     │                                         │
     ▼                                         ▼
┌─────────────────┐                  ┌─────────────────┐
│  Main Task      │                  │  Verification   │
│  - Draft doc    │──── Output ─────►│  - Check cites  │
│  - Generate     │                  │  - Validate     │
│  - Analyze      │                  │  - Verify       │
└─────────────────┘                  └─────────────────┘
     │                                         │
     └──────────────┬──────────────────────────┘
                    ▼
              Final Output
         (Verified & Validated)
```

---

## 🚀 Getting Started with Gumloop

### Step 1: Create Gumloop Account

1. **Navigate to Gumloop**
   ```
   https://www.gumloop.com
   ```

2. **Sign Up**
   - Click "Sign Up" button (top-right)
   - Enter your email
   - Create password
   - Verify email

3. **Create Workspace**
   ```
   Workspace Name: laww-legal
   Description: Legal workflow automation for law firm
   ```

### Step 2: Access Your Dashboard

After login, you'll see:

```
┌─────────────────────────────────────────────────────────┐
│  Gumloop Dashboard                                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  New Flow   │  │  Templates  │  │  Settings   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                         │
│  Your Flows:                                           │
│  └─ (empty - you'll create 18 workflows here)          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Get API Credentials

1. **Navigate to Settings**
   ```
   Click: Settings → API
   ```

2. **Generate API Key**
   ```
   ┌──────────────────────────────────────┐
   │  API Settings                        │
   ├──────────────────────────────────────┤
   │                                      │
   │  API Key:  [Generate New Key]       │
   │  User ID:  abc123def456              │
   │  Project ID: fdb6f9e9e1d541...       │
   │                                      │
   └──────────────────────────────────────┘
   ```

3. **Copy & Save**
   - API Key → Save securely
   - User ID → Save securely
   - Project ID: `fdb6f9e9e1d541deb80dc7192fc4e0dc` (already configured)

---

## 🔨 Workflow Creation Step-by-Step

### Understanding Gumloop Flow Builder

```
┌────────────────────────────────────────────────────────────────┐
│  Flow Builder Interface                                        │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  [Node Palette]          [Canvas]              [Properties]   │
│  ┌────────────┐          ┌──────────────┐      ┌──────────┐   │
│  │ Triggers   │          │              │      │ Selected │   │
│  │ - Webhook  │          │  Drag nodes  │      │   Node   │   │
│  │ - Schedule │          │     here     │      │  Config  │   │
│  │            │          │              │      │          │   │
│  │ Actions    │          │              │      │          │   │
│  │ - LLM      │          │              │      │          │   │
│  │ - Code     │          │              │      │          │   │
│  │ - API Call │          │              │      │          │   │
│  │            │          │              │      │          │   │
│  │ Logic      │          │              │      │          │   │
│  │ - Branch   │          │              │      │          │   │
│  │ - Loop     │          │              │      │          │   │
│  │            │          │              │      │          │   │
│  │ Output     │          │              │      │          │   │
│  │ - Return   │          │              │      │          │   │
│  └────────────┘          └──────────────┘      └──────────┘   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### Basic Workflow Structure

Every workflow follows this pattern:

```
    ┌──────────────┐
    │   TRIGGER    │  ← Webhook (receives input)
    │   Webhook    │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │  PROCESSING  │  ← LLM, Code, API calls
    │  (Multiple   │
    │   Nodes)     │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │    OUTPUT    │  ← Return response
    │    Return    │
    └──────────────┘
```

### Creating Your First Workflow: Letter Drafting

#### Step 1: Create New Flow

1. Click **"New Flow"** button
2. Enter name: `Letter Drafting - Primary`
3. Description: `Generate professional legal correspondence`
4. Click **"Create"**

#### Step 2: Add Webhook Trigger

```
┌─────────────────────────────────────────────────────────┐
│  Webhook Trigger Configuration                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Trigger Type:  Webhook                                 │
│  Wait for Response:  ☑ Yes                              │
│                                                         │
│  Input Schema:                                          │
│  {                                                      │
│    "caseId": {                                          │
│      "type": "string",                                  │
│      "required": true,                                  │
│      "description": "Case identifier"                   │
│    },                                                   │
│    "recipient": {                                       │
│      "type": "string",                                  │
│      "required": true                                   │
│    },                                                   │
│    "purpose": {                                         │
│      "type": "string",                                  │
│      "required": true                                   │
│    },                                                   │
│    "keyPoints": {                                       │
│      "type": "array",                                   │
│      "required": true                                   │
│    },                                                   │
│    "tone": {                                            │
│      "type": "string",                                  │
│      "required": true,                                  │
│      "enum": ["Professional", "Formal", "Persuasive"]   │
│    }                                                    │
│  }                                                      │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Visual Node Connection:**

```
┌─────────────────┐
│  Webhook        │
│  Trigger        │
│                 │
│  Inputs:        │
│  - caseId       │
│  - recipient    │
│  - purpose      │
│  - keyPoints    │
│  - tone         │
└────────┬────────┘
         │
         │ (Connect to next node)
         ▼
```

#### Step 3: Add LLM Node - Draft Letter

Drag **LLM Node** onto canvas and connect:

```
┌─────────────────────────────────────────────────────────┐
│  LLM Node Configuration                                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Node Name:  Draft Letter                               │
│  Model:  GPT-4 (or Claude Sonnet)                       │
│                                                         │
│  System Prompt:                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ You are an experienced legal letter drafter.   │   │
│  │ Create professional legal correspondence that  │   │
│  │ is:                                            │   │
│  │ - Properly formatted with legal letterhead    │   │
│  │   structure                                    │   │
│  │ - Appropriately toned for the context         │   │
│  │ - Precise and unambiguous                     │   │
│  │ - Compliant with professional conduct rules   │   │
│  │                                                │   │
│  │ Use the provided case details and key points  │   │
│  │ to draft a complete letter.                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  User Prompt (with variables):                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Draft a legal letter for:                      │   │
│  │ Case ID: {{caseId}}                            │   │
│  │ Recipient: {{recipient}}                       │   │
│  │ Purpose: {{purpose}}                           │   │
│  │ Key Points: {{keyPoints}}                      │   │
│  │ Tone: {{tone}}                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Output Variable:  letter_draft                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Visual:**

```
         │
         ▼
┌─────────────────┐
│  LLM Node       │
│  "Draft Letter" │
│                 │
│  Input:         │
│  - {{caseId}}   │
│  - {{recipient}}│
│  - {{purpose}}  │
│                 │
│  Output:        │
│  - letter_draft │
└────────┬────────┘
         │
         ▼
```

#### Step 4: Add Code Node - Format Letter

Drag **Code Node** onto canvas:

```
┌─────────────────────────────────────────────────────────┐
│  Code Node Configuration                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Node Name:  Format Letter                              │
│  Language:  Python                                      │
│                                                         │
│  Input Variables:                                       │
│  - letter_draft (from previous node)                    │
│                                                         │
│  Code:                                                  │
│  ┌─────────────────────────────────────────────────┐   │
│  │ from datetime import datetime                  │   │
│  │                                                │   │
│  │ def run(letter_draft):                         │   │
│  │     law_firm_name = "Your Law Firm Name"       │   │
│  │                                                │   │
│  │     # Add header                               │   │
│  │     header = f"{law_firm_name}\n"              │   │
│  │     header += f"{datetime.now()                │   │
│  │                .strftime('%B %d, %Y')}\n\n"    │   │
│  │                                                │   │
│  │     # Add footer                               │   │
│  │     footer = "\n\nSincerely,\n\n"              │   │
│  │     footer += "[Attorney Name]\n[Title]"       │   │
│  │                                                │   │
│  │     # Combine                                  │   │
│  │     formatted = header + letter_draft + footer │   │
│  │                                                │   │
│  │     return {                                   │   │
│  │         "formatted_letter": formatted          │   │
│  │     }                                          │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Output Variable:  formatted_letter                     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Visual:**

```
         │
         ▼
┌─────────────────┐
│  Code Node      │
│  "Format Letter"│
│                 │
│  Input:         │
│  - letter_draft │
│                 │
│  Output:        │
│  - formatted_   │
│    letter       │
└────────┬────────┘
         │
         ▼
```

#### Step 5: Add Return Node

```
┌─────────────────────────────────────────────────────────┐
│  Return Node Configuration                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Return the following outputs:                          │
│                                                         │
│  ☑ formatted_letter                                     │
│  ☑ citation_verification_status                         │
│                                                         │
│  Response Format:  JSON                                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Final Flow Diagram:**

```
┌─────────────────┐
│  Webhook        │
│  Trigger        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  LLM Node       │
│  Draft Letter   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Code Node      │
│  Format Letter  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Return         │
│  Response       │
└─────────────────┘
```

#### Step 6: Save & Get Flow ID

1. Click **"Save"** button (top-right)
2. Look at URL bar:
   ```
   https://www.gumloop.com/pipeline?flow_id=abc123def456
                                             ^^^^^^^^^^^^
                                             This is your Flow ID
   ```
3. **Copy Flow ID** → Save it to: [workflow_mapping.py](../functions/workflow_mapping.py)

---

## 📝 All 9 Workflows Detailed

### Workflow 1: Letter Drafting ✉️

**Primary Agent Flow:**

```
Webhook Trigger (Inputs: caseId, recipient, purpose, keyPoints, tone)
    ↓
LLM Node: Draft Letter
    ↓
Code Node: Format Letter (add header/footer)
    ↓
API Node: CourtListener (verify citations) [OPTIONAL]
    ↓
Return: formatted_letter, citations_verified
```

**Fact Checker Flow:**

```
Webhook Trigger (Input: letter_text)
    ↓
LLM Node: Extract Claims & Citations
    ↓
API Node: CourtListener Verification
    ↓
Code Node: Generate Fact Check Report
    ↓
Return: fact_check_report, requires_revision
```

**Detailed Node Configurations:**

<details>
<summary>📄 Primary Agent - Node by Node</summary>

**Node 1: Webhook Trigger**
```json
{
  "name": "Trigger",
  "type": "webhook",
  "config": {
    "waitForResponse": true,
    "inputs": {
      "caseId": { "type": "string", "required": true },
      "recipient": { "type": "string", "required": true },
      "purpose": { "type": "string", "required": true },
      "keyPoints": { "type": "array", "required": true },
      "tone": { "type": "string", "enum": ["Professional", "Formal", "Persuasive"] }
    }
  }
}
```

**Node 2: LLM - Draft Letter**
```
Model: GPT-4 or Claude Sonnet 3.5
Temperature: 0.7

System Prompt:
---
You are an experienced legal letter drafter. Create professional legal correspondence that is:
- Properly formatted with legal letterhead structure
- Appropriately toned for the context
- Precise and unambiguous
- Compliant with professional conduct rules

Use the provided case details and key points to draft a complete letter.
---

User Prompt:
---
Draft a legal letter for:
Case ID: {{caseId}}
Recipient: {{recipient}}
Purpose: {{purpose}}
Key Points:
{{#each keyPoints}}
- {{this}}
{{/each}}
Tone: {{tone}}
---
```

**Node 3: Code - Format Letter**
```python
from datetime import datetime

def run(letter_draft, law_firm_name="Law Firm Name"):
    # Add professional header
    header = f"{law_firm_name}\n"
    header += f"123 Legal Street\n"
    header += f"City, State ZIP\n\n"
    header += f"{datetime.now().strftime('%B %d, %Y')}\n\n"

    # Add footer with signature block
    footer = "\n\nSincerely,\n\n\n"
    footer += "[Attorney Name]\n"
    footer += "[Title]\n"
    footer += "[Bar Number]"

    # Combine all parts
    formatted_letter = header + letter_draft + footer

    return {
        "formatted_letter": formatted_letter,
        "status": "formatted"
    }
```

**Node 4: Return Response**
```json
{
  "outputs": {
    "formatted_letter": "{{formatted_letter}}",
    "status": "{{status}}"
  }
}
```

</details>

<details>
<summary>✅ Fact Checker - Node by Node</summary>

**Node 1: Webhook Trigger**
```json
{
  "inputs": {
    "letter_text": { "type": "string", "required": true }
  }
}
```

**Node 2: LLM - Extract Claims**
```
System Prompt:
---
Extract all factual claims, legal citations, dates, amounts, and legal assertions from the provided letter.

Return in this format:
{
  "factual_claims": ["claim1", "claim2"],
  "legal_citations": ["cite1", "cite2"],
  "dates": ["date1", "date2"],
  "amounts": ["$1000", "$2000"]
}
---

User Prompt:
---
Analyze this letter:
{{letter_text}}
---
```

**Node 3: Code - Generate Report**
```python
def run(claims, citations):
    report = {
        "verified_claims": [],
        "unverified_claims": [],
        "citation_errors": [],
        "confidence_score": 0.0,
        "requires_revision": False
    }

    # Logic to categorize claims
    # (In real implementation, you'd verify each claim)

    return report
```

</details>

---

### Workflow 2: Calendar Scheduling 📅

**Primary Agent Flow:**

```
Webhook Trigger
  ↓
API Call: Fetch Case Data from Firebase
  ↓
Code Node: Check for Scheduling Conflicts
  ↓
LLM Node: Generate Scheduling Options (consider court rules)
  ↓
Branch Node: Conflicts? → Yes/No
  ↓
API Call: Create Calendar Event (Google Calendar)
  ↓
Code Node: Generate Confirmation Letter
  ↓
Return: scheduled_event, confirmation_letter
```

**Inputs:**
```json
{
  "caseId": "string",
  "eventType": "Deposition|Hearing|Deadline|Meeting",
  "participants": ["email1", "email2"],
  "duration": 120,
  "preferredDates": ["2025-12-15", "2025-12-16"],
  "location": "123 Court St, Suite 400"
}
```

**Detailed Nodes:**

<details>
<summary>📋 Calendar Scheduling - Full Configuration</summary>

**Node 1: Webhook Trigger** (see inputs above)

**Node 2: API Call - Fetch Case Data**
```
Endpoint: https://us-central1-laww-aecab.cloudfunctions.net/getCaseData
Method: POST
Headers:
  Authorization: Bearer {{firebase_token}}
Body:
  {
    "caseId": "{{caseId}}"
  }
Output: case_data
```

**Node 3: Code - Check Conflicts**
```python
from datetime import datetime, timedelta

def run(preferred_dates, case_data):
    conflicts = []
    available_slots = []

    # Parse existing events
    existing_events = case_data.get('calendar_events', [])

    for date_str in preferred_dates:
        date = datetime.fromisoformat(date_str)
        has_conflict = False

        for event in existing_events:
            event_date = datetime.fromisoformat(event['date'])
            if abs((date - event_date).days) < 1:
                has_conflict = True
                conflicts.append({
                    "date": date_str,
                    "conflict_with": event['title']
                })
                break

        if not has_conflict:
            available_slots.append(date_str)

    return {
        "conflicts": conflicts,
        "available_slots": available_slots,
        "has_conflicts": len(conflicts) > 0
    }
```

**Node 4: LLM - Generate Options**
```
System Prompt:
---
You are a legal calendar specialist. Consider:
- Court rules for notice periods
- Professional courtesy (14+ days for depositions)
- Participant availability
- Travel time if in-person

Suggest 3 optimal dates with reasoning for each.
---

User Prompt:
---
Event Type: {{eventType}}
Available Dates: {{available_slots}}
Participants: {{participants}}
Location: {{location}}
---
```

**Node 5: Branch Node**
```
Condition: {{has_conflicts}} === true
If True: Return to suggest alternatives
If False: Continue to calendar creation
```

**Node 6: Return Response**
```json
{
  "scheduled_event": {
    "date": "{{selected_date}}",
    "time": "{{selected_time}}",
    "participants": "{{participants}}",
    "location": "{{location}}"
  },
  "confirmation_letter": "{{confirmation_text}}"
}
```

</details>

---

### Workflow 3: Email Composer 📧

**Primary Agent Flow:**

```
Webhook → API: Fetch Context → LLM: Draft Email → Code: Format → Branch: Urgent? → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "recipients": ["email@example.com"],
  "subject": "string",
  "purpose": "Update|Request|Response",
  "urgency": "Low|Medium|High",
  "attachments": ["file1.pdf"]
}
```

<details>
<summary>📧 Email Composer - Full Configuration</summary>

**LLM Node - Draft Email:**
```
System Prompt:
---
You are a legal email specialist. Draft professional emails that are:
- Clear and concise
- Appropriately formal
- Free of ambiguity
- Properly structured (greeting, body, closing)
- Include necessary disclaimers

IMPORTANT: Never include confidential information in subject lines.
Always include attorney-client privilege notice when applicable.
---

User Prompt:
---
Draft email for:
Case: {{caseId}}
To: {{recipients}}
Subject: {{subject}}
Purpose: {{purpose}}
Urgency: {{urgency}}

Previous email thread:
{{email_thread}}
---
```

**Code Node - Format:**
```python
def run(email_draft, urgency, attachments):
    # Add firm signature
    signature = "\n\n---\n"
    signature += "Attorney Name\n"
    signature += "Law Firm Name\n"
    signature += "Phone: (555) 123-4567\n"
    signature += "Email: attorney@lawfirm.com\n\n"

    # Add privilege notice
    privilege = "CONFIDENTIAL ATTORNEY-CLIENT COMMUNICATION\n"
    privilege += "This email may contain privileged and confidential information.\n\n"

    # Add urgency tag
    urgency_tag = ""
    if urgency == "High":
        urgency_tag = "[URGENT] "

    # List attachments
    attach_list = ""
    if attachments:
        attach_list = "\n\nAttachments:\n"
        for att in attachments:
            attach_list += f"- {att}\n"

    formatted = privilege + email_draft + attach_list + signature

    return {
        "formatted_email": formatted,
        "subject_with_tag": urgency_tag + "{{subject}}"
    }
```

</details>

---

### Workflow 4: Deposition Prep 📝

**Primary Agent Flow:**

```
Webhook → Fetch Pleadings → LLM: Analyze Background → LLM: Generate Questions → Code: Format Outline → LLM: Draft Notice → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "deponent": "John Doe",
  "deponentRole": "Plaintiff|Defendant|Witness|Expert",
  "topicAreas": ["Background", "Incident", "Damages"],
  "documents": ["exhibit1.pdf", "exhibit2.pdf"]
}
```

<details>
<summary>📋 Deposition Prep - Full Configuration</summary>

**LLM Node 1 - Analyze Background:**
```
System Prompt:
---
You are an experienced litigation attorney preparing for a deposition.
Analyze the case materials and create:
1. Chronology of events from deponent's perspective
2. Key admissions to seek
3. Document-by-document questioning strategy
4. Impeachment opportunities

Be thorough and strategic.
---

User Prompt:
---
Deponent: {{deponent}}
Role: {{deponentRole}}
Topic Areas: {{topicAreas}}

Case Materials:
{{case_pleadings}}
{{discovery_responses}}
---
```

**LLM Node 2 - Generate Questions:**
```
System Prompt:
---
Create a structured deposition question outline organized by topic.
Include:
- Foundational questions (credentials, background)
- Substantive questions on key issues
- Document authentication questions
- Follow-up questions for anticipated answers

Format as a numbered outline with sub-questions.
---

User Prompt:
---
Based on the analysis:
{{background_analysis}}

Create questions for these topics:
{{topicAreas}}

Reference these exhibits:
{{documents}}
---
```

**Code Node - Format Outline:**
```python
def run(questions, exhibits):
    outline = "DEPOSITION OUTLINE\n"
    outline += "=" * 50 + "\n\n"

    outline += "I. PRELIMINARY MATTERS\n"
    outline += "   A. Introductions and ground rules\n"
    outline += "   B. Instructions to deponent\n\n"

    outline += "II. BACKGROUND\n"
    outline += "   A. Educational background\n"
    outline += "   B. Employment history\n"
    outline += "   C. Relationship to parties\n\n"

    # Add generated questions
    outline += questions + "\n\n"

    # Add exhibit list
    outline += "EXHIBIT LIST\n"
    outline += "-" * 50 + "\n"
    for i, exhibit in enumerate(exhibits, 1):
        outline += f"Exhibit {i}: {exhibit}\n"

    return {
        "formatted_outline": outline
    }
```

</details>

---

### Workflow 5: Discovery Drafting 📄

**Flow:**
```
Webhook → Get Court Rules → Fetch Case Materials → LLM: Draft Requests → Code: Format → Branch: Check Count → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "discoveryType": "Interrogatories|RFP|RFA|RFI",
  "recipientParty": "Defendant Smith",
  "topicAreas": ["Liability", "Damages", "Causation"],
  "jurisdiction": "Federal|California|New York"
}
```

<details>
<summary>⚖️ Discovery Drafting - Full Configuration</summary>

**LLM Node - Draft Discovery:**
```
System Prompt:
---
You are a skilled discovery attorney. Draft discovery that is:
- Specific and well-defined
- Not overly broad or burdensome
- Properly formatted per local rules
- Strategic and targeted

Include:
1. Standard definitions section
2. Instructions to responding party
3. Numbered requests
4. Certificate of service

Comply with numerical limits (e.g., 25 interrogatories in federal court).
---

User Prompt:
---
Draft {{discoveryType}} for:
Case: {{caseId}}
To: {{recipientParty}}
Topics: {{topicAreas}}
Jurisdiction: {{jurisdiction}}

Court Rules:
{{jurisdiction_rules}}

Case Theory:
{{case_theory}}
---
```

**Code Node - Format Discovery:**
```python
def run(requests, discovery_type, jurisdiction):
    doc = ""

    # Caption
    doc += "SUPERIOR COURT OF [STATE]\n"
    doc += "COUNTY OF [COUNTY]\n\n"
    doc += "Case No.: [CASE NUMBER]\n\n"
    doc += f"PLAINTIFF'S {discovery_type.upper()}\n"
    doc += "TO DEFENDANT\n"
    doc += "=" * 60 + "\n\n"

    # Definitions
    doc += "DEFINITIONS\n\n"
    doc += "1. 'YOU' or 'YOUR' means [Party Name]...\n"
    doc += "2. 'DOCUMENT' means...\n"
    doc += "3. 'COMMUNICATION' means...\n\n"

    # Instructions
    doc += "INSTRUCTIONS\n\n"
    doc += "1. These requests are continuing in nature...\n"
    doc += "2. If you cannot respond to a request in full...\n\n"

    # Requests
    doc += "REQUESTS\n\n"
    doc += requests + "\n\n"

    # Signature block
    doc += "Dated: [DATE]\n\n"
    doc += "Respectfully submitted,\n\n"
    doc += "[ATTORNEY NAME]\n"
    doc += "[BAR NUMBER]\n\n"

    # Certificate of service
    doc += "CERTIFICATE OF SERVICE\n\n"
    doc += "I hereby certify that on [DATE], I served...\n"

    return {
        "formatted_discovery": doc,
        "request_count": len(requests.split('\n'))
    }
```

</details>

---

### Workflow 6: Claim Analysis 🔍

**Flow:**
```
Webhook → Fetch Legal Standards → LLM: Elements Analysis → API: CourtListener → LLM: Identify Defenses → Code: Generate Report → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "claimType": "Negligence|Breach of Contract|Fraud",
  "facts": "Detailed factual allegations...",
  "jurisdiction": "California",
  "documents": ["complaint.pdf", "evidence1.pdf"]
}
```

<details>
<summary>🔬 Claim Analysis - Full Configuration</summary>

**LLM Node - Elements Analysis:**
```
System Prompt:
---
You are a legal analyst specializing in claim evaluation.

For each element of the claim:
1. State the legal standard (with citation)
2. Identify supporting facts
3. Identify gaps in evidence
4. Assess strength: Strong/Moderate/Weak
5. Cite applicable case law

Be objective and thorough.
---

User Prompt:
---
Analyze this {{claimType}} claim:

Jurisdiction: {{jurisdiction}}

Facts:
{{facts}}

Available Evidence:
{{documents}}

Provide element-by-element analysis with case citations.
---
```

**LLM Node - Identify Defenses:**
```
System Prompt:
---
Based on the claim analysis, identify all potential defenses available to the defendant.

For each defense:
1. Name the defense
2. Legal standard
3. Factual basis
4. Likelihood of success
5. Cite supporting case law
---
```

**Code Node - Generate Report:**
```python
def run(elements_analysis, defenses, case_law):
    report = {
        "claim_viability": "",
        "overall_strength": "",
        "strong_elements": [],
        "weak_elements": [],
        "evidence_gaps": [],
        "potential_defenses": [],
        "recommended_discovery": [],
        "case_citations": [],
        "confidence_score": 0.0
    }

    # Parse elements analysis
    # Categorize elements by strength
    # Identify gaps
    # Calculate confidence score

    return report
```

</details>

---

### Workflow 7: Medical Records Analysis 🏥

**Flow:**
```
Webhook → OCR Medical Records → LLM: Extract Timeline → Code: Calculate Damages → LLM: Causation Analysis → LLM: Generate Chronology → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "recordFiles": ["medical1.pdf", "medical2.pdf"],
  "injuryType": "Back injury",
  "dateOfIncident": "2025-01-15",
  "claimedDamages": {
    "medical": 50000,
    "pain_suffering": 100000
  }
}
```

<details>
<summary>🏥 Medical Records - Full Configuration</summary>

**File Processing Node - OCR:**
```
Input: recordFiles (PDF array)
Action: Extract text from each PDF
OCR Engine: Tesseract or Cloud Vision API
Output: extracted_text (array)
```

**LLM Node - Extract Timeline:**
```
System Prompt:
---
You are a medical-legal analyst. Extract from these medical records:

1. Chronological treatment timeline
2. All diagnoses
3. All procedures performed
4. Medications prescribed
5. Provider notes about causation
6. Pre-existing conditions mentioned
7. Treatment costs
8. Gaps in treatment

Format as structured JSON.
---

User Prompt:
---
Injury Type: {{injuryType}}
Date of Incident: {{dateOfIncident}}

Medical Records:
{{extracted_text}}
---
```

**Code Node - Calculate Damages:**
```python
from datetime import datetime

def run(medical_records):
    total_bills = 0.0
    by_provider = {}
    by_treatment_type = {}
    unusual_charges = []

    # Parse billing records
    for record in medical_records:
        if 'bill' in record or 'charge' in record:
            # Extract charge amounts
            # Categorize by provider
            # Categorize by treatment type
            pass

    damages_summary = {
        "total_medical_bills": total_bills,
        "breakdown_by_provider": by_provider,
        "breakdown_by_type": by_treatment_type,
        "unusual_charges": unusual_charges,
        "average_charge_per_visit": total_bills / len(medical_records)
    }

    return damages_summary
```

**LLM Node - Causation Analysis:**
```
System Prompt:
---
Analyze medical causation:

1. Are injuries consistent with the type of incident?
2. Was there immediate medical treatment after incident?
3. Is the treatment timeline continuous?
4. Are there pre-existing conditions that could explain injuries?
5. Do provider notes support causation?
6. Are there any gaps in treatment that weaken causation?

Provide objective medical-legal analysis.
---
```

</details>

---

### Workflow 8: Mediation Position Statement 🤝

**Flow:**
```
Webhook → Fetch Case Materials → LLM: Analyze Strengths/Weaknesses → LLM: Draft Statement → Code: Structure → LLM: Calculate Settlement → Return
```

**Inputs:**
```json
{
  "caseId": "string",
  "clientPosition": "Plaintiff|Defendant",
  "mediationDate": "2025-12-01",
  "settlementRange": {
    "min": 50000,
    "max": 150000
  },
  "keyFacts": ["fact1", "fact2"],
  "keyEvidence": ["exhibit1", "exhibit2"]
}
```

<details>
<summary>🤝 Mediation Statement - Full Configuration</summary>

**LLM Node - Analyze Strengths/Weaknesses:**
```
System Prompt:
---
You are a seasoned mediator and trial attorney.
Objectively assess:

1. Strengths of client's position
2. Weaknesses that must be addressed
3. Opponent's likely arguments
4. Settlement value drivers
5. Trial risks for both sides

Be brutally honest - this is confidential work product.
---
```

**LLM Node - Draft Statement:**
```
System Prompt:
---
Draft a persuasive mediation position statement that:

1. Presents facts favorably but credibly
2. Addresses weaknesses head-on (don't hide them)
3. Demonstrates trial readiness
4. Shows reasonableness
5. Builds rapport with mediator
6. Includes case valuation analysis

Structure:
I. Introduction
II. Factual Background
III. Legal Issues
IV. Liability Analysis
V. Damages
VI. Settlement Position
VII. Conclusion

Tone: Professional, confident, but reasonable
---

User Prompt:
---
Client Position: {{clientPosition}}
Key Facts: {{keyFacts}}
Key Evidence: {{keyEvidence}}
Settlement Range: {{settlementRange}}

Case Materials:
{{pleadings}}
{{discovery}}
{{depositions}}
---
```

**LLM Node - Settlement Valuation:**
```
System Prompt:
---
Calculate settlement value considering:

1. Comparable verdicts in jurisdiction
2. Liability percentage (0-100%)
3. Damages range (low/mid/high)
4. Litigation costs to trial
5. Trial risks and uncertainties
6. Time value of money

Provide:
- Expected value at trial
- Settlement recommendation (with range)
- Reasoning for each number
---
```

</details>

---

### Workflow 9: Case Intake Processing 📋

**Flow:**
```
Webhook → Code: Extract Info → LLM: Identify Issues → Code: SOL Check → LLM: Conflict Check → LLM: Assess Viability → Code: Generate Summary → Branch: Accept/Decline/More Info → Return
```

**Inputs:**
```json
{
  "intakeFormData": {
    "clientName": "John Doe",
    "phone": "555-1234",
    "email": "john@email.com",
    "incidentDate": "2025-01-15",
    "incidentDescription": "...",
    "injuries": ["back pain", "lost wages"],
    "priorCounsel": "No"
  },
  "potentialClaims": ["Negligence", "Product Liability"],
  "jurisdiction": "California",
  "statOfLimitationsDate": "2027-01-15"
}
```

<details>
<summary>📋 Case Intake - Full Configuration</summary>

**Code Node - Extract Information:**
```python
from datetime import datetime, timedelta

def run(intake_form):
    extracted = {
        "client_info": {
            "name": intake_form.get("clientName"),
            "phone": intake_form.get("phone"),
            "email": intake_form.get("email")
        },
        "incident_details": {
            "date": intake_form.get("incidentDate"),
            "description": intake_form.get("incidentDescription"),
            "location": intake_form.get("location")
        },
        "injuries": intake_form.get("injuries", []),
        "insurance_info": intake_form.get("insurance", {}),
        "prior_counsel": intake_form.get("priorCounsel"),
        "urgency_factors": []
    }

    # Check urgency
    incident_date = datetime.fromisoformat(intake_form.get("incidentDate"))
    days_since = (datetime.now() - incident_date).days

    if days_since > 700:  # Within 90 days of 2-year SOL
        extracted["urgency_factors"].append("Approaching SOL")

    return extracted
```

**Code Node - SOL Check:**
```python
from datetime import datetime, timedelta

def run(incident_date, claim_types, jurisdiction):
    sol_deadlines = {
        "California": {
            "Negligence": 730,  # 2 years
            "Contract": 1460,   # 4 years
            "Fraud": 1095       # 3 years
        }
    }

    warnings = []
    incident = datetime.fromisoformat(incident_date)

    for claim in claim_types:
        days_limit = sol_deadlines.get(jurisdiction, {}).get(claim, 730)
        deadline = incident + timedelta(days=days_limit)
        days_remaining = (deadline - datetime.now()).days

        if days_remaining < 90:
            warnings.append({
                "claim": claim,
                "deadline": deadline.isoformat(),
                "days_remaining": days_remaining,
                "urgency": "HIGH"
            })
        elif days_remaining < 180:
            warnings.append({
                "claim": claim,
                "deadline": deadline.isoformat(),
                "days_remaining": days_remaining,
                "urgency": "MEDIUM"
            })

    return {
        "sol_warnings": warnings,
        "has_urgent_deadlines": any(w["urgency"] == "HIGH" for w in warnings)
    }
```

**LLM Node - Assess Viability:**
```
System Prompt:
---
You are an intake attorney evaluating a potential case.

Assess:
1. Liability prospects (Strong/Moderate/Weak)
2. Damages potential (High/Medium/Low)
3. Estimated case value ($X - $Y)
4. Litigation costs vs. likely recovery
5. Client credibility indicators
6. Red flags

Provide recommendation: ACCEPT / DECLINE / MORE INFO NEEDED
---

User Prompt:
---
Potential Claims: {{potentialClaims}}
Incident: {{incidentDescription}}
Injuries: {{injuries}}
Jurisdiction: {{jurisdiction}}

SOL Status: {{sol_warnings}}
Conflict Check: {{conflict_status}}
---
```

**Branch Node:**
```
If recommendation === "ACCEPT":
  → Generate engagement letter
If recommendation === "DECLINE":
  → Generate declination letter
If recommendation === "MORE INFO NEEDED":
  → Generate follow-up questionnaire
```

</details>

---

## 🔗 Integration with Firebase

### Step 1: Update workflow_mapping.py

After creating all workflows, update this file:

```python
# functions/workflow_mapping.py

WORKFLOW_MAPPING = {
    'letter_drafting': {
        'primary_flow_id': 'abc123def456',           # ← Your Flow ID
        'fact_checker_flow_id': 'xyz789ghi012',      # ← Your Flow ID
        'name': 'Letter Drafting',
        'description': 'Generate professional legal correspondence'
    },

    'calendar_scheduling': {
        'primary_flow_id': 'cal123pri456',
        'fact_checker_flow_id': 'cal789fac012',
        'name': 'Calendar Scheduling',
        'description': 'Schedule depositions, hearings, and deadlines'
    },

    'email_composer': {
        'primary_flow_id': 'eml123pri456',
        'fact_checker_flow_id': 'eml789fac012',
        'name': 'Email Composer',
        'description': 'Draft professional legal emails'
    },

    'deposition_prep': {
        'primary_flow_id': 'dep123pri456',
        'fact_checker_flow_id': 'dep789fac012',
        'name': 'Deposition Prep',
        'description': 'Generate deposition preparation materials'
    },

    'discovery_drafting': {
        'primary_flow_id': 'dis123pri456',
        'fact_checker_flow_id': 'dis789fac012',
        'name': 'Discovery Drafting',
        'description': 'Draft interrogatories, RFPs, and admissions'
    },

    'claim_analysis': {
        'primary_flow_id': 'clm123pri456',
        'fact_checker_flow_id': 'clm789fac012',
        'name': 'Claim Analysis',
        'description': 'Analyze legal claims and defenses'
    },

    'medical_records_analysis': {
        'primary_flow_id': 'med123pri456',
        'fact_checker_flow_id': 'med789fac012',
        'name': 'Medical Records Analysis',
        'description': 'Analyze and summarize medical records'
    },

    'mediation_position_statement': {
        'primary_flow_id': 'mdp123pri456',
        'fact_checker_flow_id': 'mdp789fac012',
        'name': 'Mediation Position Statement',
        'description': 'Draft persuasive mediation statements'
    },

    'case_intake_processing': {
        'primary_flow_id': 'int123pri456',
        'fact_checker_flow_id': 'int789fac012',
        'name': 'Case Intake Processing',
        'description': 'Process new client intake and assess viability'
    }
}
```

### Step 2: Configure Gumloop Credentials

```bash
firebase functions:config:set \
  gumloop.api_key="gum_live_abc123def456..." \
  gumloop.user_id="user_abc123..." \
  gumloop.project_id="fdb6f9e9e1d541deb80dc7192fc4e0dc"
```

### Step 3: Deploy Functions

```bash
cd c:\Users\mickk\laww-1
firebase deploy --only functions
```

---

## ✅ Testing & Deployment

### Testing Each Workflow

1. **In Gumloop:**
   - Click on workflow
   - Click "Test" button
   - Provide sample inputs
   - Verify outputs

2. **Test Input Examples:**

**Letter Drafting:**
```json
{
  "caseId": "CASE-001",
  "recipient": "Opposing Counsel",
  "purpose": "Discovery Response",
  "keyPoints": [
    "Responding to interrogatories",
    "Requesting extension",
    "Professional courtesy"
  ],
  "tone": "Professional"
}
```

**Discovery Drafting:**
```json
{
  "caseId": "CASE-001",
  "discoveryType": "Interrogatories",
  "recipientParty": "Defendant ABC Corp",
  "topicAreas": ["Liability", "Damages"],
  "jurisdiction": "Federal"
}
```

### End-to-End Testing

1. **Open Your App:**
   ```
   https://laww-aecab.web.app
   ```

2. **Create Test Case:**
   - Log in
   - Click "New Case"
   - Fill in details
   - Save

3. **Run Workflow:**
   - Open case
   - Click "Run Workflow"
   - Select "Letter Drafting"
   - Fill inputs
   - Submit

4. **Verify Results:**
   - Check Firestore for saved results
   - View generated output
   - Check fact-checker report

### Monitoring

**View Logs:**
```bash
# Gumloop workflow runs
https://www.gumloop.com/pipeline?run_id=...

# Firebase Functions logs
firebase functions:log

# Firestore data
https://console.firebase.google.com/project/laww-aecab/firestore
```

---

## 📊 Quick Reference Tables

### Workflow Summary Table

| # | Workflow | Primary Flow ID | Fact Checker Flow ID | Input Count | Output Count |
|---|----------|----------------|---------------------|-------------|--------------|
| 1 | Letter Drafting | `[YOUR_ID]` | `[YOUR_ID]` | 5 | 2 |
| 2 | Calendar Scheduling | `[YOUR_ID]` | `[YOUR_ID]` | 6 | 3 |
| 3 | Email Composer | `[YOUR_ID]` | `[YOUR_ID]` | 6 | 2 |
| 4 | Deposition Prep | `[YOUR_ID]` | `[YOUR_ID]` | 4 | 3 |
| 5 | Discovery Drafting | `[YOUR_ID]` | `[YOUR_ID]` | 5 | 2 |
| 6 | Claim Analysis | `[YOUR_ID]` | `[YOUR_ID]` | 4 | 3 |
| 7 | Medical Records | `[YOUR_ID]` | `[YOUR_ID]` | 4 | 3 |
| 8 | Mediation Statement | `[YOUR_ID]` | `[YOUR_ID]` | 5 | 2 |
| 9 | Case Intake | `[YOUR_ID]` | `[YOUR_ID]` | 4 | 3 |

### Node Type Reference

| Node Type | Purpose | Example Use |
|-----------|---------|-------------|
| Webhook Trigger | Receive inputs | All workflows start here |
| LLM | AI generation | Draft letters, analyze claims |
| Code (Python) | Data processing | Format outputs, calculate values |
| API Call | External services | CourtListener, Firebase, Calendar |
| Branch | Conditional logic | If conflicts, if urgent |
| Loop | Repeat actions | Process multiple documents |
| Return | Send response | Final workflow output |

---

## 🎯 Completion Checklist

- [ ] Gumloop account created
- [ ] 18 workflows created (9 primary + 9 fact checkers)
- [ ] All Flow IDs recorded in workflow_mapping.py
- [ ] CourtListener API key obtained
- [ ] Gumloop API credentials configured in Firebase
- [ ] Firebase Functions deployed
- [ ] End-to-end test passed for each workflow
- [ ] Frontend tested with live workflows
- [ ] Monitoring set up

---

## 📞 Support & Resources

**Gumloop:**
- Dashboard: https://www.gumloop.com/pipeline
- Documentation: https://docs.gumloop.com
- API Reference: https://docs.gumloop.com/api-reference

**Firebase:**
- Console: https://console.firebase.google.com/project/laww-aecab
- Functions Logs: `firebase functions:log`

**CourtListener:**
- API Docs: https://www.courtlistener.com/api/rest-info/
- Get API Key: https://www.courtlistener.com/sign-in/

**Your Project:**
- Live App: https://laww-aecab.web.app
- Project ID: laww-aecab
- Gumloop Project: fdb6f9e9e1d541deb80dc7192fc4e0dc

---

**Last Updated:** 2025-11-30
**Version:** 1.0
**Status:** Ready for Implementation
