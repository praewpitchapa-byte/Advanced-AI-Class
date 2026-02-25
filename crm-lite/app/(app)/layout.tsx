'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/layout/BottomNav'
import TopBar from '@/components/layout/TopBar'

// Layout wrapping all authenticated app pages
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  // Simple auth check — classroom password gate
  useEffect(() => {
    const authed = sessionStorage.getItem('crm-auth')
    if (!authed) router.replace('/login')
  }, [router])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top bar (desktop only — mobile shows in-page headers) */}
      <TopBar />

      {/* Main content — padded to avoid bottom nav overlap */}
      <main className="flex-1 pb-24 pt-0 max-w-2xl w-full mx-auto px-0">
        {children}
      </main>

      {/* Bottom navigation (mobile-first, always visible) */}
      <BottomNav />
    </div>
  )
}
