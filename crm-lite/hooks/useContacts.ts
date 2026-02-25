'use client'

import { useState, useEffect, useCallback } from 'react'
import { Contact } from '@/types'

export function useContacts(search?: string) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchContacts = useCallback(async () => {
    setLoading(true)
    try {
      const url = search
        ? `/api/contacts?q=${encodeURIComponent(search)}`
        : '/api/contacts'
      const res = await fetch(url)
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setContacts(json.data)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load contacts')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchContacts()
  }, [fetchContacts])

  async function createContact(payload: Omit<Contact, 'id' | 'created_at' | 'updated_at'>) {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchContacts()
    return json.data as Contact
  }

  async function updateContact(id: string, payload: Partial<Contact>) {
    const res = await fetch(`/api/contacts?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchContacts()
    return json.data as Contact
  }

  async function deleteContact(id: string) {
    const res = await fetch(`/api/contacts?id=${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }

  return { contacts, loading, error, refetch: fetchContacts, createContact, updateContact, deleteContact }
}
