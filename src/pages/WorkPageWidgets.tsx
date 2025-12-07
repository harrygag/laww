import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, query, where, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore'
import { db, auth } from '../config/firebase'
import {
  Plus,
  Calendar as CalendarIcon,
  Mail,
  Folder,
  Star,
  Paperclip,
  User,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

interface Case {
  id: string
  title: string
  caseNumber: string
  client: string
  status: 'active' | 'pending' | 'archived'
  priority: 'low' | 'medium' | 'high'
  themeColor: string
  outlookContacts: string[] // Email addresses of Outlook contacts
  lastActivity: Date
  createdAt: Date
  starred: boolean
}

interface Email {
  id: string
  from: string
  subject: string
  preview: string
  timestamp: Date
  hasAttachment: boolean
  source: 'outlook' | 'gmail'
  caseId?: string | null
}

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  type: 'hearing' | 'deposition' | 'meeting' | 'deadline' | 'other'
  location?: string
  attendees?: string[]
  caseId?: string | null
}

export default function WorkPageWidgets() {
  const [cases, setCases] = useState<Case[]>([])
  const [emails, setEmails] = useState<Email[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedCase, setSelectedCase] = useState<string | null>(null)
  const [showNewCaseModal, setShowNewCaseModal] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    if (!auth.currentUser) {
      // No user logged in - show empty state
      setLoading(false)
      return
    }

    try {
      await Promise.all([loadCases(), loadEmails(), loadEvents()])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCases = async () => {
    const casesRef = collection(db, 'cases')
    const q = query(casesRef, where('userId', '==', auth.currentUser!.uid))
    const snapshot = await getDocs(q)

    const loadedCases: Case[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      lastActivity: doc.data().lastActivity?.toDate(),
      createdAt: doc.data().createdAt?.toDate()
    })) as Case[]

    setCases(loadedCases.sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime()))
  }

  const loadEmails = async () => {
    const emailsRef = collection(db, 'emails')
    const q = query(emailsRef, where('userId', '==', auth.currentUser!.uid))
    const snapshot = await getDocs(q)

    const loadedEmails: Email[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate()
    })) as Email[]

    setEmails(loadedEmails.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()))
  }

  const loadEvents = async () => {
    const eventsRef = collection(db, 'calendarEvents')
    const q = query(eventsRef, where('userId', '==', auth.currentUser!.uid))
    const snapshot = await getDocs(q)

    const loadedEvents: CalendarEvent[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      start: doc.data().start?.toDate(),
      end: doc.data().end?.toDate()
    })) as CalendarEvent[]

    setEvents(loadedEvents.sort((a, b) => a.start.getTime() - b.start.getTime()))
  }

  const filteredEmails = selectedCase
    ? emails.filter(e => e.caseId === selectedCase)
    : emails.filter(e => !e.caseId)

  const filteredEvents = selectedCase
    ? events.filter(e => e.caseId === selectedCase)
    : events

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1920px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Work Dashboard</h1>
              <p className="text-gray-600 mt-1">Calendar, emails, and cases in one place</p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewCaseModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Case
            </button>
          </div>

          {/* Case Filter */}
          <div className="mt-6 flex items-center gap-3 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedCase(null)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                !selectedCase
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({emails.filter(e => !e.caseId).length} unflagged)
            </button>
            {cases.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCase(c.id)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors border-l-4 ${
                  selectedCase === c.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                }`}
                style={{
                  borderLeftColor: selectedCase === c.id ? c.themeColor : undefined
                }}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Widgets Grid */}
      <div className="max-w-[1920px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Calendar Widget - Takes 2 columns */}
          <div className="xl:col-span-2">
            <CalendarWidget
              events={filteredEvents}
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              selectedCase={selectedCase}
            />
          </div>

          {/* Cases Widget */}
          <div className="xl:col-span-1">
            <CasesWidget
              cases={cases}
              selectedCase={selectedCase}
              onSelectCase={setSelectedCase}
              onNavigate={(caseId) => navigate(`/case/${caseId}`)}
            />
          </div>

          {/* Emails Widget - Full width */}
          <div className="xl:col-span-3">
            <EmailsWidget
              emails={filteredEmails}
              cases={cases}
              selectedCase={selectedCase}
              onAssignToCase={loadData}
            />
          </div>
        </div>
      </div>

      {/* New Case Modal */}
      {showNewCaseModal && (
        <NewCaseModal
          onClose={() => setShowNewCaseModal(false)}
          onCreated={(caseId) => {
            setShowNewCaseModal(false)
            navigate(`/case/${caseId}`)
          }}
        />
      )}
    </div>
  )
}

// Calendar Widget Component
function CalendarWidget({
  events,
  currentDate,
  onDateChange
}: {
  events: CalendarEvent[]
  currentDate: Date
  onDateChange: (date: Date) => void
  selectedCase: string | null
}) {
  const [view, setView] = useState<'month' | 'week'>('month')

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate()

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const eventTypeColors = {
    hearing: 'bg-red-100 text-red-700 border-red-300',
    deposition: 'bg-blue-100 text-blue-700 border-blue-300',
    meeting: 'bg-green-100 text-green-700 border-green-300',
    deadline: 'bg-orange-100 text-orange-700 border-orange-300',
    other: 'bg-gray-100 text-gray-700 border-gray-300'
  }

  const prevMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const getEventsForDay = (day: number) => {
    return events.filter(e => {
      const eventDate = new Date(e.start)
      return eventDate.getDate() === day &&
             eventDate.getMonth() === currentDate.getMonth() &&
             eventDate.getFullYear() === currentDate.getFullYear()
    })
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="w-6 h-6" />
            Calendar
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setView('month')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'month'
                  ? 'bg-white text-indigo-600'
                  : 'bg-indigo-700 text-white hover:bg-indigo-800'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'week'
                  ? 'bg-white text-indigo-600'
                  : 'bg-indigo-700 text-white hover:bg-indigo-800'
              }`}
            >
              Week
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button type="button" onClick={prevMonth} className="p-2 hover:bg-indigo-700 rounded-lg">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="text-xl font-semibold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button type="button" onClick={nextMonth} className="p-2 hover:bg-indigo-700 rounded-lg">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-semibold text-gray-600 text-sm py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells for days before month starts */}
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Days of the month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayEvents = getEventsForDay(day)
            const isToday =
              day === new Date().getDate() &&
              currentDate.getMonth() === new Date().getMonth() &&
              currentDate.getFullYear() === new Date().getFullYear()

            return (
              <div
                key={day}
                className={`aspect-square border rounded-lg p-2 ${
                  isToday
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:bg-gray-50'
                } cursor-pointer transition-colors`}
              >
                <div className={`text-sm font-semibold mb-1 ${isToday ? 'text-indigo-600' : 'text-gray-900'}`}>
                  {day}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 2).map(event => (
                    <div
                      key={event.id}
                      className={`text-xs px-1 py-0.5 rounded truncate border ${eventTypeColors[event.type]}`}
                      title={event.title}
                    >
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Cases Widget Component
function CasesWidget({
  cases,
  selectedCase,
  onSelectCase,
  onNavigate
}: {
  cases: Case[]
  selectedCase: string | null
  onSelectCase: (id: string | null) => void
  onNavigate: (id: string) => void
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden h-full">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Folder className="w-6 h-6" />
          Cases ({cases.length})
        </h2>
      </div>

      <div className="p-6 space-y-3 max-h-[600px] overflow-y-auto">
        {cases.map(caseItem => (
          <div
            key={caseItem.id}
            className={`border-2 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
              selectedCase === caseItem.id
                ? 'border-indigo-400 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            style={{
              borderLeftWidth: '6px',
              borderLeftColor: caseItem.themeColor
            }}
            onClick={() => onNavigate(caseItem.id)}
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-gray-900">{caseItem.title}</h3>
              {caseItem.starred && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
            </div>
            <p className="text-sm text-gray-600 mb-2">{caseItem.client}</p>

            {/* Outlook Contacts */}
            {caseItem.outlookContacts && caseItem.outlookContacts.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <User className="w-3 h-3" />
                  <span>Outlook Contacts:</span>
                </div>
                <div className="space-y-1">
                  {caseItem.outlookContacts.slice(0, 3).map((contact, idx) => (
                    <div key={idx} className="text-xs bg-gray-50 px-2 py-1 rounded truncate">
                      {contact}
                    </div>
                  ))}
                  {caseItem.outlookContacts.length > 3 && (
                    <div className="text-xs text-gray-500">+{caseItem.outlookContacts.length - 3} more</div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelectCase(selectedCase === caseItem.id ? null : caseItem.id)
              }}
              className="mt-3 w-full px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition-colors"
            >
              {selectedCase === caseItem.id ? 'Show All' : 'Filter Emails'}
            </button>
          </div>
        ))}

        {cases.length === 0 && (
          <div className="text-center py-12">
            <Folder className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No cases yet</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Emails Widget Component
function EmailsWidget({
  emails,
  cases,
  selectedCase,
  onAssignToCase
}: {
  emails: Email[]
  cases: Case[]
  selectedCase: string | null
  onAssignToCase: () => void
}) {
  const assignEmail = async (emailId: string, caseId: string) => {
    try {
      await updateDoc(doc(db, 'emails', emailId), { caseId })
      onAssignToCase()
    } catch (error) {
      console.error('Error assigning email:', error)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="w-6 h-6" />
          {selectedCase ? 'Case Emails' : 'Unflagged Emails'} ({emails.length})
        </h2>
        <p className="text-blue-100 text-sm mt-1">
          {selectedCase ? 'Emails assigned to this case' : 'Emails from Outlook & Gmail not assigned to any case'}
        </p>
      </div>

      <div className="p-6 space-y-3 max-h-[500px] overflow-y-auto">
        {emails.map(email => (
          <div
            key={email.id}
            className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    email.source === 'outlook'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {email.source.toUpperCase()}
                  </span>
                  {email.hasAttachment && <Paperclip className="w-4 h-4 text-gray-400" />}
                </div>
                <h4 className="font-semibold text-gray-900">{email.subject}</h4>
                <p className="text-sm text-gray-600">From: {email.from}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">
                  {email.timestamp.toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-500">
                  {email.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-700 mb-3">{email.preview}</p>

            {!selectedCase && (
              <div className="flex gap-2">
                <select
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      assignEmail(email.id, e.target.value)
                    }
                  }}
                >
                  <option value="">Assign to case...</option>
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ))}

        {emails.length === 0 && (
          <div className="text-center py-12">
            <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
              {selectedCase ? 'No emails for this case' : 'All emails are assigned to cases'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// New Case Modal (reused from previous)
function NewCaseModal({ onClose, onCreated }: { onClose: () => void; onCreated: (caseId: string) => void }) {
  const [formData, setFormData] = useState({
    title: '',
    caseNumber: '',
    client: '',
    description: '',
    priority: 'medium',
    themeColor: '#6366f1',
    outlookContacts: [] as string[]
  })
  const [creating, setCreating] = useState(false)
  const [contactInput, setContactInput] = useState('')

  const colors = [
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Green', value: '#10b981' },
    { name: 'Teal', value: '#14b8a6' }
  ]

  const addContact = () => {
    if (contactInput && contactInput.includes('@')) {
      setFormData({
        ...formData,
        outlookContacts: [...formData.outlookContacts, contactInput]
      })
      setContactInput('')
    }
  }

  const removeContact = (index: number) => {
    setFormData({
      ...formData,
      outlookContacts: formData.outlookContacts.filter((_, i) => i !== index)
    })
  }

  const handleCreate = async () => {
    if (!auth.currentUser || !formData.title || !formData.client) return

    setCreating(true)
    try {
      const casesRef = collection(db, 'cases')
      const docRef = await addDoc(casesRef, {
        ...formData,
        userId: auth.currentUser.uid,
        status: 'active',
        starred: false,
        createdAt: serverTimestamp(),
        lastActivity: serverTimestamp()
      })

      onCreated(docRef.id)
    } catch (error) {
      console.error('Error creating case:', error)
      alert('Failed to create case. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Case</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Case Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Smith v. Johnson"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Case Number *</label>
            <input
              type="text"
              value={formData.caseNumber}
              onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="CASE-2025-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
            <input
              type="text"
              value={formData.client}
              onChange={(e) => setFormData({ ...formData, client: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="John Smith"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Outlook Contacts</label>
            <div className="flex gap-2">
              <input
                type="email"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addContact()}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="contact@email.com"
              />
              <button
                type="button"
                onClick={addContact}
                className="px-4 py-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-xl font-medium"
              >
                Add
              </button>
            </div>
            {formData.outlookContacts.length > 0 && (
              <div className="mt-3 space-y-2">
                {formData.outlookContacts.map((contact, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">{contact}</span>
                    <button
                      type="button"
                      onClick={() => removeContact(idx)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <div className="flex gap-3">
              {['low', 'medium', 'high'].map(priority => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority })}
                  className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors ${
                    formData.priority === priority
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Theme Color</label>
            <div className="grid grid-cols-4 gap-3">
              {colors.map(color => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, themeColor: color.value })}
                  className={`h-16 rounded-xl transition-all ${
                    formData.themeColor === color.value
                      ? 'ring-4 ring-gray-400 scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
            disabled={creating}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={creating || !formData.title || !formData.client}
            className="flex-1 px-6 py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? 'Creating...' : 'Create Case'}
          </button>
        </div>
      </div>
    </div>
  )
}
