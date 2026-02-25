'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Contact } from '@/types'
import { useNotes } from '@/hooks/useNotes'
import { TagBadge } from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'

export default function ContactDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [contact, setContact] = useState<Contact | null>(null)
  const [loading, setLoading] = useState(true)
  const [noteInput, setNoteInput] = useState('')
  const [addingNote, setAddingNote] = useState(false)

  const { notes, loading: notesLoading, addNote, deleteNote } = useNotes(id)

  useEffect(() => {
    fetch(`/api/contacts?q=`)
      .then((r) => r.json())
      .then((j) => {
        const found = j.data?.find((c: Contact) => c.id === id)
        if (found) setContact(found)
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteInput.trim()) return
    setAddingNote(true)
    try {
      await addNote(noteInput.trim())
      setNoteInput('')
    } finally {
      setAddingNote(false)
    }
  }

  function formatRelativeTime(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return new Date(dateStr).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!contact) {
    return (
      <div className="px-4 pt-6">
        <button onClick={() => router.back()} className="text-indigo-600 font-medium flex items-center gap-1 mb-4">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <p className="text-gray-500">Contact not found.</p>
      </div>
    )
  }

  return (
    <div className="pb-6">
      {/* Back button */}
      <div className="px-4 pt-4">
        <button
          onClick={() => router.back()}
          className="text-indigo-600 font-medium flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Contacts
        </button>
      </div>

      {/* Contact card */}
      <div className="px-4 pt-4 pb-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          {/* Avatar + name */}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-2xl flex-shrink-0">
              {contact.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{contact.name}</h1>
              {contact.company && (
                <p className="text-sm text-gray-500">{contact.company}</p>
              )}
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-3">
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3 text-sm"
              >
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center text-green-600 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <span className="text-gray-700">{contact.phone}</span>
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 text-sm"
              >
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-gray-700 truncate">{contact.email}</span>
              </a>
            )}

            {contact.source && (
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <span className="text-gray-700 capitalize">{contact.source}</span>
              </div>
            )}
          </div>

          {/* Tags */}
          {contact.tags && contact.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-100">
              {contact.tags.map((tag) => <TagBadge key={tag} tag={tag} />)}
            </div>
          )}
        </div>
      </div>

      {/* Notes section */}
      <div className="px-4">
        <h2 className="text-base font-semibold text-gray-800 mb-3">Notes</h2>

        {/* Quick note input */}
        <form onSubmit={handleAddNote} className="mb-4">
          <div className="flex gap-2">
            <textarea
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Quick note..."
              rows={2}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
            <button
              type="submit"
              disabled={addingNote || !noteInput.trim()}
              className="px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 flex-shrink-0"
            >
              {addingNote ? '...' : 'Add'}
            </button>
          </div>
        </form>

        {/* Notes timeline */}
        {notesLoading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : notes.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No notes yet. Add one above.</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div key={note.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-gray-800 flex-1 leading-relaxed">{note.body}</p>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 flex-shrink-0"
                    aria-label="Delete note"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">{formatRelativeTime(note.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
