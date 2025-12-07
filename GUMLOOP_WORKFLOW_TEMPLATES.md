# Gumloop Workflow Templates - Law Firm AI Assistant

## Overview

This document provides detailed templates for creating 9 legal workflows in Gumloop's web interface.

**Important:** Workflows CANNOT be created via API - you must build them through the Gumloop web UI at https://app.gumloop.com

## Architecture Pattern

Each workflow follows the **Dual-Agent Pattern**:
- **Primary Agent**: Performs the main legal task
- **Fact Checker Agent**: Verifies citations, legal accuracy, and compliance

## Workflow Groups

### Group 1: Communication Workflows
1. Letter Drafting
2. Calendar Scheduling
3. Email Composer

### Group 2: Litigation Workflows
4. Deposition Prep
5. Discovery Drafting
6. Claim Analysis

### Group 3: Case Management Workflows
7. Medical Records Analysis
8. Mediation Position Statement
9. Case Intake Processing

---

## Workflow 1: Letter Drafting

### Primary Agent: Letter Drafter

**Purpose:** Generate professional legal correspondence

**Inputs:**
- `caseId` (string) - Case identifier
- `recipient` (string) - Letter recipient
- `purpose` (string) - Letter purpose/type
- `keyPoints` (array) - Main points to include
- `tone` (string) - Professional/Formal/Persuasive

**Nodes to Configure:**

1. **Webhook Trigger Node**
   - Enable "Wait for response"
   - Input schema: caseId, recipient, purpose, keyPoints, tone

2. **LLM Node - Draft Letter**
   - Model: GPT-4 or Claude Sonnet
   - System Prompt:
   ```
   You are an experienced legal letter drafter. Create professional legal correspondence that is:
   - Properly formatted with legal letterhead structure
   - Appropriately toned for the context
   - Precise and unambiguous
   - Compliant with professional conduct rules

   Use the provided case details and key points to draft a complete letter.
   ```
   - User Prompt Template:
   ```
   Draft a legal letter for:
   Case ID: {{caseId}}
   Recipient: {{recipient}}
   Purpose: {{purpose}}
   Key Points: {{keyPoints}}
   Tone: {{tone}}
   ```

3. **Code Node - Format Letter**
   - Language: Python
   - Purpose: Add letterhead, date, signature block
   ```python
   from datetime import datetime

   def format_letter(draft, law_firm_name="Law Firm Name"):
       header = f"{law_firm_name}\n"
       header += f"{datetime.now().strftime('%B %d, %Y')}\n\n"
       footer = "\n\nSincerely,\n\n[Attorney Name]\n[Title]"
       return header + draft + footer
   ```

4. **API Request Node - CourtListener Check**
   - Endpoint: https://www.courtlistener.com/api/rest/v3/search/
   - Headers: Authorization: Token YOUR_COURTLISTENER_API_KEY
   - Extract any case citations from letter
   - Verify they exist and are cited correctly

5. **Branch Node**
   - If citations valid: Continue
   - If citations invalid: Return to LLM for correction

6. **Return Response Node**
   - Output: formatted_letter, citation_verification_status

### Fact Checker Agent: Letter Fact Checker

**Purpose:** Verify legal accuracy and citations

**Nodes:**

1. **Text Input Node** - Receive drafted letter

2. **LLM Node - Extract Claims**
   - Extract factual claims, legal citations, dates, amounts

3. **API Request Node - CourtListener Verification**
   - For each citation, verify:
     - Case exists
     - Citation format is correct
     - Case stands (not overruled)
     - Quote accuracy

4. **Code Node - Generate Fact Check Report**
   ```python
   def generate_report(claims, verifications):
       report = {
           "verified_claims": [],
           "unverified_claims": [],
           "citation_errors": [],
           "confidence_score": 0.0
       }
       # Logic to categorize claims
       return report
   ```

5. **Return Response Node**
   - Output: fact_check_report, requires_revision (boolean)

---

## Workflow 2: Calendar Scheduling

### Primary Agent: Calendar Manager

**Purpose:** Schedule depositions, hearings, and deadlines

