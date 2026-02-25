'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useContacts } from '@/hooks/useContacts'
import { Contact } from '@/types'
import Modal from '@/components/ui/Modal'
import AddButton from '@/components/ui/AddButton'
import ContactForm from '@/components/contacts/ContactForm'
import { TagBadge } from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'

export default function ContactsPage() {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editContact, setEditContact] = useState<Contact | null>(null)

  const { contacts, loading, createContact, updateContact, deleteContact } = useContacts(debouncedSearch)

  // Simple debounce for search
  function handleSearch(val: string) {
    setSearch(val)
    clearTimeout((window as Window & { _searchTimer?: ReturnType<typeof setTimeout> })._searchTimer)
    ;(window as Window & { _searchTimer?: ReturnType<typeof setTimeout> })._searchTimer = setTimeout(() => {
      setDebouncedSearch(val)
    }, 300)
  }

  function openAdd() {
    setEditContact(null)
    setShowModal(true)
  }

  function openEdit(c: Contact, e: React.MouseEvent) {
    e.preventDefault()
    setEditContact(c)
    setShowModal(true)
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault()
    if (!confirm('Delete this contact? This will also remove their leads and notes.')) return
    await deleteContact(id)
  }

  async function handleSubmit(data: Omit<Contact, 'id' | 'created_at' | 'updated_at'>) {
    if (editContact) {
      await updateContact(editContact.id, data)
    } else {
      await createContact(data)
    }
    setShowModal(false)
  }

  return (
    <div>
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
        <p className="text-sm text-gray-500 mt-0.5">{contacts.length} total</p>
      </div>

      {/* Search bar */}
      <div className="px-4 pb-4">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
          />
        </div>
      </div>

      {/* Contacts list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : contacts.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          title={search ? 'No contacts found' : 'No contacts yet'}
          description={search ? 'Try a different search term' : 'Tap the button below to add your first contact'}
        />
      ) : (
        <ul className="px-4 space-y-2">
          {contacts.map((c) => (
            <li key={c.id}>
              <Link
                href={`/contacts/${c.id}`}
                className="flex items-center gap-3 bg-white rounded-xl px-4 py-3.5 shadow-sm border border-gray-100 active:bg-gray-50 transition-colors group"
              >
                {/* Avatar */}
                <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600 font-semibold text-base">
                  {c.name.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 truncate">{c.name}</span>
                  </div>
                  {c.company && (
                    <p className="text-sm text-gray-500 truncate">{c.company}</p>
                  )}
                  {c.tags && c.tags.length > 0 && (
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {c.tags.slice(0, 2).map((tag) => (
                        <TagBadge key={tag} tag={tag} />
                      ))}
                      {c.tags.length > 2 && (
                        <span className="text-xs text-gray-400">+{c.tags.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => openEdit(c, e)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-indigo-50 text-indigo-600"
                    aria-label="Edit contact"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => handleDelete(c.id, e)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500"
                    aria-label="Delete contact"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <svg className="w-4 h-4 text-gray-300 flex-shrink-0 group-hover:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Floating Add button */}
      <AddButton label="Add Contact" onClick={openAdd} />

      {/* Create / Edit Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editContact ? 'Edit Contact' : 'New Contact'}
      >
        <ContactForm
          initial={editContact ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  )
}
