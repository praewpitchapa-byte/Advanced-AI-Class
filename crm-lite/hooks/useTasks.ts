'use client'

import { useState, useEffect, useCallback } from 'react'
import { Task, TaskStatus } from '@/types'

export function useTasks(statusFilter?: TaskStatus) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const url = statusFilter ? `/api/tasks?status=${statusFilter}` : '/api/tasks'
      const res = await fetch(url)
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setTasks(json.data)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  async function createTask(payload: Partial<Task>) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchTasks()
    return json.data as Task
  }

  async function toggleTask(id: string, current: TaskStatus) {
    const next: TaskStatus = current === 'todo' ? 'done' : 'todo'
    const res = await fetch(`/api/tasks?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)))
    return json.data as Task
  }

  async function updateTask(id: string, payload: Partial<Task>) {
    const res = await fetch(`/api/tasks?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    await fetchTasks()
    return json.data as Task
  }

  async function deleteTask(id: string) {
    const res = await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  return { tasks, loading, error, refetch: fetchTasks, createTask, updateTask, toggleTask, deleteTask }
}
