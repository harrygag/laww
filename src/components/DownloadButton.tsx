import { useState } from 'react';
import { Workflow, Prompt } from '../types/workflow';

interface DownloadButtonProps {
  workflow: Workflow;
  prompts: Prompt[];
}

/**
 * DownloadButton Component
 * Handles downloading workflow JSON files with prompts and metadata
 */
export default function DownloadButton({ workflow, prompts }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const formatDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDownload = () => {
    setIsDownloading(true);

    try {
      // Create download package
      const downloadData = {
        workflow: {
          id: workflow.id,
          name: workflow.name,
          group: workflow.group,
          description: workflow.description,
          version: workflow.version,
          updated: workflow.updated,
          inputs: workflow.inputs,
          outputs: workflow.outputs
        },
        prompts: prompts.map(p => ({
          id: p.id,
          type: p.type,
          name: p.name,
          description: p.description,
          content: p.content
        })),
        samplePayload: workflow.samplePayload,
        metadata: {
          downloadedAt: new Date().toISOString(),
          downloadedBy: 'Law Firm AI Assistant',
          version: workflow.version
        }
      };

      // Convert to JSON
      const jsonString = JSON.stringify(downloadData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `${workflow.id}_v${workflow.version}_${formatDate()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setTimeout(() => setIsDownloading(false), 1000);
    } catch (error) {
      console.error('Download failed:', error);
      setIsDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isDownloading}
      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
    >
      {isDownloading ? (
        <>
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Downloading...</span>
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Download Workflow</span>
        </>
      )}
    </button>
  );
}