**Inputs:**
- `caseId` (string)
- `eventType` (string) - Deposition/Hearing/Deadline/Meeting
- `participants` (array)
- `duration` (number) - in minutes
- `preferredDates` (array) - ISO date strings
- `location` (string) - Address or "Virtual"

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, eventType, participants, duration, preferredDates, location

2. **API Request Node - Fetch Case Data**
   - Endpoint: Firebase Functions
   - Get case details, existing deadlines, court dates

3. **Code Node - Calculate Deadline Conflicts**
   ```python
   from datetime import datetime, timedelta

   def check_conflicts(preferred_dates, existing_events, court_rules):
       # Check for:
       # - Scheduling conflicts
       # - Minimum notice requirements
       # - Court blackout dates
       # - Holiday conflicts
       return available_slots
   ```

4. **LLM Node - Generate Scheduling Options**
   - System Prompt:
   ```
   You are a legal calendar specialist. Consider:
   - Court rules for notice periods
   - Professional courtesy (14+ days for depositions)
   - Participant availability
   - Travel time if in-person

   Suggest 3 optimal dates with reasoning.
   ```

5. **Branch Node**
   - If conflicts exist: Suggest alternatives
   - If clear: Proceed to booking

6. **API Request Node - Create Calendar Event**
   - Integration with Google Calendar or Outlook
   - Send calendar invites to all participants

7. **Code Node - Generate Confirmation**
   - Create scheduling confirmation letter
   - Include dial-in details if virtual

8. **Return Response Node**
   - Output: scheduled_event, confirmation_letter, calendar_invite_sent

### Fact Checker Agent: Schedule Validator

**Purpose:** Verify scheduling compliance with court rules

**Nodes:**

1. **Text Input Node** - Receive scheduled event details

2. **API Request Node - Court Rules Database**
   - Check jurisdiction-specific rules
   - Verify notice period compliance

3. **Code Node - Validate Requirements**
   ```python
   def validate_schedule(event, jurisdiction_rules):
       errors = []
       # Check minimum notice
       # Check blackout dates
       # Check mandatory filing deadlines
       # Check local court rules
       return validation_report
   ```

4. **LLM Node - Generate Compliance Report**
   - List any rule violations
   - Suggest corrections if needed

5. **Return Response Node**
   - Output: is_compliant (boolean), compliance_report

---

## Workflow 3: Email Composer

### Primary Agent: Email Drafter

**Purpose:** Draft professional legal emails

**Inputs:**
- `caseId` (string)
- `recipients` (array) - email addresses
- `subject` (string)
- `purpose` (string) - Update/Request/Response
- `urgency` (string) - Low/Medium/High
- `attachments` (array) - file references

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, recipients, subject, purpose, urgency, attachments

2. **API Request Node - Fetch Case Context**
   - Get case details, previous emails, relevant documents

3. **LLM Node - Draft Email**
   - System Prompt:
   ```
   You are a legal email specialist. Draft professional emails that are:
   - Clear and concise
   - Appropriately formal
   - Free of ambiguity
   - Properly structured (greeting, body, closing)
   - Include necessary disclaimers

   Consider email discovery - avoid confidential info in subject lines.
   ```
   - User Prompt Template:
   ```
   Draft email for:
   Case: {{caseId}}
   To: {{recipients}}
   Subject: {{subject}}
   Purpose: {{purpose}}
   Urgency: {{urgency}}

   Include attorney-client privilege notice if applicable.
   ```

4. **Code Node - Format Email**
   ```python
   def format_email(draft, attachments, urgency):
       # Add firm signature
       # Add privilege notice
       # Add urgency indicator if needed
       # List attachments
       return formatted_email
   ```

5. **Branch Node**
   - If High Urgency: Add "URGENT" tag
   - Else: Standard formatting

6. **Return Response Node**
   - Output: email_draft, suggested_send_time

### Fact Checker Agent: Email Validator

**Purpose:** Check for privileged info and compliance

**Nodes:**

1. **Text Input Node** - Receive email draft

2. **LLM Node - Scan for Issues**
   - Check for:
     - Client confidential information
     - Work product in subject line
     - Inadvertent admissions
     - Missing privilege notices

