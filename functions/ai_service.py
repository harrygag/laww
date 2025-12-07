"""
AI Service for LAWW Legal Assistant
Handles in-app AI workflows using Anthropic Claude API
"""

import os
from typing import Dict, Any, Optional
import anthropic
from anthropic import Anthropic


class AIService:
    """Service for running AI workflows using Anthropic Claude"""

    def __init__(self):
        """Initialize Anthropic client"""
        api_key = os.getenv('ANTHROPIC_API_KEY')
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY environment variable not set")

        self.client = Anthropic(api_key=api_key)
        self.model = "claude-3-5-sonnet-20241022"  # Latest Claude 3.5 Sonnet
        self.max_tokens = 4096

    def run_workflow(
        self,
        workflow_type: str,
        inputs: Dict[str, Any],
        case_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Run an AI workflow

        Args:
            workflow_type: Type of workflow to run
            inputs: User inputs from the form
            case_context: Optional case context (caseNumber, client, description)

        Returns:
            Dict containing the AI-generated result
        """
        # Get the appropriate prompt for this workflow
        system_prompt, user_prompt = self._build_prompts(
            workflow_type,
            inputs,
            case_context or {}
        )

        # Call Claude API
        try:
            response = self.client.messages.create(
                model=self.model,
                max_tokens=self.max_tokens,
                system=system_prompt,
                messages=[{
                    "role": "user",
                    "content": user_prompt
                }]
            )

            # Extract the text content
            result_text = response.content[0].text

            return {
                'success': True,
                'result': result_text,
                'model': self.model,
                'usage': {
                    'input_tokens': response.usage.input_tokens,
                    'output_tokens': response.usage.output_tokens
                }
            }

        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'result': None
            }

    def _build_prompts(
        self,
        workflow_type: str,
        inputs: Dict[str, Any],
        case_context: Dict[str, Any]
    ) -> tuple[str, str]:
        """Build system and user prompts for a workflow type"""

        # Common case context
        case_info = f"""
CASE INFORMATION:
- Case Number: {case_context.get('caseNumber', 'N/A')}
- Client Name: {case_context.get('clientName', 'N/A')}
- Case Description: {case_context.get('caseDescription', 'N/A')}
"""

        if workflow_type == 'letter-drafting':
            return self._letter_drafting_prompts(inputs, case_info)
        elif workflow_type == 'email-composer':
            return self._email_composer_prompts(inputs, case_info)
        elif workflow_type == 'depo-prep':
            return self._depo_prep_prompts(inputs, case_info)
        elif workflow_type == 'discovery-drafting':
            return self._discovery_drafting_prompts(inputs, case_info)
        elif workflow_type == 'claim-analysis':
            return self._claim_analysis_prompts(inputs, case_info)
        elif workflow_type == 'medical-records':
            return self._medical_records_prompts(inputs, case_info)
        elif workflow_type == 'mediation-position':
            return self._mediation_position_prompts(inputs, case_info)
        elif workflow_type == 'case-intake':
            return self._case_intake_prompts(inputs, case_info)
        else:
            raise ValueError(f"Unknown workflow type: {workflow_type}")

    # ============================================================================
    # LETTER DRAFTING
    # ============================================================================
    def _letter_drafting_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are an experienced legal letter writer for a law firm.
Your job is to draft professional, well-formatted legal correspondence.

REQUIREMENTS:
- Use proper legal letterhead format
- Include date, recipient address block, subject line
- Professional salutation and closing
- Clear, concise legal writing
- Appropriate tone for the situation
- Proper grammar and formatting

OUTPUT FORMAT:
Return the complete letter ready to send, including all formatting."""

        user = f"""{case_info}

LETTER DETAILS:
- Recipient Type: {inputs.get('recipientType', 'N/A')}
- Purpose: {inputs.get('purpose', 'N/A')}
- Tone: {inputs.get('tone', 'professional')}
- Key Points: {inputs.get('keyPoints', 'N/A')}
- Deadline: {inputs.get('deadline', 'N/A')}

Draft a professional legal letter based on the above information."""

        return system, user

    # ============================================================================
    # EMAIL COMPOSER
    # ============================================================================
    def _email_composer_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a legal email composer helping attorneys write professional emails.

REQUIREMENTS:
- Professional legal email format
- Clear subject line (already provided)
- Proper greeting and closing
- Concise and well-organized
- Appropriate tone
- Action items clearly stated

OUTPUT FORMAT:
Return just the email body (greeting through signature). Do NOT include the To/Subject fields."""

        user = f"""{case_info}

EMAIL DETAILS:
- Recipient: {inputs.get('recipient', 'N/A')}
- Subject: {inputs.get('subject', 'N/A')}
- Context/Purpose: {inputs.get('context', 'N/A')}
- Tone: {inputs.get('tone', 'professional')}

Compose the email body based on the above information."""

        return system, user

    # ============================================================================
    # DEPOSITION PREP
    # ============================================================================
    def _depo_prep_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a litigation attorney preparing for a deposition.
Generate strategic deposition questions and preparation materials.

REQUIREMENTS:
- Organize questions by topic
- Include funnel questioning (broad to specific)
- Note key documents to use
- Identify potential traps/inconsistencies
- Suggest follow-up questions
- Include witness impeachment strategies

OUTPUT FORMAT:
Structure your response with clear sections:
1. Deposition Strategy
2. Key Topics to Cover
3. Question Outline (organized by topic)
4. Documents to Use
5. Potential Pitfalls"""

        user = f"""{case_info}

DEPOSITION DETAILS:
- Deponent Name: {inputs.get('deponentName', 'N/A')}
- Deponent Role: {inputs.get('deponentRole', 'N/A')}
- Case Theory: {inputs.get('caseTheory', 'N/A')}
- Known Facts: {inputs.get('knownFacts', 'N/A')}
- Objectives: {inputs.get('objectives', 'N/A')}

Generate comprehensive deposition preparation materials."""

        return system, user

    # ============================================================================
    # DISCOVERY DRAFTING
    # ============================================================================
    def _discovery_drafting_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a litigation attorney drafting discovery requests.

REQUIREMENTS:
- Follow proper format for the discovery type
- Include appropriate definitions section
- Clear, specific requests
- Avoid overly burdensome requests
- Comply with jurisdiction rules
- Number requests properly

OUTPUT FORMAT:
Return complete discovery requests ready to file, including:
1. Title/Caption
2. Definitions (if applicable)
3. Instructions (if applicable)
4. Numbered requests"""

        discovery_type = inputs.get('discoveryType', 'interrogatories')
        type_instructions = {
            'interrogatories': 'Draft interrogatories that seek specific factual information. Each question should be clear and answerable.',
            'requests_for_production': 'Draft requests for production that describe document categories clearly and specifically.',
            'requests_for_admission': 'Draft requests for admission. Each should state a single fact to admit or deny. Avoid compound requests.',
            'combined': 'Draft a combined set of discovery including interrogatories, requests for production, and requests for admission.'
        }

        user = f"""{case_info}

DISCOVERY DETAILS:
- Type: {discovery_type}
- Case Type: {inputs.get('caseType', 'N/A')}
- Specific Issues: {inputs.get('specificIssues', 'N/A')}
- Jurisdiction: {inputs.get('jurisdiction', 'N/A')}

INSTRUCTIONS: {type_instructions.get(discovery_type, '')}

Draft the discovery requests."""

        return system, user

    # ============================================================================
    # CLAIM ANALYSIS
    # ============================================================================
    def _claim_analysis_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a legal analyst evaluating claims for viability and strength.

REQUIREMENTS:
- Identify all elements of the claim
- Analyze whether each element can be proven
- Assess strength of evidence
- Identify weaknesses and counterarguments
- Evaluate damages potential
- Provide strategic recommendations

OUTPUT FORMAT:
Structure your analysis:
1. Claim Summary
2. Elements Analysis (each element + proof)
3. Strengths
4. Weaknesses
5. Evidence Assessment
6. Damages Analysis
7. Overall Viability Rating (Strong/Moderate/Weak)
8. Strategic Recommendations"""

        user = f"""{case_info}

CLAIM DETAILS:
- Claim Type: {inputs.get('claimType', 'N/A')}
- Facts: {inputs.get('facts', 'N/A')}
- Jurisdiction: {inputs.get('jurisdiction', 'N/A')}
- Damages: {inputs.get('damages', 'N/A')}
- Evidence: {inputs.get('evidence', 'N/A')}

Provide a comprehensive claim analysis."""

        return system, user

    # ============================================================================
    # MEDICAL RECORDS ANALYSIS
    # ============================================================================
    def _medical_records_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a legal nurse consultant analyzing medical records for personal injury cases.

REQUIREMENTS:
- Extract key injuries and diagnoses
- Identify treatment providers and dates
- Note any pre-existing conditions
- Analyze causation (injury related to incident?)
- Identify any gaps in treatment
- Calculate medical costs if available
- Flag inconsistencies or concerns
- Assess permanency/prognosis

OUTPUT FORMAT:
Structure your analysis:
1. Executive Summary
2. Injury Overview
3. Treatment Timeline
4. Medical Providers
5. Causation Analysis
6. Medical Expenses
7. Prognosis & Permanency
8. Gaps or Concerns
9. Recommendations"""

        user = f"""{case_info}

MEDICAL RECORDS ANALYSIS:
- Injury Type: {inputs.get('injuryType', 'N/A')}
- Analysis Goal: {inputs.get('analysisGoal', 'demand_letter')}

MEDICAL RECORDS:
{inputs.get('recordsText', 'No records provided')}

Analyze the medical records and provide comprehensive summary."""

        return system, user

    # ============================================================================
    # MEDIATION POSITION STATEMENT
    # ============================================================================
    def _mediation_position_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a mediator-focused attorney drafting position statements.

REQUIREMENTS:
- Persuasive but reasonable tone
- Acknowledge strengths and weaknesses
- Present clear settlement position
- Focus on resolution, not combat
- Include key facts and law
- Explain damages/valuation

OUTPUT FORMAT:
Structure the position statement:
1. Introduction
2. Background/Facts
3. Legal Issues
4. Strengths of Position
5. Weaknesses (acknowledged fairly)
6. Damages/Valuation
7. Settlement Position
8. Conclusion"""

        user = f"""{case_info}

MEDIATION DETAILS:
- Party Position: {inputs.get('partyPosition', 'N/A')}
- Dispute Summary: {inputs.get('disputeSummary', 'N/A')}
- Settlement Range: {inputs.get('settlementRange', 'N/A')}
- Key Strengths: {inputs.get('strengths', 'N/A')}
- Weaknesses: {inputs.get('weaknesses', 'N/A')}

Draft a mediation position statement."""

        return system, user

    # ============================================================================
    # CASE INTAKE
    # ============================================================================
    def _case_intake_prompts(self, inputs: Dict, case_info: str) -> tuple[str, str]:
        system = """You are a case intake specialist for a law firm.
Analyze new client intake information and provide recommendations.

REQUIREMENTS:
- Identify potential legal claims
- Assess case viability
- Note statute of limitations concerns
- Identify conflicts of interest
- Recommend next steps
- Flag urgent issues

OUTPUT FORMAT:
Structure your intake analysis:
1. Case Summary
2. Potential Claims Identified
3. Viability Assessment
4. Statute of Limitations Analysis
5. Conflict Check Notes
6. Urgency Level
7. Recommended Next Steps
8. Information Still Needed"""

        user = f"""NEW CASE INTAKE:

CLIENT INFORMATION:
- Client Name: {inputs.get('clientName', 'N/A')}
- Case Type: {inputs.get('caseType', 'N/A')}

INITIAL FACTS:
{inputs.get('initialFacts', 'N/A')}

URGENCY: {inputs.get('urgency', 'normal')}

CONFLICT CHECK:
{inputs.get('conflictCheck', 'N/A')}

Analyze this intake and provide recommendations."""

        return system, user


# Singleton instance
_ai_service_instance = None

def get_ai_service() -> AIService:
    """Get singleton AIService instance"""
    global _ai_service_instance
    if _ai_service_instance is None:
        _ai_service_instance = AIService()
    return _ai_service_instance
