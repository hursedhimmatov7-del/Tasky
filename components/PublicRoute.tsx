'use client'

import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getStorage } from '@/tanstack/tanstack'

const PublicRoute = ({ children }: { children: ReactNode }) => {
  if (getStorage()?.access_token) redirect('/workspaces')
  return children
}

export default PublicRoute
