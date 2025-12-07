import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../config/firebase'
import { useAuth } from '../hooks/useAuth'
import WorkflowModal from '../components/WorkflowModal'
import Toast from '../components/Toast'
import {
  ArrowLeft,
  Settings,
  Bot,
  FileText,
  Calendar,
  Mail,
  Gavel,
  FileSearch,
  Stethoscope,
  HandshakeIcon,
  Users,
  Play,
  CheckCircle,
  Clock,
  Download,
  Sparkles,
  Eye,
  Zap
} from 'lucide-react'

interface Case {
  id: string
  title: string
  caseNumber: string
  client: string
  description: string
  status: string
  themeColor: string
  outlookContacts?: string[]
}

interface WorkflowAgent {
  id: string
  name: string
  icon: any
  category: 'communication' | 'litigation' | 'case_management'
  description: string
  color: string
  gradient: string
}

// Map frontend workflow IDs to backend workflow types
const WORKFLOW_ID_MAP: Record<string, string> = {
  'letter_drafting': 'letter-drafting',
  'calendar_scheduling': 'calendar-scheduling',
  'email_composer': 'email-composer',
  'deposition_prep': 'depo-prep',
  'discovery_drafting': 'discovery-drafting',
  'claim_analysis': 'claim-analysis',
  'medical_records': 'medical-records',
  'mediation_position': 'mediation-position',
  'case_intake': 'case-intake'
}

const WORKFLOW_AGENTS: WorkflowAgent[] = [
  {
    id: 'letter_drafting',
    name: 'Letter Drafter',
    icon: FileText,
    category: 'communication',
    description: 'Draft professional legal correspondence',
    color: 'blue',
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'calendar_scheduling',
    name: 'Calendar Pro',
    icon: Calendar,
    category: 'communication',
    description: 'Schedule depositions, hearings & deadlines',
    color: 'purple',
    gradient: 'from-purple-500 to-pink-500'
  },
  {
    id: 'email_composer',
    name: 'Email Assistant',
    icon: Mail,
    category: 'communication',
    description: 'Compose professional legal emails',
    color: 'indigo',
    gradient: 'from-indigo-500 to-blue-500'
  },
  {
    id: 'deposition_prep',
    name: 'Deposition Expert',
    icon: Gavel,
    category: 'litigation',
    description: 'Generate deposition prep materials',
    color: 'red',
    gradient: 'from-red-500 to-orange-500'
  },
  {
    id: 'discovery_drafting',
    name: 'Discovery Drafter',
    icon: FileSearch,
    category: 'litigation',
    description: 'Draft interrogatories, RFPs & admissions',
    color: 'orange',
    gradient: 'from-orange-500 to-amber-500'
  },
  {
    id: 'claim_analysis',
    name: 'Claims Analyzer',
    icon: Bot,
    category: 'litigation',
    description: 'Analyze legal claims and defenses',
    color: 'yellow',
    gradient: 'from-yellow-500 to-orange-500'
  },
  {
    id: 'medical_records',
    name: 'Medical Records AI',
    icon: Stethoscope,
    category: 'case_management',
    description: 'Analyze and summarize medical records',
    color: 'green',
    gradient: 'from-green-500 to-emerald-500'
  },
  {
    id: 'mediation_position',
    name: 'Mediation Writer',
    icon: HandshakeIcon,
    category: 'case_management',
    description: 'Draft mediation position statements',
    color: 'teal',
    gradient: 'from-teal-500 to-cyan-500'
  },
  {
    id: 'case_intake',
    name: 'Intake Processor',
    icon: Users,
    category: 'case_management',
    description: 'Process new client intake',
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-500'
  }
]

interface ToastState {
  message: string
  type: 'success' | 'error' | 'info'
}

