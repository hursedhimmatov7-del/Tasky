'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import IssueEditor from '@/components/IssueEditor'
import IssueFilters from '@/components/IssueFilters'
import IssueList from '@/components/IssueList'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import { useIssueFilters } from '@/utils/filters'
import { priorityOrder } from '@/utils/options'
import { getIssues } from '@/tanstack/issues'
import { getLabels } from '@/tanstack/labels'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Issue } from '@/types/issues'

const sorts: Record<string, (a: Issue, b: Issue) => number> = {
  manual: () => 0,
  created: (a, b) => b.created_at.localeCompare(a.created_at),
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
  priority: (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority),
  due: (a, b) => (a.due_date ?? '9').localeCompare(b.due_date ?? '9'),
}

const Issues = () => {
  const { t } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const [grouped, setGrouped] = useState(true)
  const [sort, setSort] = useState('manual')
  const filters = useIssueFilters()
  const { slug, project, members, canWrite } = useProject()

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  const issues = useQuery({
    queryKey: ['issues', slug, project.id, 'list', filters],
    queryFn: () => authorizedRequest((token) => getIssues(token, slug, project.id, filters)),
    placeholderData: (previous) => previous,
  })

  return (
    <section className='flex flex-col gap-6'>
      <IssueFilters states={states.data ?? []} labels={labels.data ?? []} members={members}>
        <select aria-label={t('Группировка')} value={grouped ? 'state' : 'none'} onChange={(event) => setGrouped(event.target.value === 'state')}
          className='h-10 rounded-xl border border-line bg-canvas px-3 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
          <option value='state'>{t('По статусам')}</option>
          <option value='none'>{t('Одним списком')}</option>
        </select>
        <select aria-label={t('Сортировка')} value={sort} onChange={(event) => setSort(event.target.value)}
          className='h-10 rounded-xl border border-line bg-canvas px-3 text-sm hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
          <option value='manual'>{t('Обычный порядок')}</option>
          <option value='created'>{t('Сначала новые')}</option>
          <option value='updated'>{t('Недавно изменённые')}</option>
          <option value='priority'>{t('По приоритету')}</option>
          <option value='due'>{t('По сроку')}</option>
        </select>
        {canWrite && (
          <button type='button' onClick={() => setEditorOpen(true)}
            className='flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новая задача')}
          </button>
        )}
      </IssueFilters>

      {states.isError && <LoadError query={states} text='Не удалось загрузить статусы.' />}
      {issues.isError && <LoadError query={issues} text='Не удалось загрузить задачи.' />}
      {(states.isPending || issues.isPending) && <Loading text='Загружаем задачи…' />}
      {issues.data?.length === 0 && (
        <p className='text-muted'>{Object.keys(filters).length ? t('Под эти фильтры ничего не подошло.') : t('Задач пока нет. Создай первую, и она появится здесь.')}</p>
      )}
      {states.data && !!issues.data?.length && (
        <IssueList base={'/w/' + slug + '/p/' + project.id} identifier={project.identifier} issues={[...issues.data].sort(sorts[sort])} states={states.data} grouped={grouped} />
      )}

      {editorOpen && <IssueEditor onClose={() => setEditorOpen(false)} />}
    </section>
  )
}

export default Issues
