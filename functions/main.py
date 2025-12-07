"""
Firebase Functions Entry Point
Main module for Cloud Functions deployment
"""

# Import all HTTP functions from run_workflow
from run_workflow import run_legal_workflow, list_workflows, get_workflow_result

# Export functions for Firebase deployment
__all__ = [
    'run_legal_workflow',
    'list_workflows',
    'get_workflow_result'
]
