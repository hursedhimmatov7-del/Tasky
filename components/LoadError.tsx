'use client'

import { useTranslation } from 'react-i18next'
import { getErrorText } from '@/tanstack/api'

type LoadErrorProps = {
  query: { error: unknown; isFetching: boolean; refetch: () => unknown }
  text: string
}

const LoadError = ({ query, text }: LoadErrorProps) => {
  const { t } = useTranslation()

  return (
    <div className='flex flex-wrap items-center gap-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm'>
      <p role='alert' className='text-danger'>{t(getErrorText(query.error, text))}</p>
      <button type='button' disabled={query.isFetching} onClick={() => query.refetch()}
        className='underline underline-offset-4 focus-visible:outline-accent disabled:opacity-60'>{t('Повторить')}</button>
    </div>
  )
}

export default LoadError
