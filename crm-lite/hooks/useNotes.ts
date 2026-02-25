'use client'

import { useState, useEffect, useCallback } from 'react'
import { Note } from '@/types'

export function useNotes(contactId: string) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  const fetchNotes = useCallback(async () => {
    if (!contactId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/notes?contact_id=${contactId}`)
      const json = await res.json()
      if (!json.error) setNotes(json.data)
    } finally {
      setLoading(false)
    }
  }, [contactId])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  async function addNote(body: string) {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact_id: contactId, body }),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    setNotes((prev) => [json.data, ...prev])
    return json.data as Note
  }

  async function deleteNote(id: string) {
    await fetch(`/api/notes?id=${id}`, { method: 'DELETE' })
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }

  return { notes, loading, addNote, deleteNote, refetch: fetchNotes }
}