3. **Code Node - Compliance Check**
   ```python
   def check_email_compliance(email):
       issues = []
       # Check privilege notice if to opposing counsel
       # Check for oversharing
       # Verify recipient addresses correct
       # Check attachment count matches references
       return compliance_report
   ```

4. **Return Response Node**
   - Output: is_safe_to_send (boolean), flagged_issues

---

## Workflow 4: Deposition Prep

### Primary Agent: Deposition Preparer

**Purpose:** Generate deposition preparation materials

**Inputs:**
- `caseId` (string)
- `deponent` (string) - Name of person being deposed
- `deponentRole` (string) - Plaintiff/Defendant/Witness/Expert
- `topicAreas` (array) - Areas to cover
- `documents` (array) - File references to exhibits

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, deponent, deponentRole, topicAreas, documents

2. **API Request Node - Fetch Case Materials**
   - Get pleadings, discovery responses, relevant documents
   - Get prior deposition transcripts if available

3. **LLM Node - Analyze Background**
   - System Prompt:
   ```
   You are an experienced litigation attorney preparing for a deposition.
   Analyze the case materials and create:
   - Chronology of events from deponent's perspective
   - Key admissions to seek
   - Document-by-document questioning strategy
   - Impeachment opportunities
   ```

4. **LLM Node - Generate Question Outline**
   - Create structured question outline by topic
   - Include foundational questions
   - Include follow-up questions
   - Flag areas for potential exhibits

5. **Code Node - Format Depo Outline**
   ```python
   def format_depo_outline(questions, exhibits):
       outline = {
           "I. Background": [],
           "II. [Topic Areas]": [],
           "III. Document Review": [],
           "IV. Closing Questions": []
       }
       # Organize questions by topic
       # Cross-reference exhibits
       return formatted_outline
   ```

6. **LLM Node - Draft Deposition Notice**
   - Generate formal deposition notice
   - Include required disclosures

7. **Return Response Node**
   - Output: question_outline, deposition_notice, exhibit_list

### Fact Checker Agent: Deposition Validator

**Purpose:** Verify legal sufficiency and compliance

**Nodes:**

1. **Text Input Node** - Receive deposition materials

2. **API Request Node - Check Court Rules**
   - Verify notice period compliance
   - Check page/time limits
   - Verify proper service requirements

3. **LLM Node - Review Questions**
   - Check for:
     - Overly broad questions
     - Argumentative questions
     - Questions seeking privileged information
     - Missing foundational questions

4. **Code Node - Generate Review Report**
   ```python
   def review_depo_prep(outline, jurisdiction):
       issues = []
       # Check compliance with deposition rules
       # Verify exhibit foundation properly laid
       # Check for ethical issues
       return review_report
   ```

5. **Return Response Node**
   - Output: approval_status, recommended_changes

---

## Workflow 5: Discovery Drafting

### Primary Agent: Discovery Drafter

**Purpose:** Draft interrogatories, requests for production, and admissions

**Inputs:**
- `caseId` (string)
- `discoveryType` (string) - Interrogatories/RFP/RFA/RFI
- `recipientParty` (string) - Party name
- `topicAreas` (array)
- `jurisdiction` (string)

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, discoveryType, recipientParty, topicAreas, jurisdiction

2. **API Request Node - Get Court Rules**
   - Fetch local rules for discovery limits
   - Get standard interrogatory limits (e.g., 25 in federal court)

3. **API Request Node - Fetch Case Materials**
   - Get complaint/answer
   - Get prior discovery
   - Get case theory

4. **LLM Node - Draft Discovery Requests**
   - System Prompt:
   ```
   You are a skilled discovery attorney. Draft discovery that is:
   - Specific and well-defined
   - Not overly broad or burdensome
   - Properly formatted per local rules
   - Strategic and targeted

   Use proper definitions and instructions sections.
   ```
   - User Prompt Template:
   ```
   Draft {{discoveryType}} for:
   Case: {{caseId}}
   To: {{recipientParty}}
   Topics: {{topicAreas}}
   Jurisdiction: {{jurisdiction}}

   Include standard definitions and instructions.
   Comply with numerical limits.
   ```

