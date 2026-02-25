import { LeadStage } from '@/types'

// Stage badge colors
const STAGE_COLORS: Record<LeadStage, string> = {
  new:        'bg-gray-100 text-gray-600',
  contacted:  'bg-blue-100 text-blue-700',
  qualified:  'bg-yellow-100 text-yellow-700',
  proposal:   'bg-purple-100 text-purple-700',
  won:        'bg-green-100 text-green-700',
  lost:       'bg-red-100 text-red-600',
}

export function StageBadge({ stage }: { stage: LeadStage }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${STAGE_COLORS[stage]}`}>
      {stage}
    </span>
  )
}

// Generic tag badge
export function TagBadge({ tag }: { tag: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
      {tag}
    </span>
  )
}

// Task status
export function StatusBadge({ status }: { status: 'todo' | 'done' }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      status === 'done' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
    }`}>
      {status === 'done' ? 'Done' : 'To Do'}
    </span>
  )
}
