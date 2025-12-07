"""
Test Script for Workflow Validation
Tests all 9 legal workflows with sample data
"""

import json
import time
from typing import Dict, List, Any
import sys

# Test payloads for each workflow type
TEST_PAYLOADS: Dict[str, Dict[str, Any]] = {
    'letter-drafting': {
        'caseId': 'test-case-001',
        'workflowType': 'letter-drafting',
        'userId': 'test-user',
        'inputs': {
            'recipientType': 'opposing_counsel',
            'purpose': 'Settlement Demand',
            'caseContext': 'Personal injury case involving car accident',
            'tone': 'professional',
            'deadline': '2025-12-15'
        }
    },
    'calendar-scheduling': {
        'caseId': 'test-case-002',
        'workflowType': 'calendar-scheduling',
        'userId': 'test-user',
        'inputs': {
            'eventType': 'court_hearing',
            'date': '2025-12-20',
            'description': 'Motion hearing for summary judgment',
            'participants': ['Attorney Smith', 'Judge Johnson'],
            'location': 'Superior Court, Courtroom 3'
        }
    },
    'email-composer': {
        'caseId': 'test-case-003',
        'workflowType': 'email-composer',
        'userId': 'test-user',
        'inputs': {
            'recipient': 'opposing.counsel@lawfirm.com',
            'subject': 'Discovery Extension Request',
            'context': 'Need 30 day extension for discovery responses',
            'tone': 'professional',
            'attachments': []
        }
    },
    'depo-prep': {
        'caseId': 'test-case-004',
        'workflowType': 'depo-prep',
        'userId': 'test-user',
        'inputs': {
            'deponentName': 'Dr. Sarah Johnson',
            'deponentRole': 'treating_physician',
            'caseTheory': 'Medical malpractice - failure to diagnose',
            'knownFacts': ['Patient presented with symptoms on 3/15', 'Initial diagnosis was incorrect'],
            'objectives': ['Establish standard of care', 'Document diagnosis timeline']
        }
    },
    'discovery-drafting': {
        'caseId': 'test-case-005',
        'workflowType': 'discovery-drafting',
        'userId': 'test-user',
        'inputs': {
            'discoveryType': 'interrogatories',
            'caseType': 'employment_discrimination',
            'specificIssues': ['Discriminatory hiring practices', 'Hostile work environment'],
            'jurisdiction': 'California',
            'deadlines': '30 days'
        }
    },
    'claim-analysis': {
        'caseId': 'test-case-006',
        'workflowType': 'claim-analysis',
        'userId': 'test-user',
        'inputs': {
            'claimType': 'breach_of_contract',
            'facts': 'Defendant failed to deliver goods as specified in written contract dated 1/1/2025',
            'jurisdiction': 'New York',
            'damages': 'Estimated $250,000 in lost profits',
            'evidence': ['Written contract', 'Email correspondence', 'Invoice records']
        }
    },
    'medical-records': {
        'caseId': 'test-case-007',
        'workflowType': 'medical-records',
        'userId': 'test-user',
        'inputs': {
            'recordType': 'hospital_records',
            'specificInjuries': ['Traumatic brain injury', 'Fractured ribs'],
            'timeline': '3/1/2025 - 4/15/2025',
            'providers': ['County General Hospital', 'Dr. Martinez']
        }
    },
    'mediation-position': {
        'caseId': 'test-case-008',
        'workflowType': 'mediation-position',
        'userId': 'test-user',
        'inputs': {
            'partyPosition': 'plaintiff',
            'disputeSummary': 'Property damage dispute arising from construction defects',
            'settlementRange': '$100,000 - $150,000',
            'strengths': ['Clear evidence of defects', 'Expert testimony', 'Building code violations'],
            'weaknesses': ['Contributory negligence possible', 'Damage amount disputed']
        }
    },
    'case-intake': {
        'caseId': 'test-case-009',
        'workflowType': 'case-intake',
        'userId': 'test-user',
        'inputs': {
            'clientName': 'John Smith',
            'caseType': 'personal_injury',
            'initialFacts': 'Slip and fall at grocery store on 11/15/2025. Client sustained back injury.',
            'urgency': 'medium',
            'conflictCheck': 'completed'
        }
    }
}


def print_header(text: str):
    """Print formatted section header"""
    print("\n" + "=" * 80)
    print(f"  {text}")
    print("=" * 80)


def print_subheader(text: str):
    """Print formatted subsection header"""
    print("\n" + "-" * 80)
    print(f"  {text}")
    print("-" * 80)


def print_test_payload(workflow_type: str, payload: Dict[str, Any]):
    """Print test payload in formatted JSON"""
    print(f"\nWorkflow Type: {workflow_type}")
    print(f"Payload:")
    print(json.dumps(payload, indent=2))


