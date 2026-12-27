'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useProject } from '@/utils/context'
import Avatar from '@/components/Avatar'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import ModuleEditor from '@/components/ModuleEditor'
import ProgressBar from '@/components/ProgressBar'
import StatusBadge from '@/components/StatusBadge'
import { moduleStatuses } from '@/utils/options'
import { getModules } from '@/tanstack/modules'
import { getProjectMembers } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import { formatRange } from '@/utils/dates'

const Modules = () => {
  const { t, i18n } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const { slug, project, canWrite } = useProject()

  const modules = useQuery({
    queryKey: ['modules', slug, project.id],
    queryFn: () => authorizedRequest((token) => getModules(token, slug, project.id)),
  })

  const members = useQuery({
    queryKey: ['project-members', slug, project.id],
    queryFn: () => authorizedRequest((token) => getProjectMembers(token, slug, project.id)),
  })

  return (
    <section className='flex flex-col gap-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-3xl leading-[1.08] tracking-tight'>{t('Модули')}</h2>
          <p className='mt-2 text-muted'>{t('Модуль собирает задачи одной большой функции. Задача может быть в нескольких модулях.')}</p>
        </div>
        {canWrite && (
          <button type='button' onClick={() => setEditorOpen(true)}
            className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новый модуль')}
          </button>
        )}
      </header>

      {modules.isPending && <Loading text='Загружаем модули…' />}
      {modules.isError && <LoadError query={modules} text='Не удалось загрузить модули.' />}
      {modules.data?.length === 0 && <p className='text-muted'>{t('Модулей пока нет.')}</p>}

      {!!modules.data?.length && (
        <ul className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {modules.data.map((item) => {
            const lead = members.data?.find((member) => member.user_id === item.lead_id)?.user

            return (
              <li key={item.id}>
                <Link href={'/w/' + slug + '/p/' + project.id + '/modules/' + item.id} className='shine flex h-full flex-col rounded-3xl border border-line bg-panel p-6 hover:shadow-xl hover:shadow-black/5 focus-visible:outline-accent'>
                  <span className='flex items-start justify-between gap-3'>
                    <span className='text-2xl leading-tight tracking-tight wrap-anywhere'>{item.name}</span>
                    <StatusBadge status={item.status} name={t(moduleStatuses[item.status])} />
                  </span>
                  <span className='mt-1.5 mb-5 line-clamp-2 text-sm leading-relaxed text-muted'>{item.description || t('Без описания')}</span>
                  <span className='mt-auto flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm text-muted'>
                    {lead ? <span className='flex min-w-0 items-center gap-2'><Avatar name={lead.display_name} src={lead.avatar_url} /> <span className='truncate'>{lead.display_name}</span></span> : <span>{t('Без руководителя')}</span>}
                    <span className='flex items-center gap-1.5'><CalendarDays size={15} aria-hidden='true' /> {item.start_date || item.target_date ? formatRange(item.start_date, item.target_date, i18n.language) : t('Без дат')}</span>
                  </span>
                  {item.progress && (
                    <>
                      <span className='mt-4 mb-2 flex justify-between text-sm tabular-nums'>
                        <span className='text-muted'>{t('Готово {{done}} из {{total}}', { done: item.progress.completed, total: item.progress.total })}</span>
                        <span>{item.progress.completion_percentage}%</span>
                      </span>
                      <ProgressBar progress={item.progress} />
                    </>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {editorOpen && <ModuleEditor onClose={() => setEditorOpen(false)} />}
    </section>
  )
}

export default Modules
