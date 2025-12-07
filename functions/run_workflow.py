"""
Firebase Function: Run Legal Workflow
Main entry point for executing Gumloop workflows from Firebase
"""

import functions_framework
from firebase_admin import firestore, initialize_app
import json
import time
from datetime import datetime
from typing import Dict, Any, Optional
import traceback

# Import local modules
from gumloop import GumloopWrapper
from workflow_mapping import (
    get_flow_id,
    validate_workflow_type,
    get_workflow_metadata,
    validate_workflow_inputs
)
from ai_service import get_ai_service

# Workflows that use in-app AI (Anthropic Claude)
IN_APP_AI_WORKFLOWS = {
    'letter-drafting',
    'email-composer',
    'depo-prep',
    'discovery-drafting',
    'claim-analysis',
    'medical-records',
    'mediation-position',
    'case-intake'
}

# Workflows that use Gumloop (complex integrations)
GUMLOOP_WORKFLOWS = {
    'calendar-scheduling',  # Requires Outlook API integration
}

# Initialize Firebase Admin SDK
try:
    initialize_app()
except ValueError:
    # Already initialized
    pass


@functions_framework.http
def run_legal_workflow(request):
    """
    HTTP Cloud Function to run legal workflows via Gumloop

    POST /run-workflow
    Headers:
        Authorization: Bearer <firebase-auth-token>
        Content-Type: application/json

    Request Body:
        {
            "caseId": "case-123",
            "workflowType": "letter-drafting",
            "userId": "user-abc",
            "inputs": {
                "recipientType": "opposing_counsel",
                "purpose": "Settlement Demand",
                ...
            }
        }

    Response:
        Success (200):
        {
            "status": "success",
            "resultId": "result-xyz",
            "executionTime": 5234,
            "output": { ... },
            "factChecker": { ... }
        }

        Error (400/500):
        {
            "status": "error",
            "message": "Error description",
            "code": "ERROR_CODE"
        }
    """

    # Set CORS headers for the preflight request
    if request.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Max-Age': '3600'
        }
        return ('', 204, headers)

    # Set CORS headers for the main request
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    }

    try:
        # Validate request method
        if request.method != 'POST':
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'Only POST requests are allowed',
                    'code': 'METHOD_NOT_ALLOWED'
                }),
                405,
                headers
            )

        # Parse request body
        try:
            request_json = request.get_json(silent=True)
            if not request_json:
                return (
                    json.dumps({
                        'status': 'error',
                        'message': 'Request body must be valid JSON',
                        'code': 'INVALID_JSON'
                    }),
                    400,
                    headers
                )
        except Exception as e:
            return (
                json.dumps({
                    'status': 'error',
                    'message': f'Failed to parse JSON: {str(e)}',
                    'code': 'INVALID_JSON'
                }),
                400,
                headers
            )

        # Extract and validate required fields
        case_id = request_json.get('caseId')
        workflow_type = request_json.get('workflowType')
        user_id = request_json.get('userId')
        inputs = request_json.get('inputs', {})

        # Validate required fields
        if not case_id:
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'caseId is required',
                    'code': 'MISSING_CASE_ID'
                }),
                400,
                headers
            )

        if not workflow_type:
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'workflowType is required',
                    'code': 'MISSING_WORKFLOW_TYPE'
                }),
                400,
                headers
            )

        if not user_id:
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'userId is required',
                    'code': 'MISSING_USER_ID'
                }),
                400,
                headers
            )

        # Validate workflow type
        if not validate_workflow_type(workflow_type):
            return (
                json.dumps({
                    'status': 'error',
                    'message': f'Invalid workflow type: {workflow_type}',
                    'code': 'INVALID_WORKFLOW_TYPE'
                }),
                400,
                headers
            )

        # Validate workflow inputs
        is_valid, error_message = validate_workflow_inputs(workflow_type, inputs)
        if not is_valid:
            return (
                json.dumps({
                    'status': 'error',
                    'message': error_message,
                    'code': 'INVALID_INPUTS'
                }),
                400,
                headers
            )

        # Get workflow metadata
        metadata = get_workflow_metadata(workflow_type)

        # Determine execution method (in-app AI vs Gumloop)
        start_time = time.time()
        flow_id = None
        execution_method = 'unknown'

        try:
            if workflow_type in IN_APP_AI_WORKFLOWS:
                # Use in-app Anthropic Claude
                execution_method = 'anthropic'
                ai_service = get_ai_service()

                # Extract case context
                case_context = {
                    'caseNumber': inputs.get('caseNumber', ''),
                    'clientName': inputs.get('clientName', ''),
                    'caseDescription': inputs.get('caseDescription', '')
                }

                # Run AI workflow
                ai_result = ai_service.run_workflow(
                    workflow_type,
                    inputs,
                    case_context
                )

                if not ai_result['success']:
                    raise Exception(ai_result.get('error', 'AI workflow failed'))

                # Format result to match Gumloop structure
                result = {
                    'output': {
                        'result': ai_result['result'],
                        'model': ai_result['model'],
                        'usage': ai_result['usage']
                    },
                    'status': 'APPROVED',
                    'factChecker': {},
                    'executionId': f'ai-{int(time.time())}'
                }

            elif workflow_type in GUMLOOP_WORKFLOWS:
                # Use Gumloop for complex integrations
                execution_method = 'gumloop'

                # Initialize Gumloop client
                try:
                    gumloop = GumloopWrapper()
                except ValueError as e:
                    return (
                        json.dumps({
                            'status': 'error',
                            'message': f'Gumloop initialization failed: {str(e)}',
                            'code': 'GUMLOOP_CONFIG_ERROR'
                        }),
                        500,
                        headers
                    )

                # Get flow ID for workflow type
                flow_id = get_flow_id(workflow_type)
                if not flow_id:
                    return (
                        json.dumps({
                            'status': 'error',
                            'message': f'No flow ID mapped for workflow type: {workflow_type}',
                            'code': 'FLOW_ID_NOT_FOUND'
                        }),
                        500,
                        headers
                    )

                # Run Gumloop workflow
                result = gumloop.run_flow(flow_id, inputs)

            else:
                return (
                    json.dumps({
                        'status': 'error',
                        'message': f'No execution method configured for workflow: {workflow_type}',
                        'code': 'EXECUTION_METHOD_NOT_FOUND'
                    }),
                    500,
                    headers
                )

            execution_time = int((time.time() - start_time) * 1000)

        except TimeoutError as e:
            return (
                json.dumps({
                    'status': 'error',
                    'message': str(e),
                    'code': 'WORKFLOW_TIMEOUT'
                }),
                504,
                headers
            )
        except Exception as e:
            return (
                json.dumps({
                    'status': 'error',
                    'message': f'Workflow execution failed: {str(e)}',
                    'code': 'WORKFLOW_EXECUTION_ERROR',
                    'details': traceback.format_exc()
                }),
                500,
                headers
            )

        # Prepare workflow result for Firestore
        # Use the "laww" database instead of default
        db = firestore.client(database_id='laww')
        workflow_result = {
            'userId': user_id,
            'caseId': case_id,
            'workflowType': workflow_type,
            'workflowName': metadata.get('name', workflow_type) if metadata else workflow_type,
            'inputs': inputs,
            'output': result.get('output', {}),
            'status': result.get('status', 'UNKNOWN'),
            'factChecker': result.get('factChecker', {}),
            'executionTime': execution_time,
            'executionId': result.get('executionId', ''),
            'flowId': flow_id,
            'executionMethod': execution_method,  # 'anthropic' or 'gumloop'
            'createdAt': firestore.SERVER_TIMESTAMP,
            'metadata': {
                'category': metadata.get('category') if metadata else None,
                'estimatedTime': metadata.get('estimated_time_ms') if metadata else None,
                'version': '1.0.0'
            }
        }

        # Save to Firestore
        try:
            doc_ref = db.collection('workflowResults').add(workflow_result)
            result_id = doc_ref[1].id
        except Exception as e:
            # Log error but don't fail the request
            print(f"Failed to save to Firestore: {str(e)}")
            result_id = None

        # Prepare success response
        response_data = {
            'status': 'success',
            'resultId': result_id,
            'executionTime': execution_time,
            'output': result.get('output', {}),
            'workflowStatus': result.get('status', 'UNKNOWN'),
            'factChecker': result.get('factChecker', {}),
            'metadata': {
                'workflowType': workflow_type,
                'workflowName': metadata.get('name') if metadata else None,
                'caseId': case_id,
                'timestamp': datetime.utcnow().isoformat()
            }
        }

        return (json.dumps(response_data), 200, headers)

    except Exception as e:
        # Catch-all error handler
        error_response = {
            'status': 'error',
            'message': f'Unexpected error: {str(e)}',
            'code': 'INTERNAL_SERVER_ERROR',
            'details': traceback.format_exc()
        }
        return (json.dumps(error_response), 500, headers)


