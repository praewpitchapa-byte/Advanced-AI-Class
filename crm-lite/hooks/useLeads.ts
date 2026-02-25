'use client'

import { useState, useEffect, useCallback } from 'react'
import { Lead, LeadStage } from '@/types'

export function useLeads(stageFilter?: LeadStage) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    try {
      const url = stageFilter ? `/api/leads?stage=${stageFilter}` : '/api/leads'
      const res = await fetch(url)
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setLeads(json.data)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load leads')
    } finally {
      setLoading(false)
    }
  }, [stageFilter])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  async function createLead(payload: Partial<Lead>) {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchLeads()
    return json.data as Lead
  }

  async function updateLead(id: string, payload: Partial<Lead>) {
    const res = await fetch(`/api/leads?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchLeads()
    return json.data as Lead
  }

  async function updateStage(id: string, stage: LeadStage) {
    return updateLead(id, { stage })
  }

  async function deleteLead(id: string) {
    const res = await fetch(`/api/leads?id=${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    setLeads((prev) => prev.filter((l) => l.id !== id))
  }

  return { leads, loading, error, refetch: fetchLeads, createLead, updateLead, updateStage, deleteLead }
}
