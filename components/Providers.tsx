'use client'

import { useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import '@/utils/i18n'
import { queryClient } from '@/tanstack/tanstack'

const subscribe = () => () => {}

// Сессия, тема и язык лежат в localStorage, поэтому страницы рисуем уже в браузере
const Providers = ({ children }: { children: ReactNode }) => {
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  if (!ready) return null

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

export default Providers
