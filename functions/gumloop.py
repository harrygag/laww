"""
Gumloop Client Wrapper for LAWW Legal Assistant
Handles integration with Gumloop API for running legal workflows
"""

from gumloop import GumloopClient
import os
from typing import Dict, Any, Optional
import time


class GumloopWrapper:
    """
    Wrapper class for Gumloop API client
    Provides simplified interface for running legal workflows
    """

    def __init__(self):
        """
        Initialize Gumloop client with credentials from environment variables

        Environment Variables Required:
        - GUMLOOP_API_KEY: API key from Gumloop dashboard
        - GUMLOOP_USER_ID: User ID from Gumloop dashboard
        - GUMLOOP_PROJECT_ID: Project/Workspace ID (optional)
        """
        api_key = os.getenv('GUMLOOP_API_KEY')
        user_id = os.getenv('GUMLOOP_USER_ID')
        project_id = os.getenv('GUMLOOP_PROJECT_ID', '')

        if not api_key:
            raise ValueError("GUMLOOP_API_KEY environment variable is required")
        if not user_id:
            raise ValueError("GUMLOOP_USER_ID environment variable is required")

        self.client = GumloopClient(
            api_key=api_key,
            user_id=user_id,
            project_id=project_id
        )

    def run_flow(
        self,
        flow_id: str,
        inputs: Dict[str, Any],
        timeout: int = 300
    ) -> Dict[str, Any]:
        """
        Run a Gumloop flow and return results

        Args:
            flow_id: The ID of the Gumloop flow to run
            inputs: Dictionary of input parameters for the flow
            timeout: Maximum execution time in seconds (default: 300)

        Returns:
            Dictionary containing:
            - output: The flow's output data
            - status: Execution status (APPROVED, REJECTED, etc.)
            - factChecker: Fact checking results if available
            - executionId: Unique execution ID
            - executionTime: Time taken to execute in ms

        Raises:
            TimeoutError: If execution exceeds timeout
            Exception: If flow execution fails
        """
        try:
            start_time = time.time()

            # Run the flow
            result = self.client.run_flow(
                flow_id=flow_id,
                inputs=inputs
            )

            execution_time_ms = int((time.time() - start_time) * 1000)

            # Check if execution timed out
            if execution_time_ms > (timeout * 1000):
                raise TimeoutError(
                    f"Flow execution exceeded timeout of {timeout} seconds"
                )

            # Format response
            response = {
                'output': result.get('output', {}),
                'status': result.get('status', 'UNKNOWN'),
                'factChecker': result.get('factChecker', {}),
                'executionId': result.get('executionId', ''),
                'executionTime': execution_time_ms,
                'metadata': {
                    'flowId': flow_id,
                    'timestamp': int(time.time()),
                    'inputs': inputs
                }
            }

            return response

        except TimeoutError:
            raise
        except Exception as e:
            # Log and re-raise with context
            error_msg = f"Failed to run Gumloop flow {flow_id}: {str(e)}"
            raise Exception(error_msg) from e

    def validate_flow_exists(self, flow_id: str) -> bool:
        """
        Validate that a flow ID exists in the Gumloop workspace

        Args:
            flow_id: The flow ID to validate

        Returns:
            True if flow exists, False otherwise
        """
        try:
            # Attempt to get flow metadata
            # Note: This method may need to be adjusted based on actual Gumloop SDK
            flows = self.client.list_flows()
            return any(flow.get('id') == flow_id for flow in flows)
        except Exception:
            return False

    def get_flow_metadata(self, flow_id: str) -> Optional[Dict[str, Any]]:
        """
        Get metadata about a specific flow

        Args:
            flow_id: The flow ID to get metadata for

        Returns:
            Dictionary with flow metadata or None if not found
        """
        try:
            flows = self.client.list_flows()
            for flow in flows:
                if flow.get('id') == flow_id:
                    return {
                        'id': flow.get('id'),
                        'name': flow.get('name'),
                        'description': flow.get('description'),
                        'version': flow.get('version'),
                        'lastModified': flow.get('lastModified')
                    }
            return None
        except Exception as e:
            print(f"Error getting flow metadata: {str(e)}")
            return None
