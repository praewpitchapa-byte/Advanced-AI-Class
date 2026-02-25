'use client'

import { useState } from 'react'
import { useLeads } from '@/hooks/useLeads'
import { Lead, LeadStage } from '@/types'
import Modal from '@/components/ui/Modal'
import AddButton from '@/components/ui/AddButton'
import LeadForm from '@/components/leads/LeadForm'
import { StageBadge } from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'

const STAGES: LeadStage[] = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']

const STAGE_CONFIG: Record<LeadStage, { label: string; color: string; dot: string }> = {
  new:        { label: 'New',       color: 'bg-gray-100',   dot: 'bg-gray-400' },
  contacted:  { label: 'Contacted', color: 'bg-blue-50',    dot: 'bg-blue-500' },
  qualified:  { label: 'Qualified', color: 'bg-yellow-50',  dot: 'bg-yellow-500' },
  proposal:   { label: 'Proposal',  color: 'bg-purple-50',  dot: 'bg-purple-500' },
  won:        { label: 'Won',       color: 'bg-green-50',   dot: 'bg-green-500' },
  lost:       { label: 'Lost',      color: 'bg-red-50',     dot: 'bg-red-400' },
}

export default function LeadsPage() {
  const [activeStage, setActiveStage] = useState<LeadStage | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editLead, setEditLead] = useState<Lead | null>(null)
  const [stagePickerLead, setStagePickerLead] = useState<Lead | null>(null)

  const { leads, loading, createLead, updateLead, updateStage, deleteLead } = useLeads()

  const filtered = activeStage === 'all'
    ? leads
    : leads.filter((l) => l.stage === activeStage)

  function openAdd() {
    setEditLead(null)
    setShowModal(true)
  }

  function openEdit(l: Lead) {
    setEditLead(l)
    setShowModal(true)
  }

  async function handleSubmit(data: Partial<Lead>) {
    if (editLead) {
      await updateLead(editLead.id, data)
    } else {
      await createLead(data)
    }
    setShowModal(false)
  }

  async function handleStageChange(lead: Lead, newStage: LeadStage) {
    await updateStage(lead.id, newStage)
    setStagePickerLead(null)
  }

  function formatCurrency(val: number | null | undefined) {
    if (!val) return null
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
  }

  return (
    <div>
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Leads Pipeline</h1>
        <p className="text-sm text-gray-500 mt-0.5">{leads.length} total leads</p>
      </div>

      {/* Stage filter tabs — horizontal scroll */}
      <div className="flex gap-2 px-4 pb-4 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveStage('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
            activeStage === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          All ({leads.length})
        </button>
        {STAGES.map((s) => {
          const count = leads.filter((l) => l.stage === s).length
          return (
            <button
              key={s}
              onClick={() => setActiveStage(s)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 flex items-center gap-1.5 ${
                activeStage === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${STAGE_CONFIG[s].dot}`} />
              {STAGE_CONFIG[s].label} ({count})
            </button>
          )
        })}
      </div>

      {/* Leads list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          title={activeStage === 'all' ? 'No leads yet' : `No ${activeStage} leads`}
          description="Tap the button below to add your first lead"
        />
      ) : (
        <ul className="px-4 space-y-2">
          {filtered.map((lead) => (
            <li key={lead.id}>
              <div className={`${STAGE_CONFIG[lead.stage].color} rounded-2xl px-4 py-4 border border-transparent`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900 text-base">{lead.title}</span>
                      {lead.value && (
                        <span className="text-sm font-semibold text-green-700">
                          {formatCurrency(lead.value)}
                        </span>
                      )}
                    </div>
                    {lead.contact && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        {lead.contact.name}
                        {lead.contact.company && ` · ${lead.contact.company}`}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEdit(lead)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/60 text-gray-500"
                      aria-label="Edit lead"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => deleteLead(lead.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-500"
                      aria-label="Delete lead"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Stage pill + quick change */}
                <div className="mt-3 flex items-center justify-between">
                  <button
                    onClick={() => setStagePickerLead(stagePickerLead?.id === lead.id ? null : lead)}
                    className="flex items-center gap-1.5 group"
                    aria-label="Change stage"
                  >
                    <StageBadge stage={lead.stage} />
                    <svg className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  <span className="text-xs text-gray-400">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Inline stage picker (one-tap stage change) */}
                {stagePickerLead?.id === lead.id && (
                  <div className="mt-3 flex flex-wrap gap-1.5 pt-3 border-t border-black/5">
                    {STAGES.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleStageChange(lead, s)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          lead.stage === s
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white/80 text-gray-600 hover:bg-white'
                        }`}
                      >
                        {STAGE_CONFIG[s].label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddButton label="Add Lead" onClick={openAdd} />

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editLead ? 'Edit Lead' : 'New Lead'}
      >
        <LeadForm
          initial={editLead ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  )
}
