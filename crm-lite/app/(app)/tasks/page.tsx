'use client'

import { useState } from 'react'
import { useTasks } from '@/hooks/useTasks'
import { Task, TaskStatus } from '@/types'
import Modal from '@/components/ui/Modal'
import AddButton from '@/components/ui/AddButton'
import TaskForm from '@/components/tasks/TaskForm'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'

export default function TasksPage() {
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)

  const { tasks, loading, createTask, updateTask, toggleTask, deleteTask } = useTasks()

  const today = new Date().toISOString().split('T')[0]

  const filtered = tasks.filter((t) => {
    if (filter === 'all') return true
    return t.status === filter
  })

  const overdue = filtered.filter((t) => t.due_date && t.due_date < today && t.status === 'todo')
  const dueToday = filtered.filter((t) => t.due_date === today && t.status === 'todo')
  const upcoming = filtered.filter((t) => (!t.due_date || t.due_date > today) && t.status === 'todo')
  const done = filtered.filter((t) => t.status === 'done')

  async function handleSubmit(data: Partial<Task>) {
    if (editTask) {
      await updateTask(editTask.id, data)
    } else {
      await createTask(data)
    }
    setShowModal(false)
  }

  function openEdit(task: Task) {
    setEditTask(task)
    setShowModal(true)
  }

  function formatDueDate(dateStr: string | null) {
    if (!dateStr) return null
    const d = new Date(dateStr + 'T00:00:00')
    const diff = Math.round((d.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)
    if (diff === 0) return { label: 'Today', color: 'text-orange-600 font-semibold' }
    if (diff === 1) return { label: 'Tomorrow', color: 'text-blue-600' }
    if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, color: 'text-red-600 font-semibold' }
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), color: 'text-gray-500' }
  }

  function TaskCard({ task }: { task: Task }) {
    const due = formatDueDate(task.due_date)
    const isDone = task.status === 'done'

    return (
      <div className={`bg-white rounded-xl border shadow-sm px-4 py-3.5 flex items-start gap-3 ${isDone ? 'opacity-60' : ''}`}>
        {/* Checkbox */}
        <button
          onClick={() => toggleTask(task.id, task.status)}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
            isDone
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 hover:border-indigo-500'
          }`}
          aria-label={isDone ? 'Mark as todo' : 'Mark as done'}
        >
          {isDone && (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${isDone ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {task.contact && (
              <span className="text-xs text-gray-400">{task.contact.name}</span>
            )}
            {task.contact && due && <span className="text-xs text-gray-300">·</span>}
            {due && (
              <span className={`text-xs ${due.color}`}>{due.label}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => openEdit(task)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => deleteTask(task.id)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    )
  }

  function Section({ title, tasks, accent }: { title: string; tasks: Task[]; accent?: string }) {
    if (tasks.length === 0) return null
    return (
      <div className="mb-5">
        <h3 className={`text-xs font-semibold uppercase tracking-wide mb-2 px-4 ${accent ?? 'text-gray-400'}`}>
          {title} ({tasks.length})
        </h3>
        <div className="px-4 space-y-2">
          {tasks.map((t) => <TaskCard key={t.id} task={t} />)}
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {tasks.filter((t) => t.status === 'todo').length} open
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-4 pb-4 overflow-x-auto">
        {(['all', 'todo', 'done'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 capitalize ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {f === 'all' ? `All (${tasks.length})` :
             f === 'todo' ? `To Do (${tasks.filter(t => t.status === 'todo').length})` :
             `Done (${tasks.filter(t => t.status === 'done').length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
          title="No tasks yet"
          description="Tap the button below to add your first task"
        />
      ) : (
        <div className="pt-2">
          <Section title="Overdue" tasks={overdue} accent="text-red-500" />
          <Section title="Due Today" tasks={dueToday} accent="text-orange-500" />
          <Section title="Upcoming" tasks={upcoming} />
          <Section title="Done" tasks={done} accent="text-green-500" />
        </div>
      )}

      <AddButton label="Add Task" onClick={() => { setEditTask(null); setShowModal(true) }} />

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editTask ? 'Edit Task' : 'New Task'}
      >
        <TaskForm
          initial={editTask ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  )
}