def validate_payload_structure(payload: Dict[str, Any]) -> tuple[bool, str]:
    """
    Validate that a test payload has the required structure

    Returns:
        Tuple of (is_valid, error_message)
    """
    required_fields = ['caseId', 'workflowType', 'userId', 'inputs']

    for field in required_fields:
        if field not in payload:
            return False, f"Missing required field: {field}"

    if not isinstance(payload['inputs'], dict):
        return False, "inputs must be a dictionary"

    return True, ""


def run_workflow_validation_tests():
    """
    Run validation tests for all workflow payloads
    Does not actually call the API, just validates structure
    """
    print_header("WORKFLOW PAYLOAD VALIDATION TESTS")

    results = {
        'total': 0,
        'passed': 0,
        'failed': 0,
        'details': []
    }

    for workflow_type, payload in TEST_PAYLOADS.items():
        results['total'] += 1

        print_subheader(f"Testing: {workflow_type}")

        # Validate payload structure
        is_valid, error_message = validate_payload_structure(payload)

        if is_valid:
            results['passed'] += 1
            print(f"[PASS] Payload structure is valid")
            results['details'].append({
                'workflow': workflow_type,
                'status': 'PASSED',
                'message': 'Valid payload structure'
            })
        else:
            results['failed'] += 1
            print(f"[FAIL] {error_message}")
            results['details'].append({
                'workflow': workflow_type,
                'status': 'FAILED',
                'message': error_message
            })

        # Print the payload
        print_test_payload(workflow_type, payload)

    # Print summary
    print_header("VALIDATION TEST SUMMARY")
    print(f"Total Tests: {results['total']}")
    print(f"Passed: {results['passed']}")
    print(f"Failed: {results['failed']}")

    if results['failed'] > 0:
        print("\nFailed Tests:")
        for detail in results['details']:
            if detail['status'] == 'FAILED':
                print(f"  - {detail['workflow']}: {detail['message']}")

    return results


def generate_curl_commands():
    """Generate curl commands for testing each workflow"""
    print_header("CURL COMMANDS FOR TESTING")

    base_url = "https://YOUR-REGION-YOUR-PROJECT.cloudfunctions.net/run_legal_workflow"

    print(f"\nBase URL: {base_url}")
    print("\nReplace YOUR-REGION and YOUR-PROJECT with your actual values")

    for workflow_type, payload in TEST_PAYLOADS.items():
        print_subheader(f"Test {workflow_type}")

        curl_command = f"""curl -X POST {base_url} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR-FIREBASE-TOKEN" \\
  -d '{json.dumps(payload)}'"""

        print(curl_command)


def generate_postman_collection():
    """Generate a Postman collection JSON for all workflows"""
    print_header("POSTMAN COLLECTION")

    collection = {
        "info": {
            "name": "LAWW Legal Workflows - GGG-17",
            "description": "Test collection for all 9 legal workflows",
            "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
        },
        "item": []
    }

    base_url = "{{BASE_URL}}/run_legal_workflow"

    for workflow_type, payload in TEST_PAYLOADS.items():
        item = {
            "name": f"Test {workflow_type}",
            "request": {
                "method": "POST",
                "header": [
                    {
                        "key": "Content-Type",
                        "value": "application/json"
                    },
                    {
                        "key": "Authorization",
                        "value": "Bearer {{FIREBASE_TOKEN}}"
                    }
                ],
                "body": {
                    "mode": "raw",
                    "raw": json.dumps(payload, indent=2)
                },
                "url": {
                    "raw": base_url,
                    "host": ["{{BASE_URL}}"],
                    "path": ["run_legal_workflow"]
                }
            }
        }
        collection["item"].append(item)

    print(json.dumps(collection, indent=2))


def main():
    """Main test runner"""
    print_header("GGG-17 WORKFLOW TESTING SUITE")
    print("Legal Workflow Integration Tests")
    print("=" * 80)

    if len(sys.argv) > 1:
        mode = sys.argv[1]

        if mode == 'validate':
            run_workflow_validation_tests()
        elif mode == 'curl':
            generate_curl_commands()
        elif mode == 'postman':
            generate_postman_collection()
        else:
            print(f"Unknown mode: {mode}")
            print("\nUsage:")
            print("  python test_workflows.py validate   - Validate payload structures")
            print("  python test_workflows.py curl       - Generate curl commands")
            print("  python test_workflows.py postman    - Generate Postman collection")
    else:
        # Default: run validation tests
        run_workflow_validation_tests()


if __name__ == '__main__':
    main()