5. **Code Node - Format Discovery**
   ```python
   def format_discovery(requests, discovery_type, jurisdiction):
       # Add caption
       # Add definitions section
       # Add instructions section
       # Number requests properly
       # Add signature block
       # Add certificate of service
       return formatted_discovery
   ```

6. **Branch Node - Check Count**
   - If Interrogatories > jurisdiction limit: Flag for review
   - Else: Proceed

7. **Return Response Node**
   - Output: discovery_document, request_count, compliance_status

### Fact Checker Agent: Discovery Validator

**Purpose:** Verify compliance with discovery rules

**Nodes:**

1. **Text Input Node** - Receive discovery draft

2. **API Request Node - Court Rules Check**
   - Verify numerical limits
   - Check form requirements
   - Verify timing requirements

3. **LLM Node - Analyze Requests**
   - Check for:
     - Overly broad requests
     - Vague or ambiguous language
     - Privilege issues
     - Proportionality concerns

4. **Code Node - Compliance Report**
   ```python
   def validate_discovery(requests, jurisdiction_rules):
       violations = []
       warnings = []
       # Check numerical limits
       # Check scope issues
       # Check timing
       # Check formatting
       return validation_report
   ```

5. **Return Response Node**
   - Output: is_compliant, validation_report

---

## Workflow 6: Claim Analysis

### Primary Agent: Claims Analyzer

**Purpose:** Analyze legal claims and defenses

**Inputs:**
- `caseId` (string)
- `claimType` (string) - Negligence/Breach/Fraud/etc.
- `facts` (text) - Factual allegations
- `jurisdiction` (string)
- `documents` (array) - Supporting materials

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, claimType, facts, jurisdiction, documents

2. **API Request Node - Fetch Legal Standards**
   - Get elements of claim from jurisdiction
   - Get recent case law

3. **LLM Node - Elements Analysis**
   - System Prompt:
   ```
   You are a legal analyst specializing in claim evaluation.
   For each claim element:
   1. State the legal standard
   2. Identify supporting facts
   3. Identify gaps in evidence
   4. Assess strength (Strong/Moderate/Weak)
   5. Cite applicable case law
   ```
   - User Prompt Template:
   ```
   Analyze claim for:
   Type: {{claimType}}
   Jurisdiction: {{jurisdiction}}
   Facts: {{facts}}

   Provide element-by-element analysis with case citations.
   ```

4. **API Request Node - CourtListener Case Law**
   - Search for relevant cases
   - Get recent precedent in jurisdiction

5. **LLM Node - Identify Defenses**
   - Analyze potential defenses
   - Assess likelihood of success

6. **Code Node - Generate Analysis Report**
   ```python
   def generate_claim_analysis(elements, defenses, case_law):
       report = {
           "claim_viability": "",
           "strong_elements": [],
           "weak_elements": [],
           "evidence_gaps": [],
           "potential_defenses": [],
           "recommended_actions": [],
           "case_citations": []
       }
       return report
   ```

7. **Return Response Node**
   - Output: analysis_report, viability_score, recommended_discovery

### Fact Checker Agent: Legal Research Validator

**Purpose:** Verify case citations and legal standards

**Nodes:**

1. **Text Input Node** - Receive analysis report

2. **API Request Node - CourtListener Validation**
   - For each cited case:
     - Verify case exists
     - Check if still good law
     - Verify quotation accuracy
     - Check jurisdiction applicability

3. **Code Node - Citation Shepardization**
   ```python
   def shepardize_citations(citations):
       results = []
       for citation in citations:
           # Check if case overruled
           # Check if distinguished
           # Check if cited favorably
           results.append(citation_status)
       return results
   ```

4. **LLM Node - Verify Legal Standards**
   - Cross-check stated elements with authoritative sources
   - Flag any misstatements of law

5. **Return Response Node**
   - Output: citation_validity_report, legal_accuracy_score

---

## Workflow 7: Medical Records Analysis

### Primary Agent: Medical Records Reviewer

**Purpose:** Analyze and summarize medical records for personal injury cases

