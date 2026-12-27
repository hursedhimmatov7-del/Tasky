'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useProject } from '@/utils/context'
import Loading from '@/components/Loading'
import ModuleEditor from '@/components/ModuleEditor'
import DeleteModal from '@/components/DeleteModal'
import LoadError from '@/components/LoadError'
import PlanIssues from '@/components/PlanIssues'
import PlanProgress from '@/components/PlanProgress'
import StatusBadge from '@/components/StatusBadge'
import { moduleStatuses } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { deleteModule, getModule } from '@/tanstack/modules'
import { getProjectMembers } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import { formatRange } from '@/utils/dates'

const ModulePage = () => {
  const { t, i18n } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { moduleId } = useParams<{ moduleId: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { slug, project, canWrite } = useProject()
  const listKey = ['modules', slug, project.id]
  const list = '/w/' + slug + '/p/' + project.id + '/modules'

  const details = useQuery({
    queryKey: [...listKey, moduleId],
    queryFn: () => authorizedRequest((token) => getModule(token, slug, project.id, moduleId)),
  })

  const members = useQuery({
    queryKey: ['project-members', slug, project.id],
    queryFn: () => authorizedRequest((token) => getProjectMembers(token, slug, project.id)),
  })

  const remove = useMutation({
    mutationFn: () => authorizedRequest((token) => deleteModule(token, slug, project.id, moduleId)),
    onSuccess: () => {
      router.replace(list)
      queryClient.removeQueries({ queryKey: [...listKey, moduleId] })
      void queryClient.invalidateQueries({ queryKey: listKey })
      void queryClient.invalidateQueries({ queryKey: ['issues', slug, project.id] })
    },
  })

  if (details.isPending) return <Loading text='Загружаем модуль…' />
  if (!details.data) return <div><LoadError query={details} text='Модуль не найден.' /></div>

  const item = details.data
  const lead = members.data?.find((member) => member.user_id === item.lead_id)?.user

  return (
    <section className='flex flex-col gap-6'>
      <Link href={list} className='-mb-2 flex w-fit items-center gap-1.5 text-sm text-muted hover:text-ink focus-visible:outline-accent'><ArrowLeft size={16} aria-hidden='true' /> {t('Все модули')}</Link>

      <header>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h2 className='text-3xl leading-[1.08] tracking-tight wrap-anywhere'>{item.name}</h2>
            <p className='mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted'>
              <StatusBadge status={item.status} name={t(moduleStatuses[item.status])} />
              {(item.start_date || item.target_date) && <span>{formatRange(item.start_date, item.target_date, i18n.language)}</span>}
              {lead && <span>{t('Руководитель: {{name}}', { name: lead.display_name })}</span>}
            </p>
          </div>
          {canWrite && (
            <div className='flex gap-2 text-sm'>
              <button type='button' onClick={() => setEditorOpen(true)} className='flex items-center gap-1.5 border border-line rounded-full px-4 py-2 hover:bg-raised focus-visible:outline-accent'>
                <Pencil size={15} aria-hidden='true' /> {t('Изменить')}
              </button>
              <button type='button' onClick={() => {
                remove.reset()
                setDeleteOpen(true)
              }} className='flex items-center gap-1.5 bg-danger-soft rounded-full px-4 py-2 text-danger hover:underline focus-visible:outline-accent'>
                <Trash2 size={15} aria-hidden='true' /> {t('Удалить')}
              </button>
            </div>
          )}
        </div>
        {item.description && <p className='mt-4 max-w-170 leading-relaxed wrap-anywhere whitespace-pre-wrap'>{item.description}</p>}
        {item.progress && <PlanProgress progress={item.progress} />}
      </header>

      <PlanIssues kind='modules' id={item.id} name={item.name} />

      {editorOpen && <ModuleEditor item={item} onClose={() => setEditorOpen(false)} />}
      {deleteOpen && (
        <DeleteModal title={t('Удалить модуль?')} text={t('«{{name}}» будет удалён. Его задачи останутся в проекте.', { name: item.name })}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить модуль. Попробуй ещё раз.')) : undefined}
          onClose={() => setDeleteOpen(false)} onDelete={() => remove.mutate()} />
      )}
    </section>
  )
}

export default ModulePage
