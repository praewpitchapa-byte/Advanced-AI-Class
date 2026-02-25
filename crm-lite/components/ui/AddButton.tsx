// Sticky "+ Add" floating action button for mobile screens

interface AddButtonProps {
  label?: string
  onClick: () => void
}

export default function AddButton({ label = 'Add', onClick }: AddButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-4 z-30 flex items-center gap-2 bg-indigo-600 text-white font-semibold px-5 py-3.5 rounded-full shadow-lg hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
      aria-label={label}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
      </svg>
      <span>{label}</span>
    </button>
  )
}
