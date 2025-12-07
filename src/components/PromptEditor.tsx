import { useState } from 'react';
import { Prompt } from '../types/workflow';

interface PromptEditorProps {
  prompt: Prompt;
  isOpen: boolean;
  onClose: () => void;
  onSave: (editedContent: string) => void;
}

/**
 * PromptEditor Component
 * Allows basic editing of prompts before download
 */
export default function PromptEditor({ prompt, isOpen, onClose, onSave }: PromptEditorProps) {
  const [editedContent, setEditedContent] = useState(prompt.content);
  const [showVariables, setShowVariables] = useState(false);

  if (!isOpen) return null;

  // Extract variables from prompt content
  const extractVariables = (content: string): string[] => {
    const matches = content.match(/\{\{[\w.]+\}\}/g);
    return matches ? [...new Set(matches)] : [];
  };

  const variables = extractVariables(prompt.content);

  const handleInsertVariable = (variable: string) => {
    setEditedContent(prev => prev + '\n' + variable);
  };

  const handleSave = () => {
    onSave(editedContent);
    onClose();
  };

  const handleCancel = () => {
    setEditedContent(prompt.content);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="editor-title" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={handleCancel} />

        {/* Modal Container */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900" id="editor-title">
                  Edit Prompt
                </h3>
                <p className="text-sm text-gray-600 mt-1">{prompt.name}</p>
              </div>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {/* Variable Helper */}
            <div className="mb-4">
              <button
                onClick={() => setShowVariables(!showVariables)}
                className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-700"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{showVariables ? 'Hide' : 'Show'} Available Variables</span>
              </button>

              {showVariables && (
                <div className="mt-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-gray-700 mb-2">Click to insert:</p>
                  <div className="flex flex-wrap gap-2">
                    {variables.map((variable, index) => (
                      <button
                        key={index}
                        onClick={() => handleInsertVariable(variable)}
                        className="px-3 py-1 bg-white border border-blue-300 text-blue-700 text-xs rounded-md hover:bg-blue-100 transition-colors"
                      >
                        {variable}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Text Editor */}
            <div className="mb-4">
              <label htmlFor="prompt-editor" className="block text-sm font-medium text-gray-700 mb-2">
                Prompt Content
              </label>
              <textarea
                id="prompt-editor"
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={15}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors font-mono text-sm"
                placeholder="Edit your prompt here..."
              />
            </div>

            {/* Live Preview */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Preview</h4>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 max-h-48 overflow-y-auto">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">{editedContent}</pre>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
            <button
              onClick={handleCancel}
              className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