**Inputs:**
- `caseId` (string)
- `recordFiles` (array) - Medical record PDFs
- `injuryType` (string)
- `dateOfIncident` (date)
- `claimedDamages` (object) - Medical expenses, pain/suffering

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, recordFiles, injuryType, dateOfIncident, claimedDamages

2. **File Processing Node - OCR Medical Records**
   - Extract text from PDF medical records
   - Identify document types (ER, radiology, operative notes, etc.)

3. **LLM Node - Extract Medical Timeline**
   - System Prompt:
   ```
   You are a medical-legal analyst. Extract:
   - Chronological treatment timeline
   - Diagnoses
   - Procedures
   - Medications
   - Provider notes about causation
   - Pre-existing conditions mentioned
   - Treatment costs
   ```

4. **Code Node - Calculate Damages**
   ```python
   def calculate_medical_damages(records):
       total_bills = 0
       by_provider = {}
       by_treatment_type = {}
       # Parse billing records
       # Categorize expenses
       # Flag unusual charges
       return damages_summary
   ```

5. **LLM Node - Causation Analysis**
   - Analyze whether injuries consistent with incident
   - Identify any pre-existing conditions
   - Flag gaps in treatment

6. **LLM Node - Generate Medical Chronology**
   - Create detailed medical chronology
   - Highlight key medical events
   - Note consistency with claimed injuries

7. **Return Response Node**
   - Output: medical_chronology, damages_summary, causation_analysis

### Fact Checker Agent: Medical Records Validator

**Purpose:** Verify medical accuracy and completeness

**Nodes:**

1. **Text Input Node** - Receive medical analysis

2. **Code Node - Verify Calculations**
   ```python
   def verify_medical_damages(claimed, calculated):
       discrepancies = []
       # Recalculate totals
       # Check for double-counting
       # Verify billing codes
       return verification_report
   ```

3. **LLM Node - Medical Accuracy Check**
   - Verify medical terminology used correctly
   - Check for logical inconsistencies
   - Flag missing records

4. **Code Node - Completeness Check**
   ```python
   def check_record_completeness(records, injury_type):
       missing = []
       # Check for expected record types
       # Verify continuous treatment timeline
       # Flag gaps in documentation
       return completeness_report
   ```

5. **Return Response Node**
   - Output: accuracy_report, completeness_score

---

## Workflow 8: Mediation Position Statement

### Primary Agent: Mediation Statement Drafter

**Purpose:** Draft persuasive mediation position statements

**Inputs:**
- `caseId` (string)
- `clientPosition` (string) - Plaintiff/Defendant
- `mediationDate` (date)
- `settlementRange` (object) - Min/max acceptable
- `keyFacts` (array)
- `keyEvidence` (array)

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: caseId, clientPosition, mediationDate, settlementRange, keyFacts, keyEvidence

2. **API Request Node - Fetch Case Materials**
   - Get pleadings, discovery, depositions
   - Get prior settlement demands/offers

3. **LLM Node - Analyze Strengths/Weaknesses**
   - System Prompt:
   ```
   You are a seasoned mediator and trial attorney.
   Objectively assess:
   - Strengths of client's position
   - Weaknesses to address
   - Opponent's likely arguments
   - Settlement value drivers
   ```

4. **LLM Node - Draft Position Statement**
   - System Prompt:
   ```
   Draft a persuasive mediation statement that:
   - Presents facts favorably but credibly
   - Addresses weaknesses head-on
   - Demonstrates trial readiness
   - Shows reasonableness
   - Builds rapport with mediator
   - Includes case valuation analysis

   Tone: Professional, confident, reasonable
   ```

5. **Code Node - Structure Statement**
   ```python
   def structure_mediation_statement(content):
       sections = {
           "I. Introduction": "",
           "II. Factual Background": "",
           "III. Legal Issues": "",
           "IV. Liability Analysis": "",
           "V. Damages": "",
           "VI. Settlement Position": "",
           "VII. Conclusion": ""
       }
       return formatted_statement
   ```

6. **LLM Node - Calculate Settlement Value**
   - Analyze comparable verdicts
   - Factor in litigation risks
   - Suggest settlement range

7. **Return Response Node**
   - Output: position_statement, settlement_analysis