// Helper function to get time ago string
function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)

  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`
  return date.toLocaleDateString()
}

export default function CaseDesktop() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [caseData, setCaseData] = useState<Case | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [runningWorkflow, setRunningWorkflow] = useState<string | null>(null)
  const [workflowResults, setWorkflowResults] = useState<any[]>([])
  const [modalWorkflow, setModalWorkflow] = useState<WorkflowAgent | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  useEffect(() => {
    loadCase()
    loadWorkflowResults()
  }, [caseId])

  const loadCase = async () => {
    if (!caseId) {
      setLoading(false)
      return
    }

    try {
      const caseDoc = await getDoc(doc(db, 'cases', caseId))
      if (caseDoc.exists()) {
        setCaseData({ id: caseDoc.id, ...caseDoc.data() } as Case)
      }
    } catch (error) {
      console.error('Error loading case:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadWorkflowResults = async () => {
    if (!caseId) {
      setWorkflowResults([])
      return
    }

    try {
      const resultsRef = collection(db, 'workflowResults')
      const q = query(resultsRef, where('caseId', '==', caseId))
      const snapshot = await getDocs(q)

      const results = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      setWorkflowResults(results)
    } catch (error) {
      console.error('Error loading workflow results:', error)
    }
  }

  const openWorkflowModal = (workflowId: string) => {
    if (!user) {
      setToast({
        message: 'You must be logged in to run workflows',
        type: 'error'
      })
      return
    }

    const agent = WORKFLOW_AGENTS.find(a => a.id === workflowId)
    if (agent) {
      setModalWorkflow(agent)
    }
  }

  const executeWorkflow = async (inputs: Record<string, any>) => {
    if (!modalWorkflow || !user) return

    setRunningWorkflow(modalWorkflow.id)

    try {
      // Map frontend workflow ID to backend workflow type
      const workflowType = WORKFLOW_ID_MAP[modalWorkflow.id]
      if (!workflowType) {
        throw new Error(`Unknown workflow ID: ${modalWorkflow.id}`)
      }

      // Add case context to inputs
      const enrichedInputs = {
        ...inputs,
        caseNumber: caseData?.caseNumber || '',
        clientName: caseData?.client || '',
        caseDescription: caseData?.description || ''
      }

      // Call Firebase Cloud Function
      const functionUrl = `https://us-central1-laww-aecab.cloudfunctions.net/run_legal_workflow`

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          caseId,
          workflowType,
          userId: user.uid,
          inputs: enrichedInputs
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Workflow execution failed')
      }

      const result = await response.json()

      console.log('Workflow result:', result)

      // Reload workflow results from Firestore
      await loadWorkflowResults()

      setToast({
        message: `${modalWorkflow.name} completed successfully!`,
        type: 'success'
      })
    } catch (error) {
      console.error('Error running workflow:', error)
      setToast({
        message: `Failed to run workflow: ${error instanceof Error ? error.message : 'Unknown error'}`,
        type: 'error'
      })
      throw error // Re-throw so modal can handle it
    } finally {
      setRunningWorkflow(null)
    }
  }

  const filteredAgents = selectedCategory
    ? WORKFLOW_AGENTS.filter(a => a.category === selectedCategory)
    : WORKFLOW_AGENTS

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Case not found</h2>
          <button
            type="button"
            onClick={() => navigate('/work')}
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            ← Back to Work Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Custom Header with Case Theme Color */}
      <div
        className="bg-gradient-to-r text-white shadow-lg"
        style={{
          backgroundImage: `linear-gradient(to right, ${caseData.themeColor}, ${caseData.themeColor}dd)`
        }}
      >
        <div className="max-w-[1920px] mx-auto px-8 py-8">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => navigate('/work')}
              className="flex items-center gap-2 text-white hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Work
            </button>
            <button
              type="button"
              onClick={() => {/* Open settings */}}
              className="flex items-center gap-2 text-white hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
              Settings
            </button>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">{caseData.title}</h1>
              <p className="text-white/90 text-lg mb-2">{caseData.caseNumber}</p>
              <p className="text-white/80 text-sm">Client: {caseData.client}</p>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center">
              <div className="text-3xl font-bold">{workflowResults.length}</div>
              <div className="text-white/90 text-sm">Workflows Run</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="max-w-[1920px] mx-auto px-8 py-6">
        <div className="flex gap-3 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
              !selectedCategory
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Sparkles className="w-5 h-5 inline-block mr-2" />
            All Agents
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory('communication')}
            className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'communication'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Communication
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory('litigation')}
            className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'litigation'
                ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Litigation
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory('case_management')}
            className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'case_management'
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Case Management
          </button>
        </div>
      </div>

      {/* Agent Workflow Cards Grid */}
      <div className="max-w-[1920px] mx-auto px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAgents.map(agent => (
            <AgentCard
              key={agent.id}
              agent={agent}
              isRunning={runningWorkflow === agent.id}
              onRun={() => openWorkflowModal(agent.id)}
              completedRuns={workflowResults.filter(r => {
                // Map backend workflowType to frontend ID for comparison
                const workflowId = Object.entries(WORKFLOW_ID_MAP).find(
                  ([_, backendType]) => backendType === r.workflowType
                )?.[0] || r.workflowId
                return workflowId === agent.id
              }).length}
            />
          ))}
        </div>
      </div>

      {/* Recent Results */}
      {workflowResults.length > 0 && (
        <div className="max-w-[1920px] mx-auto px-8 pb-12">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-6">
              <h2 className="text-2xl font-bold">Recent Workflow Results</h2>
            </div>
            <div className="p-6 space-y-3">
              {workflowResults.slice(0, 5).map(result => {
                // Map backend workflowType (with hyphens) back to frontend ID (with underscores)
                const workflowId = Object.entries(WORKFLOW_ID_MAP).find(
                  ([_, backendType]) => backendType === result.workflowType
                )?.[0] || result.workflowId

                const agent = WORKFLOW_AGENTS.find(a => a.id === workflowId)
                if (!agent) return null

                const timestamp = result.createdAt?.toDate?.() || new Date()
                const timeAgo = getTimeAgo(timestamp)

                return (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${agent.gradient} flex items-center justify-center text-white shadow-md`}>
                        <agent.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{result.workflowName || agent.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            result.workflowStatus === 'APPROVED' || result.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : result.workflowStatus === 'NEEDS_REVIEW'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {result.workflowStatus || result.status || 'Completed'}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeAgo}
                          </span>
                          {result.executionTime && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              {(result.executionTime / 1000).toFixed(1)}s
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => console.log('View result:', result)}
                        className="p-2 hover:bg-white rounded-lg transition-all text-gray-600 hover:text-indigo-600 group-hover:scale-110"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        className="p-2 hover:bg-white rounded-lg transition-colors text-gray-600 hover:text-gray-900 opacity-0 group-hover:opacity-100"
                        title="Download"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Workflow Modal */}
      {modalWorkflow && caseData && (
        <WorkflowModal
          isOpen={!!modalWorkflow}
          onClose={() => setModalWorkflow(null)}
          workflow={modalWorkflow}
          caseData={{
            caseNumber: caseData.caseNumber,
            client: caseData.client,
            description: caseData.description
          }}
          onSubmit={executeWorkflow}
        />
      )}

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

function AgentCard({
  agent,
  isRunning,
  onRun,
  completedRuns
}: {
  agent: WorkflowAgent
  isRunning: boolean
  onRun: () => void
  completedRuns: number
}) {
  const Icon = agent.icon

  return (
    <div className="bg-white rounded-2xl border-2 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl transition-all overflow-hidden group">
      {/* Gradient Header */}
      <div className={`bg-gradient-to-br ${agent.gradient} p-6 text-white relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="relative">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4">
            <Icon className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">{agent.name}</h3>
          <p className="text-white/90 text-sm">{agent.description}</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        {/* Stats */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{completedRuns}</div>
            <div className="text-xs text-gray-500">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              <CheckCircle className="w-6 h-6 inline-block" />
            </div>
            <div className="text-xs text-gray-500">Ready</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-400">
              <Clock className="w-6 h-6 inline-block" />
            </div>
            <div className="text-xs text-gray-500">~2 min</div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
            isRunning
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : `bg-gradient-to-r ${agent.gradient} text-white hover:shadow-lg hover:scale-105 active:scale-95`
          }`}
        >
          {isRunning ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Running...
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Run Workflow
            </>
          )}
        </button>
      </div>
    </div>
  )
}
