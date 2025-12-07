import { useState } from 'react'
import { X, Send, Loader2 } from 'lucide-react'

interface WorkflowModalProps {
  isOpen: boolean
  onClose: () => void
  workflow: {
    id: string
    name: string
    description: string
    gradient: string
    icon: any
  }
  caseData: {
    caseNumber: string
    client: string
    description: string
  }
  onSubmit: (inputs: Record<string, any>) => Promise<void>
}

export default function WorkflowModal({ isOpen, onClose, workflow, caseData, onSubmit }: WorkflowModalProps) {
  const [inputs, setInputs] = useState<Record<string, any>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit(inputs)
      onClose()
    } catch (error) {
      console.error('Workflow submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateInput = (key: string, value: any) => {
    setInputs(prev => ({ ...prev, [key]: value }))
  }

  const renderForm = () => {
    switch (workflow.id) {
      case 'letter_drafting':
        return <LetterDraftingForm inputs={inputs} updateInput={updateInput} />
      case 'calendar_scheduling':
        return <CalendarSchedulingForm inputs={inputs} updateInput={updateInput} />
      case 'email_composer':
        return <EmailComposerForm inputs={inputs} updateInput={updateInput} />
      case 'deposition_prep':
        return <DepositionPrepForm inputs={inputs} updateInput={updateInput} />
      case 'discovery_drafting':
        return <DiscoveryDraftingForm inputs={inputs} updateInput={updateInput} />
      case 'claim_analysis':
        return <ClaimAnalysisForm inputs={inputs} updateInput={updateInput} caseData={caseData} />
      case 'medical_records':
        return <MedicalRecordsForm inputs={inputs} updateInput={updateInput} />
      case 'mediation_position':
        return <MediationPositionForm inputs={inputs} updateInput={updateInput} caseData={caseData} />
      case 'case_intake':
        return <CaseIntakeForm inputs={inputs} updateInput={updateInput} caseData={caseData} />
      default:
        return <div className="text-gray-600">Form not available for this workflow</div>
    }
  }

  const Icon = workflow.icon

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className={`bg-gradient-to-r ${workflow.gradient} p-6 text-white relative`}>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold">{workflow.name}</h2>
              <p className="text-white/90 text-sm mt-1">{workflow.description}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-250px)]">
          {renderForm()}
        </form>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`px-8 py-3 rounded-xl font-bold text-white transition-all flex items-center gap-2 ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : `bg-gradient-to-r ${workflow.gradient} hover:shadow-lg hover:scale-105`
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Run Workflow
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// Letter Drafting Form
function LetterDraftingForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Recipient Type *</label>
        <select
          required
          value={inputs.recipientType || ''}
          onChange={(e) => updateInput('recipientType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select recipient...</option>
          <option value="opposing_counsel">Opposing Counsel</option>
          <option value="client">Client</option>
          <option value="court">Court</option>
          <option value="insurance_company">Insurance Company</option>
          <option value="expert_witness">Expert Witness</option>
          <option value="other_party">Other Party</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Letter Purpose *</label>
        <select
          required
          value={inputs.purpose || ''}
          onChange={(e) => updateInput('purpose', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select purpose...</option>
          <option value="Settlement Demand">Settlement Demand</option>
          <option value="Response to Demand">Response to Demand</option>
          <option value="Discovery Response">Discovery Response</option>
          <option value="Case Status Update">Case Status Update</option>
          <option value="Scheduling Request">Scheduling Request</option>
          <option value="Records Request">Records Request</option>
          <option value="General Correspondence">General Correspondence</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Tone</label>
        <select
          value={inputs.tone || 'professional'}
          onChange={(e) => updateInput('tone', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="professional">Professional</option>
          <option value="formal">Formal</option>
          <option value="conciliatory">Conciliatory</option>
          <option value="firm">Firm</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Key Points to Address</label>
        <textarea
          value={inputs.keyPoints || ''}
          onChange={(e) => updateInput('keyPoints', e.target.value)}
          placeholder="Enter main points to include in the letter..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Deadline (Optional)</label>
        <input
          type="date"
          value={inputs.deadline || ''}
          onChange={(e) => updateInput('deadline', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Calendar Scheduling Form
function CalendarSchedulingForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Event Type *</label>
        <select
          required
          value={inputs.eventType || ''}
          onChange={(e) => updateInput('eventType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
        >
          <option value="">Select event type...</option>
          <option value="hearing">Court Hearing</option>
          <option value="deposition">Deposition</option>
          <option value="mediation">Mediation</option>
          <option value="trial">Trial</option>
          <option value="deadline">Filing Deadline</option>
          <option value="client_meeting">Client Meeting</option>
          <option value="expert_meeting">Expert Meeting</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
          <input
            type="date"
            required
            value={inputs.date || ''}
            onChange={(e) => updateInput('date', e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Time</label>
          <input
            type="time"
            value={inputs.time || ''}
            onChange={(e) => updateInput('time', e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
        <input
          type="text"
          value={inputs.location || ''}
          onChange={(e) => updateInput('location', e.target.value)}
          placeholder="Enter location or virtual meeting link..."
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Participants</label>
        <input
          type="text"
          value={inputs.participants || ''}
          onChange={(e) => updateInput('participants', e.target.value)}
          placeholder="Enter participant names or emails..."
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
        <textarea
          value={inputs.description || ''}
          onChange={(e) => updateInput('description', e.target.value)}
          placeholder="Enter event description..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Email Composer Form
function EmailComposerForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Recipient Email *</label>
        <input
          type="email"
          required
          value={inputs.recipient || ''}
          onChange={(e) => updateInput('recipient', e.target.value)}
          placeholder="opposing@counsel.com"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Subject *</label>
        <input
          type="text"
          required
          value={inputs.subject || ''}
          onChange={(e) => updateInput('subject', e.target.value)}
          placeholder="Re: Case Matter"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Email Context/Purpose *</label>
        <textarea
          required
          value={inputs.context || ''}
          onChange={(e) => updateInput('context', e.target.value)}
          placeholder="Describe what this email should accomplish..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Tone</label>
        <select
          value={inputs.tone || 'professional'}
          onChange={(e) => updateInput('tone', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
        >
          <option value="professional">Professional</option>
          <option value="formal">Formal</option>
          <option value="friendly">Friendly</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
    </div>
  )
}

// Deposition Prep Form
function DepositionPrepForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Deponent Name *</label>
        <input
          type="text"
          required
          value={inputs.deponentName || ''}
          onChange={(e) => updateInput('deponentName', e.target.value)}
          placeholder="John Doe"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Deponent Role *</label>
        <select
          required
          value={inputs.deponentRole || ''}
          onChange={(e) => updateInput('deponentRole', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none"
        >
          <option value="">Select role...</option>
          <option value="Plaintiff">Plaintiff</option>
          <option value="Defendant">Defendant</option>
          <option value="Witness">Witness</option>
          <option value="Expert Witness">Expert Witness</option>
          <option value="Corporate Representative">Corporate Representative</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Case Theory</label>
        <textarea
          value={inputs.caseTheory || ''}
          onChange={(e) => updateInput('caseTheory', e.target.value)}
          placeholder="Outline your case theory..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Known Facts</label>
        <textarea
          value={inputs.knownFacts || ''}
          onChange={(e) => updateInput('knownFacts', e.target.value)}
          placeholder="List key facts you already know..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Deposition Objectives</label>
        <textarea
          value={inputs.objectives || ''}
          onChange={(e) => updateInput('objectives', e.target.value)}
          placeholder="What do you want to accomplish in this deposition?"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Discovery Drafting Form
function DiscoveryDraftingForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Discovery Type *</label>
        <select
          required
          value={inputs.discoveryType || ''}
          onChange={(e) => updateInput('discoveryType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none"
        >
          <option value="">Select type...</option>
          <option value="interrogatories">Interrogatories</option>
          <option value="requests_for_production">Requests for Production</option>
          <option value="requests_for_admission">Requests for Admission</option>
          <option value="combined">Combined Discovery</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Case Type *</label>
        <select
          required
          value={inputs.caseType || ''}
          onChange={(e) => updateInput('caseType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none"
        >
          <option value="">Select case type...</option>
          <option value="personal_injury">Personal Injury</option>
          <option value="employment">Employment</option>
          <option value="contract">Contract Dispute</option>
          <option value="real_estate">Real Estate</option>
          <option value="business">Business Litigation</option>
          <option value="medical_malpractice">Medical Malpractice</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Specific Issues to Address</label>
        <textarea
          value={inputs.specificIssues || ''}
          onChange={(e) => updateInput('specificIssues', e.target.value)}
          placeholder="What specific topics should the discovery cover?"
          rows={4}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Jurisdiction</label>
        <input
          type="text"
          value={inputs.jurisdiction || ''}
          onChange={(e) => updateInput('jurisdiction', e.target.value)}
          placeholder="e.g., California, Federal (9th Circuit)"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Claim Analysis Form
function ClaimAnalysisForm({ inputs, updateInput, caseData }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Claim Type *</label>
        <select
          required
          value={inputs.claimType || ''}
          onChange={(e) => updateInput('claimType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-yellow-500 focus:outline-none"
        >
          <option value="">Select claim type...</option>
          <option value="negligence">Negligence</option>
          <option value="breach_of_contract">Breach of Contract</option>
          <option value="fraud">Fraud</option>
          <option value="defamation">Defamation</option>
          <option value="discrimination">Discrimination</option>
          <option value="wrongful_termination">Wrongful Termination</option>
          <option value="product_liability">Product Liability</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Case Facts *</label>
        <textarea
          required
          value={inputs.facts || caseData.description}
          onChange={(e) => updateInput('facts', e.target.value)}
          placeholder="Provide detailed facts of the case..."
          rows={6}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-yellow-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Jurisdiction</label>
        <input
          type="text"
          value={inputs.jurisdiction || ''}
          onChange={(e) => updateInput('jurisdiction', e.target.value)}
          placeholder="e.g., California"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-yellow-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Potential Damages</label>
        <input
          type="text"
          value={inputs.damages || ''}
          onChange={(e) => updateInput('damages', e.target.value)}
          placeholder="Describe damages sought..."
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-yellow-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Available Evidence</label>
        <textarea
          value={inputs.evidence || ''}
          onChange={(e) => updateInput('evidence', e.target.value)}
          placeholder="List available evidence..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-yellow-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Medical Records Form
function MedicalRecordsForm({ inputs, updateInput }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Injury Type *</label>
        <select
          required
          value={inputs.injuryType || ''}
          onChange={(e) => updateInput('injuryType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none"
        >
          <option value="">Select injury type...</option>
          <option value="orthopedic">Orthopedic</option>
          <option value="neurological">Neurological</option>
          <option value="soft_tissue">Soft Tissue</option>
          <option value="traumatic_brain_injury">Traumatic Brain Injury</option>
          <option value="spinal_cord">Spinal Cord</option>
          <option value="psychological">Psychological</option>
          <option value="multiple">Multiple Injuries</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Analysis Goal</label>
        <select
          value={inputs.analysisGoal || 'demand_letter'}
          onChange={(e) => updateInput('analysisGoal', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none"
        >
          <option value="demand_letter">Prepare Demand Letter</option>
          <option value="trial_prep">Trial Preparation</option>
          <option value="settlement_negotiation">Settlement Negotiation</option>
          <option value="general_review">General Review</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Medical Records Text *</label>
        <textarea
          required
          value={inputs.recordsText || ''}
          onChange={(e) => updateInput('recordsText', e.target.value)}
          placeholder="Paste medical records text here (or upload files in next version)..."
          rows={8}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none font-mono text-sm"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Include all relevant medical records - ER visits, treatment notes, imaging reports, therapy notes, etc.
        </p>
      </div>
    </div>
  )
}

// Mediation Position Form
function MediationPositionForm({ inputs, updateInput, caseData }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Party Position *</label>
        <select
          required
          value={inputs.partyPosition || ''}
          onChange={(e) => updateInput('partyPosition', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none"
        >
          <option value="">Select position...</option>
          <option value="plaintiff">Plaintiff</option>
          <option value="defendant">Defendant</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Dispute Summary *</label>
        <textarea
          required
          value={inputs.disputeSummary || caseData.description}
          onChange={(e) => updateInput('disputeSummary', e.target.value)}
          placeholder="Summarize the dispute..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Settlement Range (Optional)</label>
        <input
          type="text"
          value={inputs.settlementRange || ''}
          onChange={(e) => updateInput('settlementRange', e.target.value)}
          placeholder="e.g., $50,000 - $100,000"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Key Strengths</label>
        <textarea
          value={inputs.strengths || ''}
          onChange={(e) => updateInput('strengths', e.target.value)}
          placeholder="List your strongest arguments..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Potential Weaknesses</label>
        <textarea
          value={inputs.weaknesses || ''}
          onChange={(e) => updateInput('weaknesses', e.target.value)}
          placeholder="Acknowledge potential weaknesses..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none"
        />
      </div>
    </div>
  )
}

// Case Intake Form
function CaseIntakeForm({ inputs, updateInput, caseData }: any) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Client Name *</label>
        <input
          type="text"
          required
          value={inputs.clientName || caseData.client}
          onChange={(e) => updateInput('clientName', e.target.value)}
          placeholder="John Doe"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-cyan-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Case Type *</label>
        <select
          required
          value={inputs.caseType || ''}
          onChange={(e) => updateInput('caseType', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-cyan-500 focus:outline-none"
        >
          <option value="">Select case type...</option>
          <option value="personal_injury">Personal Injury</option>
          <option value="employment">Employment</option>
          <option value="family_law">Family Law</option>
          <option value="criminal_defense">Criminal Defense</option>
          <option value="business">Business</option>
          <option value="real_estate">Real Estate</option>
          <option value="estate_planning">Estate Planning</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Facts</label>
        <textarea
          value={inputs.initialFacts || ''}
          onChange={(e) => updateInput('initialFacts', e.target.value)}
          placeholder="Describe what happened..."
          rows={5}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-cyan-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Urgency Level</label>
        <select
          value={inputs.urgency || 'normal'}
          onChange={(e) => updateInput('urgency', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-cyan-500 focus:outline-none"
        >
          <option value="low">Low - Routine Matter</option>
          <option value="normal">Normal</option>
          <option value="high">High - Time Sensitive</option>
          <option value="urgent">Urgent - Immediate Action Required</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Conflict Check Notes</label>
        <textarea
          value={inputs.conflictCheck || ''}
          onChange={(e) => updateInput('conflictCheck', e.target.value)}
          placeholder="List parties to check for conflicts..."
          rows={2}
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-cyan-500 focus:outline-none"
        />
      </div>
    </div>
  )
}