@functions_framework.http
def list_workflows(request):
    """
    HTTP Cloud Function to list available workflows

    GET /list-workflows

    Response:
        {
            "status": "success",
            "workflows": [
                {
                    "type": "letter-drafting",
                    "name": "Letter Drafting",
                    "description": "...",
                    "category": "document-generation",
                    "requiredInputs": [...],
                    "optionalInputs": [...]
                },
                ...
            ]
        }
    """
    from workflow_mapping import WORKFLOW_METADATA, list_all_workflows

    headers = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    }

    if request.method == 'OPTIONS':
        headers['Access-Control-Allow-Methods'] = 'GET'
        headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return ('', 204, headers)

    try:
        workflow_types = list_all_workflows()
        workflows = []

        for workflow_type in workflow_types:
            metadata = get_workflow_metadata(workflow_type)
            if metadata:
                workflows.append({
                    'type': workflow_type,
                    'name': metadata.get('name'),
                    'description': metadata.get('description'),
                    'category': metadata.get('category'),
                    'requiredInputs': metadata.get('required_inputs', []),
                    'optionalInputs': metadata.get('optional_inputs', []),
                    'estimatedTimeMs': metadata.get('estimated_time_ms')
                })

        response = {
            'status': 'success',
            'count': len(workflows),
            'workflows': workflows
        }

        return (json.dumps(response), 200, headers)

    except Exception as e:
        error_response = {
            'status': 'error',
            'message': str(e),
            'code': 'INTERNAL_SERVER_ERROR'
        }
        return (json.dumps(error_response), 500, headers)


