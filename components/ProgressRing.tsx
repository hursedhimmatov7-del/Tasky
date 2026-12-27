'use client'

import { useTranslation } from 'react-i18next'
import type { Progress } from '@/types/planning'
import { progressColors } from '@/utils/options'

const parts = ['completed', 'started', 'unstarted'] as const

// Зелёная дуга — готовые задачи, оранжевая — в работе, синяя — ещё не начаты
const ProgressRing = ({ progress, className = 'size-16 text-sm' }: { progress: Progress; className?: string }) => {
  const { t } = useTranslation()
  const arcs = parts.map((group, index) => ({
    group,
    size: progress[group] / (progress.total || 1) * 100,
    start: parts.slice(0, index).reduce((sum, item) => sum + progress[item], 0) / (progress.total || 1) * 100,
  }))

  return (
    <div role='progressbar' aria-label={t('Прогресс')} aria-valuenow={progress.completion_percentage} aria-valuemin={0} aria-valuemax={100}
      className={'relative flex shrink-0 items-center justify-center tabular-nums ' + className}>
      <svg viewBox='0 0 40 40' aria-hidden='true' className='absolute inset-0 -rotate-90' fill='none' strokeWidth='3.5'>
        <circle cx='20' cy='20' r='17' stroke='var(--color-line)' />
        {arcs.filter((arc) => arc.size > 0).map((arc) => (
          <circle key={arc.group} cx='20' cy='20' r='17' pathLength={100} stroke={progressColors[arc.group]} strokeDasharray={arc.size + ' 100'} strokeDashoffset={-arc.start} className='ring-arc' />
        ))}
      </svg>
      {progress.completion_percentage}%
    </div>
  )
}

export default ProgressRing
