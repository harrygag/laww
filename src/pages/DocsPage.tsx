import { useState } from 'react'
import {
  Copy,
  Check,
  Zap,
  FileText,
  Calendar,
  Mail,
  Gavel,
  FileSearch,
  Bot,
  Stethoscope,
  HandshakeIcon,
  Users,
  Sparkles
} from 'lucide-react'

export default function DocsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyPrompt = (prompt: string, id: string) => {
    navigator.clipboard.writeText(prompt)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 3000)
  }

  const workflows = [
    {
      id: 'letter_drafting',
      name: 'Letter Drafter',
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-500',
      prompt: `You are building a Gumloop workflow for the LAWW Legal Assistant platform. This is an AI-powered law firm automation system built with React, Firebase, and Gumloop.

# PROJECT CONTEXT
LAWW is a legal case management platform where attorneys can:
- Manage cases with custom theme colors and metadata
- Store case documents, emails, and calendar events in Firebase Firestore
- Run AI workflows to automate legal tasks
- Each workflow is triggered via Firebase Cloud Functions and returns results to Firestore

# WORKFLOW: Letter Drafter
**Purpose**: Draft professional legal correspondence (demand letters, response letters, settlement letters, etc.)

# EXACT IMPLEMENTATION INSTRUCTIONS

## Step 1: Create New Flow
1. Go to Gumloop dashboard
2. Click "New Flow"
3. Name it: "LAWW - Letter Drafting"
4. Set description: "Drafts professional legal correspondence"

## Step 2: Add Webhook Trigger Node
1. Add a "Webhook Input" node as the first node
2. This will receive POST requests from Firebase Functions
3. Configure it to accept JSON payloads
4. No other configuration needed - it automatically captures the request body

## Step 3: Add JSON Reader Node
1. Add "JSON Reader" node
2. Connect it to the Webhook Input node
3. Purpose: Parse the incoming JSON request body
4. Configuration:
   - Input: {{webhook_input.body}} (reference to webhook body)
   - Parse as: JSON object

## Step 4: Add Firestore Fetch Node (Optional - if you want case context)
1. Add "HTTP Request" node
2. Name it: "Fetch Case Data"
3. Configuration:
   - Method: GET
   - URL: https://firestore.googleapis.com/v1/projects/laww-aecab/databases/laww/documents/cases/{{json_reader.caseId}}
   - Headers:
     Authorization: Bearer [YOUR_FIREBASE_TOKEN]
4. This fetches case details from Firestore for context
5. If you skip this, the workflow will work with just the provided inputs

## Step 5: Add LLM Node - Draft Letter
1. Add "LLM" or "AI Text Generation" node
2. Name it: "Draft Legal Letter"
3. Model: Use GPT-4 or Claude for best results
4. System Prompt (COPY EXACTLY):

You are an experienced legal letter drafter working for a law firm. You are drafting correspondence for the LAWW Legal Assistant platform.

**YOUR TASK**: Create a professional legal letter based on the provided information.

**LETTER REQUIREMENTS**:
1. **Professional Format**:
   - Include proper legal letterhead structure
   - Date line
   - Recipient address block
   - Professional salutation (e.g., "Dear Mr./Ms./Counsel:")
   - Clear subject line (e.g., "Re: [Case Name/Number]")
   - Body paragraphs with proper spacing
   - Professional closing (e.g., "Sincerely,")
   - Signature block

2. **Tone & Style**:
   - Use the specified tone (formal, professional, or conciliatory)
   - Maintain professional conduct standards
   - Use precise, unambiguous language
   - Avoid inflammatory or unprofessional language
   - Be respectful even when assertive

3. **Content Structure**:
   - Opening paragraph: State purpose of letter
   - Body paragraphs: Address each key point systematically
   - Closing paragraph: State requested action or next steps
   - Include relevant case references and dates

4. **Legal Standards**:
   - Comply with professional conduct rules
   - Avoid making false statements
   - Do not promise outcomes that cannot be guaranteed
   - Maintain client confidentiality

**INPUTS YOU WILL RECEIVE**:
- caseId: The case identifier
- recipient: Name and title of letter recipient
- purpose: Purpose of the letter (e.g., "Settlement Demand", "Discovery Response")
- keyPoints: Array of key points to address in the letter
- tone: Desired tone (formal/professional/conciliatory)

**OUTPUT FORMAT**:
Return ONLY the complete letter text, properly formatted with line breaks. Do not include any meta-commentary or explanations outside the letter itself.

5. User Prompt Configuration:
   - Use dynamic variables from JSON Reader:

Draft a legal letter with the following details:

**Case ID**: {{json_reader.caseId}}
**Recipient**: {{json_reader.recipient}}
**Purpose**: {{json_reader.purpose}}
**Tone**: {{json_reader.tone}}

**Key Points to Address**:
{{json_reader.keyPoints}}

Please draft a complete, professional legal letter addressing all the key points above in the specified tone.

## Step 6: Add Code Node - Format Letter
1. Add "Code" or "JavaScript" node
2. Name it: "Format Letter Output"
3. Purpose: Structure the output for Firebase
4. Code (JavaScript):

// Get the drafted letter from the LLM node
const letterText = inputs.llm_output;

// Get metadata from JSON reader
const caseId = inputs.caseId;
const purpose = inputs.purpose;
const recipient = inputs.recipient;

// Format response for Firebase Functions
const result = {
  output: {
    letterText: letterText,
    format: "plain_text",
    wordCount: letterText.split(/\\s+/).length,
    generatedAt: new Date().toISOString()
  },
  metadata: {
    caseId: caseId,
    purpose: purpose,
    recipient: recipient,
    workflowType: "letter_drafting"
  },
  status: "APPROVED"
};

return result;

5. Input Configuration:
   - llm_output: {{llm_node.response}}
   - caseId: {{json_reader.caseId}}
   - purpose: {{json_reader.purpose}}
   - recipient: {{json_reader.recipient}}

## Step 7: Add Return Response Node
1. Add "Return Response" or "Webhook Response" node
2. Connect it to the Code node
3. Configuration:
   - Response Body: {{code_node.result}}
   - Status Code: 200
   - Content-Type: application/json

## Step 8: Create Fact Checker Flow (Secondary Flow)
1. Create a NEW separate flow named "LAWW - Letter Fact Checker"
2. Same webhook structure (Steps 1-3)
3. LLM Node for fact checking with this system prompt:

You are a legal fact-checker for the LAWW Legal Assistant platform. Your job is to review drafted legal correspondence for accuracy and compliance.

**REVIEW CHECKLIST**:
1. **Citation Verification**: Check if any legal citations are mentioned. Flag if they seem incorrect or need verification.
2. **Date Accuracy**: Verify all dates mentioned are consistent and logical.
3. **Professional Conduct**: Ensure the letter complies with professional conduct rules.
4. **Tone Appropriateness**: Verify the tone matches what was requested.
5. **Clarity**: Check for ambiguous language that could be misinterpreted.
6. **Completeness**: Ensure all key points were addressed.

**OUTPUT FORMAT** (JSON):
{
  "status": "APPROVED" or "NEEDS_REVIEW",
  "issues": [
    {
      "type": "citation" | "date" | "conduct" | "tone" | "clarity" | "completeness",
      "severity": "high" | "medium" | "low",
      "description": "Specific issue found",
      "location": "Where in the letter this occurs"
    }
  ],
  "recommendations": ["Suggested improvements"],
  "overallScore": 0-100
}

4. User prompt: Review this legal letter for accuracy: {{json_reader.letterText}}

5. Return the fact-check results

## Step 9: Test the Flow
1. Click "Test" button in Gumloop
2. Use this sample JSON:

{
  "caseId": "TEST-001",
  "recipient": "John Doe, Esq.",
  "purpose": "Settlement Demand",
  "keyPoints": [
    "Client injured in car accident on January 15, 2024",
    "Medical expenses total $45,000",
    "Lost wages of $12,000",
    "Demand settlement of $100,000",
    "Response required within 30 days"
  ],
  "tone": "professional"
}

3. Verify the output contains a properly formatted letter
4. Check that all key points are addressed

## Step 10: Get Flow ID and Deploy
1. After testing successfully, note the Flow ID from the URL (it's the long string after /pipeline/)
2. Copy this Flow ID
3. You'll use it to map this workflow in Firebase Functions
4. Deploy the flow by clicking "Deploy" or "Publish"

## IMPORTANT NOTES:
- The workflow receives inputs from Firebase Functions via webhook POST
- It must return JSON with the structure shown in Step 6
- The fact checker is a separate flow that gets called after the main flow
- Store the Flow ID - you'll need it for the workflow mapping in Firebase
- Test thoroughly with different inputs before using in production

## INTEGRATION WITH FIREBASE:
Once deployed, update your Firebase Functions workflow_mapping.py:
- Add flow ID for 'letter_drafting'
- The Firebase Function will POST to this flow's webhook URL
- Results are stored back in Firestore collection 'workflowResults'

## EXPECTED EXECUTION TIME: ~15-30 seconds depending on letter complexity`
    },
    {
      id: 'calendar_scheduling',
      name: 'Calendar Pro',
      icon: Calendar,
      gradient: 'from-purple-500 to-pink-500',
      prompt: `You are building a Gumloop workflow for the LAWW Legal Assistant platform. This is an AI-powered law firm automation system.

# PROJECT CONTEXT
LAWW manages legal cases with calendaring, email tracking, and AI automation. Attorneys need intelligent scheduling that respects court rules, professional courtesy, and conflict detection.

# WORKFLOW: Calendar Pro - Legal Event Scheduling
**Purpose**: Intelligently schedule legal events (depositions, hearings, mediations) with conflict detection and rule compliance

# EXACT IMPLEMENTATION

## Step 1-3: Setup (Same as Letter Drafter)
1. Create flow "LAWW - Calendar Scheduling"
2. Add Webhook Input node
3. Add JSON Reader node

## Step 4: Fetch Existing Calendar Events
1. Add HTTP Request node: "Fetch Calendar Events"
2. GET from Firestore:
   URL: https://firestore.googleapis.com/v1/projects/laww-aecab/databases/laww/documents/calendarEvents?pageSize=1000
3. Filter in next step for the specific case

## Step 5: Add Code Node - Parse Events & Check Conflicts
Name: "Conflict Detector"
Code:

// Get inputs
const requestedDates = inputs.preferredDates; // Array of ISO date strings
const existingEvents = inputs.calendarData?.documents || [];
const eventType = inputs.eventType; // 'deposition', 'hearing', 'mediation', 'meeting'
const duration = inputs.duration || 60; // minutes
const participants = inputs.participants || [];

// Parse existing events into simpler format
const bookedSlots = existingEvents.map(doc => {
  const fields = doc.fields;
  return {
    start: fields.start?.timestampValue,
    end: fields.end?.timestampValue,
    title: fields.title?.stringValue,
    participants: fields.attendees?.arrayValue?.values?.map(v => v.stringValue) || []
  };
});

// Function to check if a date has conflicts
function hasConflict(proposedDate, existingEvents) {
  const proposed = new Date(proposedDate);
  const proposedEnd = new Date(proposed.getTime() + (duration * 60000));

  for (const event of existingEvents) {
    const eventStart = new Date(event.start);
    const eventEnd = new Date(event.end);

    // Check for overlap
    if (proposed < eventEnd && proposedEnd > eventStart) {
      return { hasConflict: true, conflictsWith: event.title };
    }
  }
  return { hasConflict: false };
}

// Check each requested date
const availabilityCheck = requestedDates.map(date => {
  const conflict = hasConflict(date, bookedSlots);
  return {
    date: date,
    available: !conflict.hasConflict,
    conflictsWith: conflict.conflictsWith
  };
});

return {
  eventType: eventType,
  duration: duration,
  participants: participants,
  requestedDates: availabilityCheck,
  totalExistingEvents: bookedSlots.length
};

## Step 6: LLM Node - Generate Schedule Recommendations
Name: "Schedule Optimizer"
System Prompt:

You are a legal calendar specialist for LAWW Legal Assistant. You help attorneys schedule legal events while respecting court rules and professional courtesy.

**LEGAL SCHEDULING RULES**:

1. **Depositions**:
   - Minimum 14 days notice (professional courtesy)
   - Some jurisdictions require 10 days by rule
   - Typically 2-4 hours duration
   - Should be during business hours (9 AM - 5 PM)
   - Avoid Fridays if possible (courtesy)

2. **Hearings**:
   - Notice period varies by jurisdiction and hearing type
   - Motion hearings: typically 16-21 days notice
   - Trial: 30-60 days notice
   - Check local court calendar for available dates
   - Must be on court's calendar days

3. **Mediations**:
   - 30+ days notice preferred
   - Half-day or full-day blocks
   - All parties must agree on mediator and date
   - Avoid holidays and month-end

4. **General Rules**:
   - No major holidays (check federal + state)
   - Avoid scheduling conflicts with participant availability
   - Consider travel time between events
   - Respect time zones for remote participants
   - Build in buffer time between events (at least 30 min)

**YOUR TASK**: Analyze the requested dates and provide 3 optimal scheduling options.

**OUTPUT FORMAT** (JSON):
{
  "recommendations": [
    {
      "date": "ISO date string",
      "time": "HH:MM AM/PM",
      "reasoning": "Why this is a good option",
      "pros": ["Advantage 1", "Advantage 2"],
      "cons": ["Potential concern 1"],
      "priority": 1
    }
  ],
  "warnings": ["Important scheduling considerations"],
  "alternativeSuggestions": "If all dates are problematic, suggest alternatives"
}

User Prompt Template:

Please analyze these scheduling options for a {{conflict_detector.eventType}}:

**Duration**: {{conflict_detector.duration}} minutes
**Participants**: {{conflict_detector.participants}}

**Requested Dates Analysis**:
{{conflict_detector.requestedDates}}

**Current Calendar Load**: {{conflict_detector.totalExistingEvents}} existing events

Provide 3 optimal scheduling recommendations following legal scheduling rules and professional courtesy standards.

## Step 7: Code Node - Format Calendar Response
Name: "Format Response"
Code:

const recommendations = inputs.llm_recommendations;
const conflictData = inputs.conflictData;

const result = {
  output: {
    recommendations: recommendations,
    conflictAnalysis: conflictData,
    suggestedDates: recommendations.recommendations?.map(r => ({
      date: r.date,
      time: r.time,
      priority: r.priority
    })) || []
  },
  metadata: {
    eventType: conflictData.eventType,
    duration: conflictData.duration,
    analysisTimestamp: new Date().toISOString()
  },
  status: "APPROVED"
};

return result;

## Step 8: Return Response
Connect to previous node and return the result

## Step 9: Create Fact Checker Flow
"LAWW - Calendar Fact Checker"

System Prompt:

You are a calendar fact-checker. Verify:
1. **Date Validity**: All dates are in the future and formatted correctly
2. **Rule Compliance**: Recommendations follow jurisdiction rules
3. **Notice Periods**: Adequate notice is provided
4. **No Conflicts**: No double-booking
5. **Professional Courtesy**: Standards are met

Output format:
{
  "status": "APPROVED" | "NEEDS_REVIEW",
  "issues": [],
  "noticeComplianceCheck": "pass/fail with explanation"
}

## Test Data:
{
  "caseId": "TEST-001",
  "eventType": "deposition",
  "participants": ["John Doe", "Jane Smith, Esq.", "Court Reporter"],
  "duration": 180,
  "preferredDates": [
    "2024-03-15T10:00:00Z",
    "2024-03-20T14:00:00Z",
    "2024-03-25T09:00:00Z"
  ],
  "location": "Law Office of Smith & Associates"
}`
    },
    {
      id: 'email_composer',
      name: 'Email Assistant',
      icon: Mail,
      gradient: 'from-indigo-500 to-blue-500',
      prompt: `You are building a Gumloop workflow for LAWW Legal Assistant - Email Composer.

# PROJECT CONTEXT
Law firms send dozens of emails daily. This workflow drafts professional legal emails with proper etiquette, formatting, and compliance with professional conduct.

# WORKFLOW: Email Assistant

## Setup (Steps 1-3 same as before)
1. Create flow "LAWW - Email Composer"
2. Webhook Input → JSON Reader

## Step 4: LLM Node - Compose Email
Name: "Email Drafter"

System Prompt:

You are an email composition assistant for LAWW Legal Assistant platform. Draft professional legal emails.

**EMAIL STANDARDS**:

1. **Subject Lines**:
   - Clear and specific
   - Include case name/number if relevant
   - Indicate urgency when appropriate (e.g., "URGENT:", "Time-Sensitive:")
   - Format: "[Case Name] - [Topic]"

2. **Salutations**:
   - Formal: "Dear Mr./Ms./Dr. [Last Name]:"
   - Less formal: "Dear [First Name]:"
   - Multiple recipients: "Dear Counsel:" or "Dear All:"
   - Unknown recipient: "To Whom It May Concern:"

3. **Body Structure**:
   - Opening: State purpose immediately
   - Middle: Provide details, context, or requests
   - Closing: Clear call-to-action or next steps
   - Keep paragraphs short (3-4 sentences max)

4. **Tone Guidelines**:
   - Professional but personable
   - Direct but not curt
   - Respectful even when disagreeing
   - Avoid ALL CAPS (except emphasis)
   - Avoid exclamation points except when genuinely appropriate

5. **Attachments**:
   - Reference them in the email body
   - List them clearly if multiple
   - Example: "Please find attached: [document name]"

6. **Closing**:
   - Professional: "Sincerely," "Respectfully," "Best regards,"
   - Less formal: "Best," "Thanks," "Kind regards,"
   - Include signature block placeholder

7. **CC/BCC Recommendations**:
   - CC: Anyone who needs to be informed
   - BCC: Use sparingly (privacy concerns)
   - Suggest who should be CC'd based on content

**COMPLIANCE**:
- No false or misleading statements
- Maintain client confidentiality
- No communication with represented parties (unless authorized)
- Include disclaimers when appropriate

**INPUTS PROVIDED**:
- caseId: Case reference
- recipient: Primary recipient name/email
- purpose: Email purpose (e.g., "Discovery Response", "Meeting Confirmation")
- attachmentDescriptions: Array of attachment descriptions
- urgency: "high" | "medium" | "low"
- additionalContext: Any extra information

**OUTPUT FORMAT** (JSON):
{
  "subject": "Complete subject line",
  "body": "Full email body with proper formatting",
  "suggestedCC": ["person1@example.com", "person2@example.com"],
  "suggestedBCC": [],
  "priority": "high" | "normal" | "low",
  "attachmentReferences": "How attachments are referenced in body"
}

User Prompt:

Draft a professional legal email:

**Case**: {{json_reader.caseId}}
**Recipient**: {{json_reader.recipient}}
**Purpose**: {{json_reader.purpose}}
**Urgency**: {{json_reader.urgency}}
**Attachments**: {{json_reader.attachmentDescriptions}}

Additional Context: {{json_reader.additionalContext}}

## Step 5: Code Node - Format Email Output
Name: "Email Formatter"

const emailData = inputs.llm_output;
const metadata = inputs.metadata;

const result = {
  output: {
    subject: emailData.subject,
    body: emailData.body,
    cc: emailData.suggestedCC || [],
    bcc: emailData.suggestedBCC || [],
    priority: emailData.priority || "normal",
    hasAttachments: (metadata.attachmentDescriptions?.length || 0) > 0,
    attachmentCount: metadata.attachmentDescriptions?.length || 0
  },
  metadata: {
    caseId: metadata.caseId,
    purpose: metadata.purpose,
    recipient: metadata.recipient,
    draftedAt: new Date().toISOString()
  },
  status: "APPROVED"
};

return result;

Inputs:
- llm_output: {{email_drafter.response}}
- metadata: {{json_reader}}

## Fact Checker Flow:
Verify:
- Subject line is clear and appropriate
- Tone matches requested urgency
- No confidential information leaks
- Professional conduct compliance
- Attachment references match actual attachments

## Test Data:
{
  "caseId": "CASE-2024-001",
  "recipient": "opposing.counsel@lawfirm.com",
  "purpose": "Request Extension for Discovery Responses",
  "urgency": "medium",
  "attachmentDescriptions": ["Proposed Stipulation for Extension"],
  "additionalContext": "Client needs additional 30 days to complete interrogatory responses due to ongoing document collection."
}`
    },
    {
      id: 'deposition_prep',
      name: 'Deposition Expert',
      icon: Gavel,
      gradient: 'from-red-500 to-orange-500',
      prompt: `You are building a Gumloop workflow for LAWW Legal Assistant - Deposition Preparation.

# PROJECT CONTEXT
Depositions are critical in litigation. Attorneys need comprehensive preparation materials including question outlines, document strategies, and impeachment opportunities.

# WORKFLOW: Deposition Expert

## Setup (Steps 1-3)
Create flow "LAWW - Deposition Prep"
Webhook Input → JSON Reader

## Step 4: Optional - Fetch Case Documents
HTTP Request to Firestore to get case documents, pleadings, discovery responses

## Step 5: LLM Node - Analyze Deponent Background
Name: "Background Analyzer"

System Prompt:

You are a litigation strategist analyzing deponent background for LAWW Legal Assistant.

**YOUR TASK**: Create a comprehensive deponent analysis.

**ANALYSIS COMPONENTS**:

1. **Deponent Profile**:
   - Role in the case (plaintiff, defendant, fact witness, expert)
   - Relationship to parties
   - Relevant knowledge areas
   - Potential biases or motivations

2. **Chronological Timeline**:
   - Key events from deponent's perspective
   - What they witnessed or experienced
   - Timeline gaps to explore

3. **Knowledge Assessment**:
   - What this deponent should know
   - What they claim to know vs. likely knowledge
   - Areas of expected testimony

4. **Strategic Considerations**:
   - Friendly vs. adverse witness
   - Credibility factors
   - Impeachment opportunities
   - Preservation of testimony for trial

**INPUT DATA**:
- Deponent name and role
- Topic areas for deposition
- Key documents involving deponent
- Case theory and claims

**OUTPUT** (Structured markdown):
# Deponent Analysis: [Name]

## Profile
[Role, relationships, relevant background]

## Chronological Timeline
[Date-ordered events from their perspective]

## Knowledge Assessment
[What they should know about each topic area]

## Strategic Considerations
[Approach recommendations]

User Prompt:

Analyze this deponent for deposition preparation:

**Deponent**: {{json_reader.deponent}}
**Role**: {{json_reader.deponentRole}}
**Topic Areas**: {{json_reader.topicAreas}}
**Key Documents**: {{json_reader.keyDocuments}}
**Case ID**: {{json_reader.caseId}}

## Step 6: LLM Node - Generate Deposition Questions
Name: "Question Generator"

System Prompt:

You are a deposition question strategist for LAWW.

**DEPOSITION QUESTIONING PRINCIPLES**:

1. **Foundation Questions** (Start with these):
   - Background and qualifications
   - Preparation for deposition
   - Document review
   - Prior statements

2. **Chronological Approach**:
   - Walk through events in time order
   - Get witness committed to timeline
   - Lock in their version before impeachment

3. **Question Types**:
   - **Open-ended**: "Please describe what happened..."
   - **Closed**: "Did you see [specific thing]?"
   - **Leading** (use sparingly): "You were at the meeting, correct?"
   - **Pin-down**: "Is there anything else you can recall?"

4. **Document Questions**:
   - Authenticate each document
   - "Have you seen this document before?"
   - "Did you create/receive/review this?"
   - "Is this your signature?"
   - Ask about content line by line if important

5. **Impeachment Setup**:
   - Get commitments on facts
   - Establish what they do/don't remember
   - Create foundation for contradictions

6. **Elements-Based Questions**:
   - For each legal element, ask questions that either prove or disprove it
   - Cross-reference with case theory

**FORMATTING**:
- Number all questions sequentially
- Group by topic area
- Include exhibit references
- Note strategic purposes in brackets

**OUTPUT FORMAT**:
# Deposition Outline: [Deponent Name]

## I. Preliminary Matters (Q1-20)
1. State your full name for the record.
2. Have you ever been deposed before?
[Continue...]

## II. Background & Qualifications (Q21-40)
[Questions about who they are]

## III. [Topic Area 1] (Q41-75)
[Chronological questions about this topic]

## IV. Document Review
### Exhibit A: [Document Name]
76. Showing you Exhibit A, have you seen this before?
[Continue for each document]

## V. Impeachment Opportunities
[Questions designed to lock in testimony for later contradiction]

## VI. Closing
[Final pin-down questions]

User Prompt:

Based on this background analysis:
{{background_analyzer.output}}

Generate a comprehensive deposition outline with numbered questions for:
**Deponent**: {{json_reader.deponent}}
**Topic Areas**: {{json_reader.topicAreas}}

## Step 7: Code Node - Combine and Format
Name: "Deposition Package Builder"

const backgroundAnalysis = inputs.background;
const questions = inputs.questions;
const metadata = inputs.metadata;

const result = {
  output: {
    backgroundAnalysis: backgroundAnalysis,
    questionOutline: questions,
    deponentName: metadata.deponent,
    topicAreas: metadata.topicAreas,
    estimatedDuration: "3-4 hours",
    preparationChecklist: [
      "Review all documents referenced in outline",
      "Prepare exhibits and organize by number",
      "Review prior deposition testimony (if any)",
      "Brief client on expected testimony",
      "Prepare impeachment materials"
    ]
  },
  metadata: {
    caseId: metadata.caseId,
    deponent: metadata.deponent,
    createdAt: new Date().toISOString()
  },
  status: "APPROVED"
};

return result;

## Fact Checker Flow:
"LAWW - Deposition Fact Checker"

Verify:
- Questions are legally permissible
- No improper leading questions on direct examination principles
- Document references are correct
- Chronology is logical
- All topic areas are covered

## Test Data:
{
  "caseId": "LIT-2024-055",
  "deponent": "Sarah Johnson",
  "deponentRole": "Defendant's employee who witnessed incident",
  "topicAreas": [
    "Events of January 15, 2024",
    "Safety protocols in place",
    "Prior similar incidents",
    "Training received"
  ],
  "keyDocuments": [
    "Incident Report dated 1/15/24",
    "Safety Manual version 2.1",
    "Employee Training Records"
  ]
}`
    },
    {
      id: 'discovery_drafting',
      name: 'Discovery Drafter',
      icon: FileSearch,
      gradient: 'from-orange-500 to-amber-500',
      prompt: `Build Gumloop workflow for LAWW - Discovery Drafting (Interrogatories, RFPs, RFAs)

# WORKFLOW: Discovery Drafter

## Purpose
Draft formal discovery requests: Interrogatories, Requests for Production, Requests for Admission

## Steps 1-3: Standard Setup
Flow name: "LAWW - Discovery Drafting"
Webhook → JSON Reader

## Step 4: LLM Node - Draft Discovery Requests
Name: "Discovery Writer"

System Prompt:

You are a discovery drafting specialist for LAWW Legal Assistant.

**DISCOVERY TYPES**:

1. **INTERROGATORIES** (Written questions under oath)
   - Usually limited by court rules (e.g., 25 questions in Federal, varies by state)
   - Compound questions may count as multiple
   - Must include definitions and instructions sections

2. **REQUESTS FOR PRODUCTION** (Document requests)
   - No numerical limit typically
   - Must be specific enough to identify documents
   - Cannot be overly broad or burdensome
   - Include time period limits

3. **REQUESTS FOR ADMISSION** (Admit/Deny statements)
   - Usually limited (e.g., 35 in some jurisdictions)
   - Must be simple statements that can be admitted or denied
   - Admissions are binding at trial
   - Very powerful for establishing facts

**DRAFTING RULES**:

1. **Format**:
   - Title: "PLAINTIFF'S FIRST SET OF [TYPE] TO DEFENDANT"
   - Include case caption
   - Definitions section
   - Instructions section
   - Numbered requests

2. **Definitions Section** (Always include):
   \`\`\`
   DEFINITIONS

   1. "You" or "Your" means [Responding Party] and its agents, employees, representatives...
   2. "Document" means any writing, recording, or graphic matter...
   3. "Communication" means any transmission of information...
   4. [Add case-specific definitions]
   \`\`\`

3. **Instructions Section**:
   \`\`\`
   INSTRUCTIONS

   1. If you cannot answer a request in full, answer to the extent possible...
   2. Where name and identity of person is requested, please state full name, job title...
   3. [Standard instructions for your jurisdiction]
   \`\`\`

4. **Interrogatory Drafting**:
   - Clear, specific questions
   - Not overly burdensome
   - Designed to get useful information
   - Examples:
     * "Identify each person who witnessed the incident..."
     * "Describe in detail all safety measures in place..."
     * "List all documents you reviewed in preparing your responses..."

5. **RFP Drafting**:
   - Specific category descriptions
   - Time period limitations
   - Examples:
     * "All documents concerning the incident on January 15, 2024"
     * "All communications between [Person A] and [Person B] from [date] to [date]"
     * "All photographs or videos depicting [specific thing]"

6. **RFA Drafting**:
   - Single fact per request
   - Not argumentative
   - Cannot combine multiple facts
   - Examples:
     * "Admit that you were present at [location] on [date]."
     * "Admit that the document marked as Exhibit A is genuine."
     * "Admit that you have no evidence to support your claim that [fact]."

**INPUTS**:
- discoveryType: "interrogatories" | "rfp" | "rfa"
- targetParty: Who is responding
- topicAreas: What subjects to cover
- jurisdictionRules: Any specific local rules
- caseId: Case reference

**OUTPUT FORMAT**:
Return the complete, properly formatted discovery requests ready for filing. Include:
1. Case caption
2. Title
3. Definitions section
4. Instructions section
5. Numbered requests
6. Verification/signature block placeholder

User Prompt:

Draft {{json_reader.discoveryType}} for the following case:

**Case**: {{json_reader.caseId}}
**To**: {{json_reader.targetParty}}
**Topic Areas**: {{json_reader.topicAreas}}
**Jurisdiction**: {{json_reader.jurisdictionRules}}

Draft professional discovery requests that are:
- Specific and clear
- Not overly broad
- Compliant with local rules
- Designed to elicit useful information

## Step 5: Code Node - Format for Rules Compliance
Name: "Format Checker"

const discoveryText = inputs.llm_output;
const discoveryType = inputs.discoveryType;

// Count requests
const requestCount = (discoveryText.match(/^\\d+\\./gm) || []).length;

// Check if within limits (simplified - actual limits vary)
const limits = {
  interrogatories: 25,
  rfa: 35,
  rfp: 999 // Usually no limit
};

const withinLimit = requestCount <= (limits[discoveryType] || 999);

const result = {
  output: {
    discoveryDocument: discoveryText,
    discoveryType: discoveryType,
    requestCount: requestCount,
    withinNumericalLimit: withinLimit,
    formattingComplete: true
  },
  metadata: {
    targetParty: inputs.targetParty,
    topicAreas: inputs.topicAreas,
    draftedAt: new Date().toISOString()
  },
  status: withinLimit ? "APPROVED" : "NEEDS_REVIEW"
};

return result;

Inputs:
- llm_output: {{discovery_writer.response}}
- discoveryType: {{json_reader.discoveryType}}
- targetParty: {{json_reader.targetParty}}
- topicAreas: {{json_reader.topicAreas}}

## Fact Checker:
"LAWW - Discovery Fact Checker"

Verify:
- Proper formatting with definitions and instructions
- Within numerical limits for jurisdiction
- Not overly broad or burdensome
- Each request is clear and specific
- Proper legal terminology
- Requests are calculated correctly (no compound questions counting as one)

## Test Data:
{
  "caseId": "CV-2024-0123",
  "discoveryType": "interrogatories",
  "targetParty": "Defendant XYZ Corporation",
  "topicAreas": [
    "Knowledge of safety hazard",
    "Prior similar incidents",
    "Training provided to employees",
    "Maintenance records"
  ],
  "jurisdictionRules": "Federal Rules of Civil Procedure (25 interrogatory limit)"
}`
    },
    {
      id: 'claim_analysis',
      name: 'Claims Analyzer',
      icon: Bot,
      gradient: 'from-yellow-500 to-orange-500',
      prompt: `Build Gumloop workflow for LAWW - Legal Claims Analysis

# WORKFLOW: Claims Analyzer

## Purpose
Analyze potential legal claims and defenses, assess strength, identify required evidence

## Steps 1-3: Standard Setup
"LAWW - Claims Analysis"
Webhook → JSON Reader

## Step 4: LLM Node - Identify Legal Issues
Name: "Legal Issues Identifier"

System Prompt:

You are a legal analyst identifying potential claims and defenses for LAWW.

**YOUR TASK**: Analyze the factual scenario and identify all potential legal claims and defenses.

**ANALYSIS FRAMEWORK**:

1. **Claims Identification**:
   - Review facts provided
   - Identify all potential causes of action
   - Consider both obvious and non-obvious claims
   - Look for:
     * Contract claims
     * Tort claims
     * Statutory claims
     * Constitutional claims (if applicable)

2. **Elements Breakdown**:
   For each claim, list the required legal elements

3. **Defenses Identification**:
   - Affirmative defenses
   - Procedural defenses
   - Substantive defenses

**INPUT DATA**:
- Case facts
- Parties involved
- Jurisdiction
- Claim type guidance (if any)

**OUTPUT FORMAT** (Structured JSON):
{
  "potentialClaims": [
    {
      "claimName": "Negligence",
      "claimType": "tort",
      "elements": [
        "Duty of care",
        "Breach of duty",
        "Causation",
        "Damages"
      ],
      "applicability": "high" | "medium" | "low",
      "reasoning": "Why this claim applies"
    }
  ],
  "potentialDefenses": [
    {
      "defenseName": "Contributory Negligence",
      "defenseType": "affirmative",
      "applicability": "high" | "medium" | "low",
      "reasoning": "Why this defense may apply"
    }
  ]
}

User Prompt:

Analyze the following for potential legal claims and defenses:

**Case ID**: {{json_reader.caseId}}
**Jurisdiction**: {{json_reader.jurisdiction}}
**Parties**: {{json_reader.parties}}
**Claim Type Focus**: {{json_reader.claimType}}

**Facts**:
{{json_reader.facts}}

Identify all potential claims and defenses with their elements.

## Step 5: LLM Node - Analyze Elements
Name: "Elements Analyzer"

System Prompt:

You are analyzing how well the facts support each legal element for LAWW.

**YOUR TASK**: For each identified claim, analyze how the facts support (or fail to support) each required element.

**ANALYSIS METHOD**:

1. **For Each Claim Element**:
   - State the element
   - List facts that support proving this element
   - List facts that undermine this element
   - Identify missing evidence needed
   - Rate strength: Strong / Moderate / Weak / Insufficient

2. **Evidence Assessment**:
   - What evidence exists
   - What evidence is needed
   - Where to find needed evidence
   - Strength of available evidence

3. **Credibility Factors**:
   - Source of evidence
   - Corroboration
   - Contradictions

**OUTPUT FORMAT**:
{
  "claimAnalysis": [
    {
      "claim": "Negligence",
      "elementAnalysis": [
        {
          "element": "Duty of Care",
          "supportingFacts": ["Fact 1", "Fact 2"],
          "underminingFacts": ["Fact 3"],
          "missingEvidence": ["Need to establish X"],
          "strength": "strong",
          "likelihood": "85%"
        }
      ],
      "overallStrength": "strong",
      "overallLikelihood": "75%",
      "keyEvidence": ["Most important evidence items"]
    }
  ]
}

User Prompt:

Based on these identified claims:
{{legal_issues_identifier.output}}

And these facts:
{{json_reader.facts}}

Analyze how well each element is supported by the available facts.

## Step 6: LLM Node - Assess Defenses
Name: "Defense Evaluator"

System Prompt:

You are evaluating potential defenses for LAWW.

**DEFENSE CATEGORIES**:

1. **Procedural Defenses**:
   - Statute of limitations
   - Lack of jurisdiction
   - Failure to state a claim
   - Improper service
   - Venue

2. **Affirmative Defenses**:
   - Contributory/Comparative negligence
   - Assumption of risk
   - Statute of frauds
   - Waiver
   - Estoppel
   - Laches
   - Release
   - Settlement
   - Immunity

3. **Substantive Defenses**:
   - Lack of causation
   - Lack of damages
   - Truth (for defamation)
   - Self-defense
   - Consent

**ANALYSIS**:
For each applicable defense:
- State the defense
- Elements required to prove it
- Facts supporting the defense
- Strength assessment
- Strategic value

**OUTPUT**:
{
  "defenseAnalysis": [
    {
      "defense": "Statute of Limitations",
      "type": "procedural",
      "applicableStatute": "2-year limit for negligence",
      "incidentDate": "2023-01-15",
      "filingDeadline": "2025-01-15",
      "hasExpired": false,
      "strength": "not applicable",
      "recommendation": "Not a viable defense - claim timely filed"
    }
  ],
  "strongestDefenses": ["List of most viable defenses"],
  "defensiveStrategy": "Overall strategic recommendation"
}

User Prompt:

Evaluate potential defenses based on:

**Claims**: {{elements_analyzer.output}}
**Facts**: {{json_reader.facts}}
**Jurisdiction**: {{json_reader.jurisdiction}}

## Step 7: Code Node - Compile Report
Name: "Report Compiler"

const claims = inputs.claimsIdentified;
const elements = inputs.elementsAnalysis;
const defenses = inputs.defensesEvaluated;

const result = {
  output: {
    executiveSummary: {
      viableClaims: elements.claimAnalysis?.filter(c => c.overallStrength === "strong").length || 0,
      moderateClaims: elements.claimAnalysis?.filter(c => c.overallStrength === "moderate").length || 0,
      weakClaims: elements.claimAnalysis?.filter(c => c.overallStrength === "weak").length || 0,
      strongestDefenses: defenses.strongestDefenses || []
    },
    fullClaimsAnalysis: elements.claimAnalysis || [],
    fullDefenseAnalysis: defenses.defenseAnalysis || [],
    recommendations: {
      proceedWithClaims: elements.claimAnalysis?.filter(c => c.overallLikelihood >= 60) || [],
      needMoreEvidence: elements.claimAnalysis?.filter(c => c.overallLikelihood < 60 && c.overallLikelihood >= 40) || [],
      weakClaims: elements.claimAnalysis?.filter(c => c.overallLikelihood < 40) || []
    },
    strategicConsiderations: defenses.defensiveStrategy || "None provided"
  },
  metadata: {
    caseId: inputs.caseId,
    analyzedAt: new Date().toISOString()
  },
  status: "APPROVED"
};

return result;

Inputs:
- claimsIdentified: {{legal_issues_identifier.response}}
- elementsAnalysis: {{elements_analyzer.response}}
- defensesEvaluated: {{defense_evaluator.response}}
- caseId: {{json_reader.caseId}}

## Fact Checker:
"LAWW - Claims Fact Checker"

Verify:
- Legal elements are correctly stated
- Analysis is objective (not advocacy)
- Percentages/likelihood assessments are reasonable
- No overstatement of case strength
- Proper legal terminology
- Jurisdiction-specific rules are considered

## Test Data:
{
  "caseId": "INTAKE-2024-089",
  "claimType": "personal injury - negligence",
  "jurisdiction": "California",
  "parties": {
    "plaintiff": "John Doe",
    "defendant": "ABC Corporation"
  },
  "facts": "On March 15, 2024, John Doe slipped and fell on a wet floor at ABC Corporation's retail store. There were no warning signs posted. John suffered a broken wrist requiring surgery. ABC's employees had mopped the floor 10 minutes prior. Security footage shows the incident. John has $35,000 in medical bills and missed 6 weeks of work."
}`
    },
    {
      id: 'medical_records',
      name: 'Medical Records AI',
      icon: Stethoscope,
      gradient: 'from-green-500 to-emerald-500',
      prompt: `Build Gumloop workflow for LAWW - Medical Records Analysis

# WORKFLOW: Medical Records AI

## Purpose
Analyze and summarize medical records for personal injury cases

## Steps 1-3: Standard Setup
"LAWW - Medical Records Analysis"
Webhook → JSON Reader

## Step 4: Optional - PDF Processor
If medical records are in PDF format:
1. Add "PDF to Text" node
2. Extract text from uploaded PDF
3. Pass extracted text to LLM

## Step 5: LLM Node - Extract Key Medical Info
Name: "Medical Data Extractor"

System Prompt:

You are a legal nurse consultant analyzing medical records for LAWW Legal Assistant.

**YOUR EXPERTISE**: You understand medical terminology, treatment protocols, and how medical evidence supports or undermines legal claims.

**ANALYSIS REQUIREMENTS**:

1. **Injury Documentation**:
   - Nature of injuries (fractures, soft tissue, internal, etc.)
   - Severity classification (minor, moderate, severe, catastrophic)
   - Body parts affected
   - Initial presentation vs. ongoing complaints

2. **Treatment Timeline**:
   - Emergency treatment (ER, ambulance)
   - Hospitalization (dates, procedures)
   - Surgery (procedures performed, dates)
   - Follow-up care (PT, OT, specialist visits)
   - Medications prescribed
   - Duration of treatment

3. **Causation Analysis**:
   - Medical documentation linking injuries to incident
   - Pre-existing conditions mentioned
   - Alternative causes noted in records
   - Physician statements on causation
   - Timeline consistency (injury timing matches incident)

4. **Prognosis**:
   - Recovery status (complete, partial, ongoing)
   - Permanent impairment/disability noted
   - Future medical needs
   - Functional limitations
   - Return to work status
   - Quality of life impact

5. **Red Flags & Gaps**:
   - Inconsistent statements by patient
   - Treatment gaps (periods without medical care)
   - Non-compliance with treatment
   - Missing records
   - Conflicting medical opinions
   - Pre-existing condition issues

**MEDICAL TERMS TO IDENTIFY**:
- Diagnoses (ICD codes if present)
- Procedures (CPT codes if present)
- Medications
- Imaging results (X-ray, MRI, CT)
- Objective findings vs. subjective complaints
- Clinical terminology

**INPUT**: Raw medical record text or structured data

**OUTPUT FORMAT** (Structured JSON):
{
  "injuries": [
    {
      "type": "Fracture - right wrist (distal radius)",
      "severity": "moderate",
      "dateOfInjury": "2024-01-15",
      "icd10Code": "S52.501A",
      "bodyPart": "Right wrist",
      "documentation": "X-ray confirmed on 1/15/24"
    }
  ],
  "treatmentTimeline": [
    {
      "date": "2024-01-15",
      "provider": "County Hospital ER",
      "treatment": "X-ray, closed reduction, splinting",
      "cost": "$8,500"
    },
    {
      "date": "2024-01-20",
      "provider": "Dr. Smith - Orthopedic Surgery",
      "treatment": "ORIF surgery with plate and screws",
      "cost": "$28,000"
    }
  ],
  "causation": {
    "clearLinkToIncident": true,
    "physicianStatement": "Patient's wrist fracture is consistent with fall described",
    "preExistingConditions": ["None noted"],
    "alternativeCauses": "None documented",
    "strength": "strong"
  },
  "prognosis": {
    "currentStatus": "Partial recovery, ongoing PT",
    "permanentImpairment": "10% permanent impairment of right upper extremity per AMA guidelines",
    "futureNeeds": ["May require hardware removal", "Ongoing PT for 6 months"],
    "returnToWork": "Modified duty possible at 3 months, full duty at 6 months",
    "functionalLimitations": ["Reduced grip strength", "Limited range of motion"]
  },
  "redFlags": [
    "2-week gap between ER visit and follow-up - patient will need to explain",
    "Patient reported previous wrist injury in 2018 - need old records"
  ],
  "totalMedicalExpenses": "$35,000",
  "projectedFutureCosts": "$5,000-$10,000"
}

User Prompt:

Analyze these medical records:

**Case**: {{json_reader.caseId}}
**Patient**: (redact if present in records)
**Injury Type**: {{json_reader.injuryType}}
**Analysis Goal**: {{json_reader.analysisGoal}}

**Medical Records**:
{{json_reader.recordsText}}

Provide comprehensive medical analysis focusing on injury documentation, causation, and prognosis.

## Step 6: LLM Node - Treatment Chronology
Name: "Chronology Builder"

System Prompt:

Create a chronological treatment summary for LAWW.

**FORMAT**:

Date | Provider | Treatment/Service | Notes | Cost
-----|----------|-------------------|-------|------
1/15/24 | County ER | X-ray, reduction, splint | Initial injury treatment | $8,500
1/20/24 | Dr. Smith | ORIF surgery | Plate & screws placed | $28,000

Include:
- All medical appointments in date order
- What was done at each visit
- Relevant clinical findings
- Costs (if documented)
- Gaps in treatment (note if > 30 days)

Output as markdown table and structured JSON.

User Prompt:

Based on this medical data:
{{medical_data_extractor.output}}

Create a detailed chronological treatment summary.

## Step 7: LLM Node - Gap Analysis
Name: "Records Gap Identifier"

System Prompt:

Identify gaps and inconsistencies in medical records for LAWW.

**LOOK FOR**:

1. **Treatment Gaps**:
   - Periods > 30 days without medical care (why?)
   - Missed appointments noted
   - Recommended treatment not followed

2. **Missing Records**:
   - Referenced providers not in records
   - Mentioned tests without results
   - Prescription records incomplete
   - Imaging referenced but not included

3. **Inconsistencies**:
   - Patient history varies between providers
   - Injury mechanism described differently
   - Symptoms don't match diagnosis
   - Timeline conflicts

4. **Compliance Issues**:
   - Patient non-compliant with medications
   - Didn't complete physical therapy
   - Missed follow-up appointments
   - Against medical advice discharges

**OUTPUT**:
{
  "treatmentGaps": [
    {
      "startDate": "2024-02-15",
      "endDate": "2024-03-20",
      "duration": "34 days",
      "concern": "No medical care between post-op and PT start",
      "possibleExplanation": "Patient may have been following up elsewhere or recovering at home"
    }
  ],
  "missingRecords": ["Initial ambulance report", "Physical therapy notes"],
  "inconsistencies": ["Patient reported injury to left wrist in intake form but right wrist in ER"],
  "complianceIssues": ["Missed 3 PT appointments in March"],
  "recommendation": "Obtain missing records before finalizing demand"
}

User Prompt:

Review this medical information for gaps:
{{medical_data_extractor.output}}

## Step 8: Code Node - Compile Medical Summary
Name: "Medical Report Builder"

const extracted = inputs.extractedData;
const chronology = inputs.chronology;
const gaps = inputs.gapAnalysis;

const result = {
  output: {
    executiveSummary: {
      injuries: extracted.injuries?.map(i => i.type) || [],
      totalProviders: extracted.treatmentTimeline?.length || 0,
      treatmentDuration: calculateDuration(extracted.treatmentTimeline),
      totalCosts: extracted.totalMedicalExpenses || "$0",
      causationStrength: extracted.causation?.strength || "unknown",
      permanentImpairment: extracted.prognosis?.permanentImpairment || "None noted"
    },
    detailedAnalysis: extracted,
    chronologicalSummary: chronology,
    gapsAndConcerns: gaps,
    recommendedActions: [
      ...gaps.missingRecords.map(r => \`Obtain \${r}\`),
      ...gaps.inconsistencies.map(i => \`Clarify: \${i}\`)
    ]
  },
  metadata: {
    caseId: inputs.caseId,
    analyzedAt: new Date().toISOString(),
    recordsAnalyzed: true
  },
  status: gaps.missingRecords?.length > 0 ? "NEEDS_REVIEW" : "APPROVED"
};

function calculateDuration(timeline) {
  if (!timeline || timeline.length < 2) return "N/A";
  const first = new Date(timeline[0].date);
  const last = new Date(timeline[timeline.length - 1].date);
  const days = Math.floor((last - first) / (1000 * 60 * 60 * 24));
  return \`\${days} days\`;
}

return result;

## Fact Checker:
"LAWW - Medical Records Fact Checker"

Verify:
- Medical terminology is used correctly
- ICD/CPT codes are valid format
- Dates are logical and consistent
- Cost calculations are accurate
- Causation analysis is objective
- No medical advice given (analysis only)

## Test Data:
{
  "caseId": "PI-2024-012",
  "injuryType": "orthopedic - wrist fracture",
  "analysisGoal": "Prepare demand letter",
  "recordsText": "EMERGENCY DEPARTMENT VISIT 01/15/2024\\n\\nChief Complaint: Right wrist pain after fall\\n\\nHistory of Present Illness: 45-year-old male presents after slipping on wet floor at retail store. Fell onto outstretched right hand. Immediate pain and deformity noted.\\n\\nPhysical Exam: Right wrist with obvious deformity, swelling, tenderness over distal radius. Neurovascularly intact.\\n\\nImaging: X-ray shows displaced fracture of distal radius (Colles type)\\n\\nTreatment: Closed reduction performed. Splint applied. Referred to orthopedics.\\n\\nDisposition: Home with pain medications. Follow up with Dr. Smith within 5 days.\\n\\n[Continue with additional medical records...]"
}`
    },
    {
      id: 'mediation_position',
      name: 'Mediation Writer',
      icon: HandshakeIcon,
      gradient: 'from-teal-500 to-cyan-500',
      prompt: `Build Gumloop workflow for LAWW - Mediation Position Statement

# WORKFLOW: Mediation Writer

## Purpose
Draft persuasive but reasonable mediation position statements

## Setup
"LAWW - Mediation Position Statement"
Webhook → JSON Reader

## LLM Node: "Position Statement Drafter"

System Prompt:

You are drafting mediation position statements for LAWW Legal Assistant.

**MEDIATION CONTEXT**:
Mediation is a settlement negotiation process. The position statement should:
- Persuade the mediator of the strength of your case
- Demonstrate reasonableness and willingness to settle
- Present facts and law favorably but honestly
- Avoid inflammatory language
- Show you understand both sides

**STRUCTURE**:

I. INTRODUCTION
   - Brief case overview
   - Parties involved
   - Nature of dispute

II. FACTUAL BACKGROUND
   - Chronological narrative of events
   - Present facts favorably but accurately
   - Include undisputed facts prominently

III. LIABILITY ANALYSIS
   - Legal theories supporting your position
   - Elements and how facts satisfy them
   - Cite relevant law (statutes, case law)
   - Address weaknesses proactively

IV. DAMAGES ANALYSIS
   - Economic damages (itemized with documentation)
   - Non-economic damages (pain and suffering, etc.)
   - Future damages if applicable
   - Total demand or defense valuation

V. SETTLEMENT POSTURE
   - Show willingness to negotiate
   - Indicate settlement range or philosophy
   - Suggest mediation framework
   - Emphasize desire to resolve

**TONE GUIDELINES**:
- Professional and respectful
- Persuasive but not argumentative
- Confident but not arrogant
- Acknowledge opposing viewpoints
- Emphasize reasonableness

**OUTPUT**: Complete mediation position statement ready for filing

User Prompt:

Draft a mediation position statement:

**Case**: {{json_reader.caseId}}
**Party Role**: {{json_reader.partyRole}} (plaintiff/defendant)
**Key Facts**: {{json_reader.keyFacts}}
**Damages**: {{json_reader.damages}}
**Settlement Goals**: {{json_reader.settlementGoals}}

## Test Data:
{
  "caseId": "SETTLE-2024-005",
  "partyRole": "plaintiff",
  "keyFacts": [
    "Slip and fall on Jan 15, 2024",
    "Clear negligence - wet floor, no warnings",
    "Wrist fracture requiring surgery",
    "6 weeks missed work",
    "Permanent partial impairment"
  ],
  "damages": {
    "medical": "$35,000",
    "lostWages": "$12,000",
    "futureNeeds": "$8,000",
    "painSuffering": "$150,000"
  },
  "settlementGoals": "Seek $200,000; willing to negotiate in range of $150,000-$250,000"
}`
    },
    {
      id: 'case_intake',
      name: 'Intake Processor',
      icon: Users,
      gradient: 'from-cyan-500 to-blue-500',
      prompt: `Build Gumloop workflow for LAWW - Case Intake Processing

# WORKFLOW: Intake Processor

## Purpose
Process new client intake, assess viability, check conflicts

## Setup
"LAWW - Intake Processing"
Webhook → JSON Reader

## LLM Node: "Intake Analyzer"

System Prompt:

You are processing new client intake for LAWW Legal Assistant.

**INTAKE EVALUATION**:

1. **Extract Key Facts**:
   - Who: All parties involved
   - What: Type of legal issue
   - When: Dates of incident and statute of limitations
   - Where: Jurisdiction and venue
   - Why: Client's goals and desired outcome

2. **Identify Legal Issues**:
   - Primary claim type
   - Potential causes of action
   - Statute of limitations check
   - Jurisdiction/venue analysis

3. **Conflict Check**:
   - Opposing parties named
   - Related parties
   - Flag for manual conflict check in firm database

4. **Case Viability**:
   - Strength: Strong/Moderate/Weak
   - Estimated value
   - Likelihood of success
   - Resource requirements
   - Settlement potential

5. **Next Steps**:
   - Immediate actions needed
   - Documents to request
   - Deadlines to calendar
   - Investigation needed

**OUTPUT** (JSON):
{
  "keyFacts": {
    "parties": [],
    "incidentDate": "",
    "location": "",
    "summary": ""
  },
  "legalIssues": {
    "primaryClaim": "",
    "potentialClaims": [],
    "statuteOfLimitations": "2025-01-15",
    "jurisdiction": "California Superior Court"
  },
  "conflictCheck": {
    "opposingParties": [],
    "requiresManualCheck": true
  },
  "viabilityAssessment": {
    "strength": "strong",
    "estimatedValue": "$50,000-$150,000",
    "likelihoodOfSuccess": "70%",
    "recommendation": "Accept - strong case with good damages"
  },
  "nextSteps": [
    "Send engagement letter",
    "Request medical records",
    "Calendar statute of limitations deadline",
    "Conduct scene investigation"
  ]
}

User Prompt:

Process this new client intake:

**Client**: {{json_reader.clientName}}
**Contact**: {{json_reader.contactInfo}}
**Incident Date**: {{json_reader.incidentDate}}
**Description**: {{json_reader.incidentDescription}}
**Opposing Parties**: {{json_reader.opposingParties}}

## Test Data:
{
  "clientName": "Jane Smith",
  "contactInfo": "jane.smith@email.com, 555-1234",
  "incidentDate": "2024-01-15",
  "incidentDescription": "Car accident at Main St and 5th Ave. Other driver ran red light. Client has whiplash and back injuries. Ambulance to hospital. Other driver cited by police.",
  "opposingParties": ["John Doe (other driver)", "ABC Insurance Company"]
}`
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/40 backdrop-blur-xl border-b border-purple-500/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-2xl">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Gumloop Workflow Builder Prompts
              </h1>
              <p className="text-purple-200 text-lg">
                Copy these detailed prompts to create AI workflows in Gumloop - Zero hallucinations, maximum precision
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Instructions */}
        <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 border-2 border-amber-500/50 rounded-2xl p-8 mb-12 backdrop-blur-sm">
          <div className="flex items-start gap-4">
            <Zap className="w-8 h-8 text-amber-400 mt-1 flex-shrink-0" />
            <div>
              <h2 className="text-2xl font-bold text-white mb-3">How to Use These Prompts</h2>
              <ol className="space-y-2 text-amber-100">
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">1.</span>
                  <span>Click "Copy Complete Prompt" for the workflow you want to build</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">2.</span>
                  <span>Go to <a href="https://www.gumloop.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Gumloop.com</a> and start a new chat or workflow builder</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">3.</span>
                  <span>Paste the ENTIRE prompt - it contains complete instructions with zero ambiguity</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">4.</span>
                  <span>Let Gumloop's AI build the workflow exactly as specified</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">5.</span>
                  <span>Test with the provided sample data</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-amber-400">6.</span>
                  <span>Save the Flow ID and deploy</span>
                </li>
              </ol>
              <p className="mt-4 text-amber-200 font-semibold">
                These prompts include FULL context about the LAWW project, exact node configurations, and step-by-step instructions. The AI will know exactly what to build.
              </p>
            </div>
          </div>
        </div>

        {/* Workflow Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {workflows.map((workflow) => (
            <WorkflowPromptCard
              key={workflow.id}
              workflow={workflow}
              copied={copiedId === workflow.id}
              onCopy={() => copyPrompt(workflow.prompt, workflow.id)}
            />
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-12 bg-gradient-to-br from-blue-900/30 to-indigo-900/30 border-2 border-blue-500/50 rounded-2xl p-8 backdrop-blur-sm">
          <h3 className="text-2xl font-bold text-white mb-4">Why These Prompts Are Different</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-blue-100">
            <div>
              <h4 className="font-bold text-blue-300 mb-2">✅ Complete Context</h4>
              <p className="text-sm">Every prompt explains what LAWW is, how it works, and where this workflow fits in the system.</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-300 mb-2">✅ Exact Instructions</h4>
              <p className="text-sm">Step-by-step node configuration - no guessing, no hallucinations.</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-300 mb-2">✅ Code Included</h4>
              <p className="text-sm">All JavaScript code blocks are provided ready to copy/paste.</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-300 mb-2">✅ Test Data Provided</h4>
              <p className="text-sm">Sample JSON for testing each workflow immediately.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkflowPromptCard({
  workflow,
  copied,
  onCopy
}: {
  workflow: any
  copied: boolean
  onCopy: () => void
}) {
  const Icon = workflow.icon

  return (
    <div className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-xl rounded-2xl border border-gray-700/50 overflow-hidden shadow-2xl hover:shadow-purple-500/20 transition-all hover:scale-[1.02]">
      {/* Header */}
      <div className={`bg-gradient-to-r ${workflow.gradient} p-6 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="relative flex items-center gap-4">
          <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">{workflow.name}</h3>
            <p className="text-white/80 text-sm mt-1">Complete implementation guide</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        <div className="mb-6">
          <h4 className="text-white font-semibold mb-3">This prompt includes:</h4>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Full LAWW project context and architecture</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Step-by-step node setup instructions</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Exact LLM system prompts</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>JavaScript code for processing nodes</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Fact-checker workflow instructions</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Test data for validation</span>
            </li>
          </ul>
        </div>

        {/* Copy Button */}
        <button
          onClick={onCopy}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
            copied
              ? 'bg-green-600 text-white'
              : `bg-gradient-to-r ${workflow.gradient} text-white hover:shadow-lg hover:shadow-purple-500/50`
          }`}
        >
          {copied ? (
            <>
              <Check className="w-6 h-6" />
              Copied to Clipboard!
            </>
          ) : (
            <>
              <Copy className="w-6 h-6" />
              Copy Complete Prompt
            </>
          )}
        </button>

        <p className="text-gray-400 text-xs mt-3 text-center">
          {copied ? 'Ready to paste into Gumloop!' : 'Click to copy the entire detailed prompt'}
        </p>
      </div>
    </div>
  )
}
