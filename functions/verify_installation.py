"""
Installation Verification Script for GGG-17
Checks that all required files and configurations are in place
"""

import os
import sys
from pathlib import Path


def print_header(text):
    """Print formatted header"""
    print("\n" + "=" * 70)
    print(f"  {text}")
    print("=" * 70)


def print_check(description, status, details=""):
    """Print check result"""
    symbol = "[OK]" if status else "[FAIL]"
    print(f"{symbol} {description}")
    if details:
        print(f"     {details}")


def verify_files():
    """Verify all required files exist"""
    print_header("FILE VERIFICATION")

    required_files = [
        ('gumloop.py', 'Gumloop SDK wrapper'),
        ('workflow_mapping.py', 'Workflow mapping configuration'),
        ('run_workflow.py', 'Main Cloud Functions'),
        ('requirements.txt', 'Python dependencies'),
        ('test_workflows.py', 'Test suite'),
        ('README.md', 'Documentation'),
        ('.gitignore', 'Git ignore patterns')
    ]

    all_exist = True
    for filename, description in required_files:
        exists = os.path.exists(filename)
        all_exist = all_exist and exists
        print_check(f"{description} ({filename})", exists)

    return all_exist


def verify_dependencies():
    """Verify Python dependencies can be imported"""
    print_header("DEPENDENCY VERIFICATION")

    dependencies = [
        ('firebase_admin', 'Firebase Admin SDK'),
        ('functions_framework', 'Cloud Functions Framework'),
        ('requests', 'HTTP Requests Library')
    ]

    all_imported = True
    for module_name, description in dependencies:
        try:
            __import__(module_name)
            print_check(f"{description} ({module_name})", True)
        except ImportError as e:
            print_check(f"{description} ({module_name})", False, str(e))
            all_imported = False

    # Check for Gumloop (may not be installed yet)
    try:
        __import__('gumloop')
        print_check("Gumloop SDK (gumloop)", True)
    except ImportError:
        print_check(
            "Gumloop SDK (gumloop)",
            False,
            "Not yet installed - this is expected if SDK is not publicly available"
        )

    return all_imported


def verify_environment():
    """Verify environment variables are configured"""
    print_header("ENVIRONMENT VARIABLE VERIFICATION")

    env_vars = [
        ('GUMLOOP_API_KEY', 'Gumloop API Key'),
        ('GUMLOOP_USER_ID', 'Gumloop User ID'),
        ('GUMLOOP_PROJECT_ID', 'Gumloop Project ID')
    ]

    all_configured = True
    for var_name, description in env_vars:
        value = os.getenv(var_name)
        is_set = value is not None and value != ""
        all_configured = all_configured and is_set

        if is_set:
            masked_value = value[:8] + "..." if len(value) > 8 else "***"
            print_check(f"{description}", True, f"Set to: {masked_value}")
        else:
            print_check(
                f"{description}",
                False,
                f"{var_name} not set in environment"
            )

    return all_configured


def verify_workflow_mapping():
    """Verify workflow mapping is properly configured"""
    print_header("WORKFLOW MAPPING VERIFICATION")

    try:
        from workflow_mapping import (
            WORKFLOW_MAPPING,
            WORKFLOW_METADATA,
            list_all_workflows
        )

        # Check all 9 workflows are defined
        expected_workflows = [
            'letter-drafting',
            'calendar-scheduling',
            'email-composer',
            'depo-prep',
            'discovery-drafting',
            'claim-analysis',
            'medical-records',
            'mediation-position',
            'case-intake'
        ]

        all_workflows = list_all_workflows()
        all_defined = True

        for workflow in expected_workflows:
            exists = workflow in all_workflows
            all_defined = all_defined and exists
            flow_id = WORKFLOW_MAPPING.get(workflow, 'NOT FOUND')
            print_check(
                f"Workflow: {workflow}",
                exists,
                f"Flow ID: {flow_id}"
            )

        print(f"\nTotal workflows defined: {len(all_workflows)}/9")
        return all_defined

    except Exception as e:
        print_check("Import workflow_mapping", False, str(e))
        return False


def verify_firebase_config():
    """Verify firebase.json configuration"""
    print_header("FIREBASE CONFIGURATION VERIFICATION")

    firebase_json_path = Path('..') / 'firebase.json'

    if not firebase_json_path.exists():
        print_check("firebase.json exists", False, "File not found")
        return False

    try:
        import json
        with open(firebase_json_path, 'r') as f:
            config = json.load(f)

        # Check for functions configuration
        has_functions = 'functions' in config
        print_check("Functions configuration present", has_functions)

        if has_functions:
            if isinstance(config['functions'], list):
                functions_config = config['functions'][0]
            else:
                functions_config = config['functions']

            runtime = functions_config.get('runtime', '')
            is_python = runtime.startswith('python')
            print_check(
                f"Python runtime configured",
                is_python,
                f"Runtime: {runtime}"
            )

            return is_python
        else:
            return False

    except Exception as e:
        print_check("Parse firebase.json", False, str(e))
        return False


def verify_env_example():
    """Verify .env.example has Gumloop variables"""
    print_header("ENV EXAMPLE VERIFICATION")

    env_example_path = Path('..') / '.env.example'

    if not env_example_path.exists():
        print_check(".env.example exists", False, "File not found")
        return False

    try:
        with open(env_example_path, 'r') as f:
            content = f.read()

        required_vars = [
            'GUMLOOP_API_KEY',
            'GUMLOOP_USER_ID',
            'GUMLOOP_PROJECT_ID'
        ]

        all_present = True
        for var in required_vars:
            present = var in content
            all_present = all_present and present
            print_check(f"{var} in .env.example", present)

        return all_present

    except Exception as e:
        print_check("Read .env.example", False, str(e))
        return False


def run_verification():
    """Run all verification checks"""
    print_header("GGG-17 INSTALLATION VERIFICATION")
    print("Checking Gumloop Python SDK Integration")

    results = {
        'files': verify_files(),
        'dependencies': verify_dependencies(),
        'environment': verify_environment(),
        'workflow_mapping': verify_workflow_mapping(),
        'firebase_config': verify_firebase_config(),
        'env_example': verify_env_example()
    }

    # Print summary
    print_header("VERIFICATION SUMMARY")

    passed = sum(1 for v in results.values() if v)
    total = len(results)

    for check_name, status in results.items():
        print_check(check_name.replace('_', ' ').title(), status)

    print(f"\nOverall: {passed}/{total} checks passed")

    if passed == total:
        print("\n[SUCCESS] Installation verification complete!")
        print("You are ready to deploy to Firebase.")
        print("\nNext steps:")
        print("1. Complete GGG-14 (create workflows in Gumloop)")
        print("2. Update flow IDs in workflow_mapping.py")
        print("3. Run: firebase deploy --only functions")
        return 0
    else:
        print("\n[WARNING] Some checks failed.")
        print("Review the failures above and fix before deployment.")
        return 1


if __name__ == '__main__':
    sys.exit(run_verification())
