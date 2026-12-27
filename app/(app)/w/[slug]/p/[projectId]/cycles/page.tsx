'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useProject } from '@/utils/context'
import CycleEditor from '@/components/CycleEditor'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import ProgressBar from '@/components/ProgressBar'
import StatusBadge from '@/components/StatusBadge'
import { getCycles } from '@/tanstack/cycles'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { CycleStatus } from '@/types/planning'
import { formatRange } from '@/utils/dates'
import { cycleStatuses } from '@/utils/options'

const tabs: { status: CycleStatus; name: string; empty: string }[] = [
  { status: 'active', name: 'Идут сейчас', empty: 'Сейчас нет активных циклов.' },
  { status: 'upcoming', name: 'Впереди', empty: 'Будущих циклов пока нет.' },
  { status: 'completed', name: 'Завершены', empty: 'Завершённых циклов пока нет.' },
]

const Cycles = () => {
  const { t, i18n } = useTranslation()
  const [status, setStatus] = useState<CycleStatus>('active')
  const [editorOpen, setEditorOpen] = useState(false)
  const { slug, project, canWrite } = useProject()

  const cycles = useQuery({
    queryKey: ['cycles', slug, project.id],
    queryFn: () => authorizedRequest((token) => getCycles(token, slug, project.id)),
  })
  const visible = cycles.data?.filter((cycle) => cycle.status === status)

  return (
    <section className='flex flex-col gap-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-3xl leading-[1.08] tracking-tight'>{t('Циклы')}</h2>
          <p className='mt-2 text-muted'>{t('Цикл — это спринт с датами, а его статус считается сам.')}</p>
        </div>
        {canWrite && (
          <button type='button' onClick={() => setEditorOpen(true)}
            className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новый цикл')}
          </button>
        )}
      </header>

      <div className='tabs flex w-fit max-w-full overflow-x-auto rounded-full bg-raised p-1 text-sm [--pill:var(--color-pill)]'>
        {tabs.map((tab) => (
          <button key={tab.status} type='button' aria-pressed={status === tab.status} onClick={() => setStatus(tab.status)}
            className='shrink-0 rounded-full px-4.5 py-2 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>
            {t(tab.name)} <span className='ml-0.5 text-muted tabular-nums'>{cycles.data?.filter((cycle) => cycle.status === tab.status).length}</span>
          </button>
        ))}
      </div>

      {cycles.isPending && <Loading text='Загружаем циклы…' />}
      {cycles.isError && <LoadError query={cycles} text='Не удалось загрузить циклы.' />}
      {visible?.length === 0 && <p className='text-muted'>{t(tabs.find((tab) => tab.status === status)?.empty ?? '')}</p>}

      {!!visible?.length && (
        <ul className='flex flex-col gap-4'>
          {visible.map((cycle) => (
            <li key={cycle.id}>
              <Link href={'/w/' + slug + '/p/' + project.id + '/cycles/' + cycle.id} className='shine block rounded-3xl border border-line bg-panel p-6 hover:shadow-xl hover:shadow-black/5 focus-visible:outline-accent'>
                <span className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                  <span className='text-2xl leading-tight tracking-tight wrap-anywhere'>{cycle.name}</span>
                  <StatusBadge status={cycle.status} name={t(cycleStatuses[cycle.status])} />
                  <span className='text-sm text-muted sm:ml-auto'>{cycle.start_date || cycle.end_date ? formatRange(cycle.start_date, cycle.end_date, i18n.language) : t('Без дат')}</span>
                </span>
                {cycle.description && <span className='mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted'>{cycle.description}</span>}
                {cycle.progress && (
                  <span className='mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm tabular-nums'>
                    <span className='flex min-w-40 flex-1'><ProgressBar progress={cycle.progress} /></span>
                    <span>{cycle.progress.completion_percentage}%</span>
                    <span className='text-muted'>{t('Готово {{done}} из {{total}}', { done: cycle.progress.completed, total: cycle.progress.total })}</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {editorOpen && <CycleEditor onClose={() => setEditorOpen(false)} onSaved={(cycle) => setStatus(cycle.status)} />}
    </section>
  )
}

export default Cycles
