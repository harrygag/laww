"""
Workflow Type to Gumloop Flow ID Mapping
Maps legal workflow types to their corresponding Gumloop flow IDs
"""

from typing import Dict, List, Optional


# Main workflow mapping dictionary
# Maps workflow type strings to Gumloop flow IDs
# Update these flow IDs after creating workflows in Gumloop (GGG-14)
WORKFLOW_MAPPING: Dict[str, str] = {
    # Letter drafting workflow
    'letter-drafting': 'flow_letter_drafting_001',

    # Calendar and scheduling workflow
    'calendar-scheduling': 'flow_calendar_scheduling_002',

    # Email composer workflow
    'email-composer': 'flow_email_composer_003',

    # Deposition preparation workflow
    'depo-prep': 'flow_depo_prep_004',

    # Discovery drafting workflow
    'discovery-drafting': 'flow_discovery_drafting_005',

    # Claim analysis workflow
    'claim-analysis': 'flow_claim_analysis_006',

    # Medical records review workflow
    'medical-records': 'flow_medical_records_007',

    # Mediation position statement workflow
    'mediation-position': 'flow_mediation_position_008',

    # Case intake workflow
    'case-intake': 'flow_case_intake_009',
}


# Workflow metadata for validation and documentation
WORKFLOW_METADATA: Dict[str, Dict[str, any]] = {
    'letter-drafting': {
        'name': 'Letter Drafting',
        'description': 'Generate professional legal letters to various recipients',
        'required_inputs': ['recipientType', 'purpose'],
        'optional_inputs': ['caseContext', 'tone', 'deadline'],
        'category': 'document-generation',
        'estimated_time_ms': 5000
    },
    'calendar-scheduling': {
        'name': 'Calendar Scheduling',
        'description': 'Schedule court dates, deadlines, and appointments',
        'required_inputs': ['eventType', 'date'],
        'optional_inputs': ['description', 'participants', 'location'],
        'category': 'scheduling',
        'estimated_time_ms': 3000
    },
    'email-composer': {
        'name': 'Email Composer',
        'description': 'Compose professional legal emails',
        'required_inputs': ['recipient', 'subject'],
        'optional_inputs': ['context', 'tone', 'attachments'],
        'category': 'communication',
        'estimated_time_ms': 4000
    },
    'depo-prep': {
        'name': 'Deposition Preparation',
        'description': 'Prepare deposition questions and strategies',
        'required_inputs': ['deponentName', 'deponentRole'],
        'optional_inputs': ['caseTheory', 'knownFacts', 'objectives'],
        'category': 'litigation',
        'estimated_time_ms': 8000
    },
    'discovery-drafting': {
        'name': 'Discovery Drafting',
        'description': 'Draft discovery requests and responses',
        'required_inputs': ['discoveryType', 'caseType'],
        'optional_inputs': ['specificIssues', 'jurisdiction', 'deadlines'],
        'category': 'litigation',
        'estimated_time_ms': 7000
    },
    'claim-analysis': {
        'name': 'Claim Analysis',
        'description': 'Analyze legal claims and assess strength',
        'required_inputs': ['claimType', 'facts'],
        'optional_inputs': ['jurisdiction', 'damages', 'evidence'],
        'category': 'analysis',
        'estimated_time_ms': 10000
    },
    'medical-records': {
        'name': 'Medical Records Review',
        'description': 'Review and summarize medical records',
        'required_inputs': ['recordType'],
        'optional_inputs': ['specificInjuries', 'timeline', 'providers'],
        'category': 'analysis',
        'estimated_time_ms': 12000
    },
    'mediation-position': {
        'name': 'Mediation Position Statement',
        'description': 'Draft mediation position statements',
        'required_inputs': ['partyPosition', 'disputeSummary'],
        'optional_inputs': ['settlementRange', 'strengths', 'weaknesses'],
        'category': 'document-generation',
        'estimated_time_ms': 9000
    },
    'case-intake': {
        'name': 'Case Intake',
        'description': 'Process new case intake and initial assessment',
        'required_inputs': ['clientName', 'caseType'],
        'optional_inputs': ['initialFacts', 'urgency', 'conflictCheck'],
        'category': 'case-management',
        'estimated_time_ms': 6000
    }
}


def get_flow_id(workflow_type: str) -> Optional[str]:
    """
    Get the Gumloop flow ID for a given workflow type

    Args:
        workflow_type: The workflow type string

    Returns:
        Flow ID string or None if not found
    """
    return WORKFLOW_MAPPING.get(workflow_type)


def validate_workflow_type(workflow_type: str) -> bool:
    """
    Validate that a workflow type exists

    Args:
        workflow_type: The workflow type to validate

    Returns:
        True if valid, False otherwise
    """
    return workflow_type in WORKFLOW_MAPPING


def get_workflow_metadata(workflow_type: str) -> Optional[Dict[str, any]]:
    """
    Get metadata for a specific workflow type

    Args:
        workflow_type: The workflow type

    Returns:
        Metadata dictionary or None if not found
    """
    return WORKFLOW_METADATA.get(workflow_type)


def list_all_workflows() -> List[str]:
    """
    Get a list of all available workflow types

    Returns:
        List of workflow type strings
    """
    return list(WORKFLOW_MAPPING.keys())


def get_workflows_by_category(category: str) -> List[str]:
    """
    Get all workflows in a specific category

    Args:
        category: The category to filter by

    Returns:
        List of workflow types in that category
    """
    return [
        workflow_type
        for workflow_type, metadata in WORKFLOW_METADATA.items()
        if metadata.get('category') == category
    ]


def validate_workflow_inputs(
    workflow_type: str,
    inputs: Dict[str, any]
) -> tuple[bool, Optional[str]]:
    """
    Validate that required inputs are provided for a workflow

    Args:
        workflow_type: The workflow type
        inputs: Dictionary of input parameters

    Returns:
        Tuple of (is_valid, error_message)
    """
    metadata = get_workflow_metadata(workflow_type)
    if not metadata:
        return False, f"Unknown workflow type: {workflow_type}"

    required_inputs = metadata.get('required_inputs', [])
    missing_inputs = [
        field for field in required_inputs
        if field not in inputs or inputs[field] is None
    ]

    if missing_inputs:
        return False, f"Missing required inputs: {', '.join(missing_inputs)}"

    return True, None


# Category definitions
WORKFLOW_CATEGORIES = {
    'document-generation': 'Document Generation',
    'scheduling': 'Scheduling & Calendar',
    'communication': 'Communication',
    'litigation': 'Litigation Support',
    'analysis': 'Legal Analysis',
    'case-management': 'Case Management'
}


def get_category_name(category_key: str) -> Optional[str]:
    """
    Get the display name for a workflow category

    Args:
        category_key: The category key

    Returns:
        Category display name or None if not found
    """
    return WORKFLOW_CATEGORIES.get(category_key)
