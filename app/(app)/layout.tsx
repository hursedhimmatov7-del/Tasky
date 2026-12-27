'use client'

import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import LoadError from '@/components/LoadError'
import { restoreStorage, sessionKey } from '@/tanstack/tanstack'
import { SessionContext } from '@/utils/context'
import { withReturn } from '@/utils/path'

const SessionLayout = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation()
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: restoreStorage,
    staleTime: Infinity,
  })

  if (session.isPending) return <p className='m-auto w-[92%] max-w-360 py-8' role='status'>{t('Проверяем сессию…')}</p>
  if (session.isError && !session.data) {
    return <main className='m-auto w-[92%] max-w-360 py-8'><LoadError query={session} text='Не удалось обновить сессию.' /></main>
  }
  if (!session.data) redirect(withReturn('/login', window.location.pathname + window.location.search))

  return <SessionContext value={session.data}>{children}</SessionContext>
}

export default SessionLayout
