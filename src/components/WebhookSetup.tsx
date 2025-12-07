import { useState } from 'react';
import { Workflow } from '../types/workflow';

interface WebhookSetupProps {
  workflow: Workflow;
  isOpen: boolean;
  onClose: () => void;
}

type CodeLanguage = 'curl' | 'fetch' | 'axios';

/**
 * WebhookSetup Component
 * Shows how to call Gumloop workflows from the frontend with sample code
 */
export default function WebhookSetup({ workflow, isOpen, onClose }: WebhookSetupProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage>('fetch');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseUrl = process.env.REACT_APP_WEBHOOK_ENDPOINT || 'https://your-api.com';
  const webhookUrl = `${baseUrl}${workflow.webhookPath || '/webhook/workflow'}`;
  const apiKey = process.env.REACT_APP_GUMLOOP_API_KEY || 'YOUR_API_KEY';

  const handleCopy = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // Generate sample code for different languages
  const samplePayload = JSON.stringify(workflow.samplePayload, null, 2);

  const curlCode = `curl -X POST '${webhookUrl}' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer ${apiKey}' \\
  -d '${JSON.stringify(workflow.samplePayload)}'`;

  const fetchCode = `// Call Gumloop workflow using fetch
const callWorkflow = async () => {
  const response = await fetch('${webhookUrl}', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ${apiKey}'
    },
    body: JSON.stringify(${samplePayload})
  });

  if (!response.ok) {
    throw new Error(\`HTTP error! status: \${response.status}\`);
  }

  const result = await response.json();
  console.log('Workflow result:', result);
  return result;
};

// Usage
callWorkflow()
  .then(result => console.log('Success:', result))
  .catch(error => console.error('Error:', error));`;

  const axiosCode = `// Call Gumloop workflow using axios
import axios from 'axios';

const callWorkflow = async () => {
  try {
    const response = await axios.post(
      '${webhookUrl}',
      ${samplePayload},
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ${apiKey}'
        }
      }
    );

    console.log('Workflow result:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error calling workflow:', error);
    throw error;
  }
};

// Usage
callWorkflow();`;

  const codeExamples = {
    curl: curlCode,
    fetch: fetchCode,
    axios: axiosCode,
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose} />

        {/* Modal Container */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">{workflow.icon}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white" id="modal-title">
                    {workflow.name} - Webhook Setup
                  </h3>
                  <p className="text-sm text-purple-100">
                    How to call this workflow from your application
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-purple-100 transition-colors"
                aria-label="Close modal"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
            {/* Webhook Endpoint */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Webhook Endpoint
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={webhookUrl}
                  readOnly
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-mono text-gray-800"
                />
                <button
                  onClick={() => handleCopy(webhookUrl, 'endpoint')}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                  aria-label="Copy endpoint"
                >
                  {copiedSection === 'endpoint' ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm">Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Required Headers */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Required Headers</h4>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <code className="text-sm font-mono text-gray-800">Content-Type: application/json</code>
                </div>
                <div className="flex items-center justify-between">
                  <code className="text-sm font-mono text-gray-800">Authorization: Bearer YOUR_API_KEY</code>
                </div>
              </div>
            </div>

            {/* Sample Payload */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-gray-700">Sample Payload</h4>
                <button
                  onClick={() => handleCopy(samplePayload, 'payload')}
                  className="text-sm text-purple-600 hover:text-purple-700 flex items-center space-x-1"
                >
                  {copiedSection === 'payload' ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm text-green-400 font-mono">{samplePayload}</pre>
              </div>
            </div>

            {/* Code Examples */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Code Examples</h4>

              {/* Language Tabs */}
              <div className="flex space-x-2 mb-3 border-b border-gray-200">
                {(['curl', 'fetch', 'axios'] as CodeLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      selectedLanguage === lang
                        ? 'text-purple-600 border-b-2 border-purple-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {lang === 'curl' ? 'cURL' : lang === 'fetch' ? 'JavaScript (fetch)' : 'JavaScript (axios)'}
                  </button>
                ))}
              </div>

              {/* Code Block */}
              <div className="relative">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm text-gray-100 font-mono">{codeExamples[selectedLanguage]}</pre>
                </div>
                <button
                  onClick={() => handleCopy(codeExamples[selectedLanguage], 'code')}
                  className="absolute top-2 right-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded text-xs flex items-center space-x-1 transition-colors"
                >
                  {copiedSection === 'code' ? (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Expected Response */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Expected Response</h4>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-2">The workflow will return a JSON response with:</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {Object.entries(workflow.outputs).map(([key, description]) => (
                    <li key={key}>
                      <code className="text-purple-600 font-mono">{key}</code>: {String(description)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h5 className="text-sm font-medium text-blue-900 mb-1">Tips</h5>
                  <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                    <li>Always handle errors with try-catch blocks</li>
                    <li>Store your API key securely in environment variables</li>
                    <li>Test webhooks with sample payloads before production use</li>
                    <li>Monitor workflow execution in your Gumloop dashboard</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <a
              href={`https://gumloop.com/workflows/${workflow.gumloopWorkflowId || workflow.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>View in Gumloop</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