@functions_framework.http
def get_workflow_result(request):
    """
    HTTP Cloud Function to retrieve a workflow result by ID

    GET /get-workflow-result?resultId=<id>

    Response:
        {
            "status": "success",
            "result": { ... }
        }
    """
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    }

    if request.method == 'OPTIONS':
        headers['Access-Control-Allow-Methods'] = 'GET'
        headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return ('', 204, headers)

    try:
        result_id = request.args.get('resultId')
        if not result_id:
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'resultId parameter is required',
                    'code': 'MISSING_RESULT_ID'
                }),
                400,
                headers
            )

        db = firestore.client(database_id='laww')
        doc_ref = db.collection('workflowResults').document(result_id)
        doc = doc_ref.get()

        if not doc.exists:
            return (
                json.dumps({
                    'status': 'error',
                    'message': 'Workflow result not found',
                    'code': 'RESULT_NOT_FOUND'
                }),
                404,
                headers
            )

        response = {
            'status': 'success',
            'resultId': result_id,
            'result': doc.to_dict()
        }

        return (json.dumps(response), 200, headers)

    except Exception as e:
        error_response = {
            'status': 'error',
            'message': str(e),
            'code': 'INTERNAL_SERVER_ERROR'
        }
        return (json.dumps(error_response), 500, headers)
