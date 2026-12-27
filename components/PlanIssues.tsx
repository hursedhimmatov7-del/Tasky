'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import { getErrorText } from '@/tanstack/api'
import { addCycleIssues, removeCycleIssue } from '@/tanstack/cycles'
import { getIssues } from '@/tanstack/issues'
import { addModuleIssues, removeModuleIssue } from '@/tanstack/modules'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { PlanKind } from '@/types/planning'
import IssueList from '@/components/IssueList'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'

const PlanIssues = ({ kind, id, name }: { kind: PlanKind; id: string; name: string }) => {
  const { t } = useTranslation()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const queryClient = useQueryClient()
  const { slug, project, canWrite } = useProject()
  const issuesKey = ['issues', slug, project.id]
  const filters = kind === 'cycles' ? { cycle: id } : { module: id }

  const issues = useQuery({
    queryKey: [...issuesKey, 'list', filters],
    queryFn: () => authorizedRequest((token) => getIssues(token, slug, project.id, filters)),
  })

  const allIssues = useQuery({
    queryKey: [...issuesKey, 'list', {}],
    queryFn: () => authorizedRequest((token) => getIssues(token, slug, project.id)),
    enabled: pickerOpen,
  })

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: issuesKey })
    await queryClient.invalidateQueries({ queryKey: [kind, slug, project.id] })
  }

  const add = useMutation({
    mutationFn: (issueIds: string[]) => authorizedRequest((token) => kind === 'cycles'
      ? addCycleIssues(token, slug, project.id, id, issueIds)
      : addModuleIssues(token, slug, project.id, id, issueIds)),
    onSuccess: async () => {
      await refresh()
      setPickerOpen(false)
    },
  })

  const remove = useMutation({
    mutationFn: (issueId: string) => authorizedRequest((token) => kind === 'cycles'
      ? removeCycleIssue(token, slug, project.id, id, issueId)
      : removeModuleIssue(token, slug, project.id, id, issueId)),
    onSuccess: refresh,
  })

  const linked = new Set(issues.data?.map((issue) => issue.id))
  const available = allIssues.data?.filter((issue) => !linked.has(issue.id)
    && (project.identifier + '-' + issue.sequence_id + ' ' + issue.title).toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <section>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <h3 className='text-2xl tracking-tight'>{t('Задачи')}</h3>
        {canWrite && (
          <button type='button' disabled={!issues.data} onClick={() => {
            add.reset()
            setSearch('')
            setSelected([])
            setPickerOpen(true)
          }} className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
            <Plus size={17} aria-hidden='true' /> {t('Добавить задачи')}
          </button>
        )}
      </div>

      {remove.isError && <p role='alert' className='mb-3 text-sm text-danger'>{t(getErrorText(remove.error, 'Не удалось убрать задачу. Попробуй ещё раз.'))}</p>}
      {issues.isPending && <Loading text='Загружаем задачи…' />}
      {issues.isError && <LoadError query={issues} text='Не удалось загрузить задачи.' />}
      {issues.data?.length === 0 && <p className='text-muted'>{t('Здесь пока нет задач.')}</p>}
      {!!issues.data?.length && states.data && (
        <IssueList base={'/w/' + slug + '/p/' + project.id} identifier={project.identifier} issues={issues.data} states={states.data}
          busy={remove.isPending} onRemove={canWrite ? (issueId) => remove.mutate(issueId) : undefined} />
      )}

      {pickerOpen && (
        <Modal title={t('Добавить задачи в «{{name}}»', { name })} busy={add.isPending} onClose={() => setPickerOpen(false)}>
          <input type='search' autoFocus aria-label={t('Поиск задач')} placeholder={t('Поиск задач')} value={search} onChange={(event) => setSearch(event.target.value)}
            className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          <ul className='mt-3 max-h-72 overflow-y-auto'>
            {allIssues.isPending && <li role='status' className='py-3 text-sm text-muted'>{t('Загружаем задачи…')}</li>}
            {allIssues.isError && <li><LoadError query={allIssues} text='Не удалось загрузить задачи.' /></li>}
            {available?.length === 0 && <li className='py-3 text-sm text-muted'>{t('Подходящих задач нет.')}</li>}
            {available?.map((issue) => (
              <li key={issue.id}>
                <label className='flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-raised'>
                  <input type='checkbox' disabled={add.isPending} checked={selected.includes(issue.id)} className='size-4 shrink-0 accent-accent'
                    onChange={(event) => setSelected(event.target.checked ? [...selected, issue.id] : selected.filter((item) => item !== issue.id))} />
                  <span className='min-w-18 shrink-0 whitespace-nowrap text-muted tabular-nums'>{project.identifier}-{issue.sequence_id}</span>
                  <span className='min-w-0 truncate'>{issue.title}</span>
                </label>
              </li>
            ))}
          </ul>
          {kind === 'cycles' && <p className='mt-3 text-xs text-muted'>{t('Если задача уже в другом цикле, она перейдёт в этот.')}</p>}
          {add.isError && <p role='alert' className='mt-3 text-sm text-danger'>{t(getErrorText(add.error, 'Не удалось добавить задачи. Попробуй ещё раз.'))}</p>}
          <div className='mt-6 flex flex-wrap justify-end gap-2'>
            <button type='button' disabled={add.isPending} onClick={() => setPickerOpen(false)}
              className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
            <button type='button' disabled={add.isPending || !selected.length} onClick={() => add.mutate(selected)}
              className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
              {add.isPending ? t('Добавляем…') : t('Добавить выбранные ({{count}})', { count: selected.length })}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default PlanIssues
