import { useState, useEffect } from 'react';
import { Workflow, Prompt, WorkflowsData, PromptsData, FilterGroup, SortOption } from '../types/workflow';
import WorkflowCard from '../components/WorkflowCard';
import FilterSidebar from '../components/FilterSidebar';
import PromptViewer from '../components/PromptViewer';
import GumloopIntegration from '../components/GumloopIntegration';
import WebhookSetup from '../components/WebhookSetup';

/**
 * WorkflowLibrary Page
 * Browse, view, and use Gumloop workflows with prompts
 */
export default function WorkflowLibrary() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [selectedGroup, setSelectedGroup] = useState<FilterGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('name');

  // Modal state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [webhookSetupOpen, setWebhookSetupOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Load workflows metadata
        const workflowsResponse = await fetch('/n8n-workflows/workflows-metadata.json');
        if (!workflowsResponse.ok) throw new Error('Failed to load workflows metadata');
        const workflowsData: WorkflowsData = await workflowsResponse.json();

        // Load prompts
        const promptsResponse = await fetch('/n8n-workflows/prompts.json');
        if (!promptsResponse.ok) throw new Error('Failed to load prompts');
        const promptsData: PromptsData = await promptsResponse.json();

        setWorkflows(workflowsData.workflows);
        setPrompts(promptsData.prompts);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter and sort workflows
  const getFilteredWorkflows = (): Workflow[] => {
    let filtered = workflows;

    // Filter by group
    if (selectedGroup !== 'all') {
      filtered = filtered.filter(w => w.group === selectedGroup);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(w =>
        w.name?.toLowerCase().includes(query) ||
        w.description?.toLowerCase().includes(query) ||
        w.group?.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'date':
          return (new Date(b.updated || 0).getTime()) - (new Date(a.updated || 0).getTime());
        case 'group':
          return (a.group || '').localeCompare(b.group || '');
        default:
          return 0;
      }
    });

    return filtered;
  };

  const handleClearFilters = () => {
    setSelectedGroup('all');
    setSearchQuery('');
    setSortOption('name');
  };

  const handlePreview = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setViewerOpen(true);
  };

  const handleWebhookSetup = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setWebhookSetupOpen(true);
  };

  const getWorkflowPrompts = (workflowId: string): Prompt[] => {
    return prompts.filter(p => p.workflowId === workflowId);
  };

  const filteredWorkflows = getFilteredWorkflows();

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="h-96 bg-gray-200 rounded"></div>
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="h-80 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Error Loading Workflows</h3>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-4 mb-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Gumloop Workflow Library</h1>
              <p className="mt-1 text-sm text-purple-100">
                Browse and integrate AI-powered legal automation workflows
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Gumloop Integration Status */}
        <div className="mb-6">
          <GumloopIntegration />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Hidden on mobile, shown on desktop */}
          <div className="hidden lg:block">
            <FilterSidebar
              selectedGroup={selectedGroup}
              onGroupChange={setSelectedGroup}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortOption={sortOption}
              onSortChange={setSortOption}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Mobile Filters - Shown on mobile only */}
          <div className="lg:hidden">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search workflows..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Workflow Grid */}
          <div className="lg:col-span-3">
            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing {filteredWorkflows.length} of {workflows.length} workflows
              </p>
              {(selectedGroup !== 'all' || searchQuery) && (
                <button
                  onClick={handleClearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Workflows Grid */}
            {filteredWorkflows.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No workflows found</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Try adjusting your filters or search query
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredWorkflows.map((workflow) => {
                  const workflowPrompts = getWorkflowPrompts(workflow.id);
                  return (
                    <div key={workflow.id}>
                      <WorkflowCard
                        workflow={workflow}
                        promptCount={workflowPrompts.length}
                        onPreview={() => handlePreview(workflow)}
                        onWebhookSetup={() => handleWebhookSetup(workflow)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Prompt Viewer Modal */}
      {selectedWorkflow && (
        <>
          <PromptViewer
            prompts={getWorkflowPrompts(selectedWorkflow.id)}
            isOpen={viewerOpen}
            onClose={() => setViewerOpen(false)}
            workflowName={selectedWorkflow.name || 'Workflow'}
            gumloopWorkflowId={selectedWorkflow.gumloopWorkflowId}
          />

          <WebhookSetup
            workflow={selectedWorkflow}
            isOpen={webhookSetupOpen}
            onClose={() => setWebhookSetupOpen(false)}
          />
        </>
      )}
    </div>
  );
}
