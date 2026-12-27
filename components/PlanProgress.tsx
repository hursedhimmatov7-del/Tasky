'use client'

import { useTranslation } from 'react-i18next'
import type { Progress } from '@/types/planning'
import { progressColors, progressOrder, stateGroups } from '@/utils/options'
import ProgressBar from '@/components/ProgressBar'
import ProgressRing from '@/components/ProgressRing'

const PlanProgress = ({ progress }: { progress: Progress }) => {
  const { t } = useTranslation()

  return (
    <section aria-label={t('Прогресс')} className='mt-6 flex flex-col items-center gap-6 border-t border-line pt-6 sm:flex-row sm:gap-8'>
      <ProgressRing progress={progress} className='size-28 text-2xl tracking-tight' />
      <div className='w-full min-w-0 flex-1'>
        <p className='mb-2.5 flex items-baseline justify-between gap-3 text-sm'>
          <span>{t('Прогресс')}</span>
          <span className='text-muted tabular-nums'>{t('Готово {{done}} из {{total}}', { done: progress.completed, total: progress.total })}</span>
        </p>
        <ProgressBar progress={progress} className='h-1.5' />
        <dl className='mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm'>
          {progressOrder.map((group) => (
            <div key={group} className='flex items-center gap-2'>
              <span aria-hidden='true' style={{ backgroundColor: progressColors[group] }} className='size-2.5 rounded-full' />
              <dt className='text-muted'>{t(stateGroups[group])}</dt>
              <dd className='tabular-nums'>{progress[group]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default PlanProgress