### Fact Checker Agent: Mediation Statement Validator

**Purpose:** Verify factual accuracy and strategic soundness

**Nodes:**

1. **Text Input Node** - Receive position statement

2. **Code Node - Fact Check Against Record**
   ```python
   def verify_facts(statement, case_record):
       factual_claims = extract_facts(statement)
       unsupported = []
       # Check each fact against record
       # Flag exaggerations
       # Flag misstatements
       return fact_check_report
   ```

3. **LLM Node - Strategic Review**
   - Check for:
     - Overly aggressive positions
     - Failure to address weaknesses
     - Unrealistic valuation
     - Tone issues

4. **API Request Node - CourtListener Verdict Research**
   - Verify cited verdict amounts
   - Check comparables accuracy

5. **Return Response Node**
   - Output: accuracy_report, strategic_recommendations

---

## Workflow 9: Case Intake Processing

### Primary Agent: Intake Processor

**Purpose:** Process new client intake forms and determine case viability

**Inputs:**
- `intakeFormData` (object) - All form fields
- `potentialClaims` (array)
- `jurisdiction` (string)
- `statOfLimitationsDate` (date)
- `attachments` (array) - Supporting documents

**Nodes:**

1. **Webhook Trigger Node**
   - Input schema: intakeFormData, potentialClaims, jurisdiction, statOfLimitationsDate, attachments

2. **Code Node - Extract Key Information**
   ```python
   def process_intake(form_data):
       extracted = {
           "client_info": {},
           "incident_details": {},
           "injuries": [],
           "insurance_info": {},
           "prior_counsel": {},
           "urgency_factors": []
       }
       return extracted
   ```

3. **LLM Node - Identify Legal Issues**
   - System Prompt:
   ```
   You are an intake attorney. Analyze the potential case:
   - Identify all potential claims
   - Note statute of limitations concerns
   - Flag conflict of interest issues
   - Assess case value
   - Determine urgency
   ```

4. **Code Node - Statute of Limitations Check**
   ```python
   from datetime import datetime, timedelta

   def check_sol(incident_date, claim_types, jurisdiction):
       warnings = []
       # Calculate SOL deadline for each claim type
       # Flag if within 90 days of expiration
       # Note any tolling issues
       return sol_analysis
   ```

5. **LLM Node - Conflict Check**
   - Check for:
     - Prior representation of opposing party
     - Conflicts with current clients
     - Related cases

6. **LLM Node - Case Viability Assessment**
   - Analyze:
     - Liability prospects
     - Damages potential
     - Litigation costs vs. likely recovery
     - Client credibility indicators

7. **Code Node - Generate Intake Summary**
   ```python
   def generate_intake_summary(analysis):
       summary = {
           "recommendation": "Accept/Decline/More Info Needed",
           "urgency_level": "High/Medium/Low",
           "potential_claims": [],
           "estimated_value": "",
           "red_flags": [],
           "next_steps": [],
           "deadline_date": None
       }
       return summary
   ```

8. **Branch Node - Recommendation**
   - If Accept: Generate engagement letter
   - If Decline: Generate declination letter
   - If More Info: Generate follow-up questionnaire

9. **Return Response Node**
   - Output: intake_summary, recommendation, next_steps_document

### Fact Checker Agent: Intake Validator

**Purpose:** Verify information and flag issues

**Nodes:**

1. **Text Input Node** - Receive intake analysis

2. **Code Node - Data Validation**
   ```python
   def validate_intake_data(data):
       errors = []
       # Check required fields complete
       # Verify dates logical
       # Check contact info format
       # Verify insurance policy info
       return validation_report
   ```

3. **API Request Node - Conflict Check Database**
   - Query case management system
   - Check for name matches
   - Flag potential conflicts

4. **Code Node - Verify SOL Calculation**
   - Recalculate statute of limitations
   - Check jurisdiction-specific rules
   - Verify tolling considerations

5. **LLM Node - Red Flag Analysis**
   - Review for:
     - Inconsistent statements
     - Unrealistic claims
     - Prior litigation history concerns
     - Financial red flags

6. **Return Response Node**
   - Output: validation_report, conflict_status, risk_assessment

