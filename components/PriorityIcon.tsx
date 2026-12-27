'use client'

import { useTranslation } from 'react-i18next'
import { priorities } from '@/utils/options'
import type { Priority } from '@/types/issues'

const levels = { urgent: 4, high: 3, medium: 2, low: 1, none: 0 }

const PriorityIcon = ({ priority }: { priority: Priority }) => {
  const { t } = useTranslation()
  const color = priority === 'urgent' ? 'fill-danger' : priority === 'high' ? 'fill-warm' : priority === 'medium' ? 'fill-sky' : 'fill-done'

  return (
    <svg role='img' aria-label={t(priorities[priority])} viewBox='0 0 16 14' className='h-3.5 w-4 shrink-0'>
      {[0, 1, 2, 3].map((index) => (
        <rect key={index} x={index * 4} y={9 - index * 3} width='3' height={5 + index * 3} rx='1'
          className={index < levels[priority] ? color : 'fill-line'} />
      ))}
    </svg>
  )
}

export default PriorityIcon