---

## Implementation Instructions

### Step 1: Access Gumloop
1. Go to https://app.gumloop.com
2. Sign in to your account
3. Ensure you're in the correct workspace: `laww-legal`
4. Confirm Project ID: `fdb6f9e9e1d541deb80dc7192fc4e0dc`

### Step 2: Create Each Workflow

For each of the 9 workflows:

1. **Create New Flow**
   - Click "New Flow" in Gumloop UI
   - Name it according to workflow (e.g., "Letter Drafting - Primary")

2. **Add Webhook Trigger**
   - Drag Webhook Trigger node to canvas
   - Configure input schema based on template above
   - Enable "Wait for response"

3. **Add Processing Nodes**
   - Add nodes in the order specified in template
   - Configure each node with prompts and settings provided
   - Connect nodes in sequence

4. **Add Return Node**
   - Ensure workflow ends with Return Response node
   - Configure outputs as specified

5. **Test Workflow**
   - Use Gumloop's test feature
   - Provide sample inputs
   - Verify outputs

6. **Save and Deploy**
   - Save the workflow
   - Copy the Flow ID
   - Note it down for `workflow_mapping.py`

### Step 3: Create Fact Checker Workflows

Repeat Step 2 for each Fact Checker agent:
- Name format: "[Workflow Name] - Fact Checker"
- Example: "Letter Drafting - Fact Checker"

### Step 4: Update Flow Mapping

After creating all workflows, update [workflow_mapping.py](functions/workflow_mapping.py):

```python
WORKFLOW_MAPPING = {
    'letter_drafting': {
        'primary_flow_id': 'YOUR_LETTER_DRAFTER_FLOW_ID',
        'fact_checker_flow_id': 'YOUR_LETTER_FACT_CHECKER_FLOW_ID',
        # ...
    },
    # ... repeat for all 9 workflows
}
```

### Step 5: Get CourtListener API Key

1. Go to https://www.courtlistener.com/
2. Create free account
3. Navigate to API settings: https://www.courtlistener.com/api/rest-info/
4. Generate API key
5. Add to workflow API Request nodes:
   - Header: `Authorization: Token YOUR_COURTLISTENER_KEY`

---

## Testing Checklist

For each workflow:
- [ ] Webhook trigger accepts all required inputs
- [ ] LLM nodes produce quality outputs
- [ ] API nodes connect successfully
- [ ] Code nodes execute without errors
- [ ] Fact checker validates correctly
- [ ] Return response includes all specified fields
- [ ] End-to-end test with realistic data passes
- [ ] Flow ID recorded in workflow_mapping.py

---

## Integration with Firebase

Once all workflows are created and Flow IDs recorded:

1. **Configure Gumloop Credentials**
```bash
firebase functions:config:set \
  gumloop.api_key="YOUR_GUMLOOP_API_KEY" \
  gumloop.user_id="YOUR_GUMLOOP_USER_ID" \
  gumloop.project_id="fdb6f9e9e1d541deb80dc7192fc4e0dc"
```

2. **Update workflow_mapping.py**
   - Replace placeholder Flow IDs with actual IDs

3. **Deploy Functions**
```bash
firebase deploy --only functions
```

4. **Test Integration**
   - Use frontend to trigger workflows
   - Verify results stored in Firestore
   - Check workflow execution logs

---

## Resources

**Gumloop Documentation:**
- [Getting Started](https://docs.gumloop.com/getting-started/introduction)
- [Python SDK](https://docs.gumloop.com/api-reference/sdk/python)
- [Workflow Building Guide](https://docs.gumloop.com/workflows/overview)

**CourtListener API:**
- [API Documentation](https://www.courtlistener.com/api/rest-info/)
- [Search Endpoint](https://www.courtlistener.com/api/rest/v3/search/)

**Firebase:**
- [Functions Documentation](https://firebase.google.com/docs/functions)
- [Firestore Integration](https://firebase.google.com/docs/firestore)

---

**Created:** 2025-11-30
**Project:** laww-aecab
**Gumloop Project ID:** fdb6f9e9e1d541deb80dc7192fc4e0dc
