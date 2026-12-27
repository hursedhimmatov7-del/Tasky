'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Plus, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useProject } from '@/utils/context'
import Avatar from '@/components/Avatar'
import DeleteModal from '@/components/DeleteModal'
import Discussion from '@/components/Discussion'
import IssueEditor from '@/components/IssueEditor'
import IssueList from '@/components/IssueList'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import { priorities, priorityOrder } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { addAssignee, addIssueLabel, deleteIssue, getIssue, getIssues, removeAssignee, removeIssueLabel, updateIssue } from '@/tanstack/issues'
import { getLabels } from '@/tanstack/labels'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Issue, IssueUpdateInput, Priority } from '@/types/issues'
import { formatTime, toApiDate } from '@/utils/dates'

const IssueDetails = () => {
  const { t, i18n } = useTranslation()
  const [subtaskOpen, setSubtaskOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { issueId } = useParams<{ issueId: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { slug, project, members, canWrite } = useProject()
  const issuesKey = ['issues', slug, project.id]
  const issueKey = [...issuesKey, 'detail', issueId]
  const base = '/w/' + slug + '/p/' + project.id

  const details = useQuery({
    queryKey: issueKey,
    queryFn: () => authorizedRequest((token) => getIssue(token, slug, project.id, issueId)),
  })

  const issues = useQuery({
    queryKey: [...issuesKey, 'list', {}],
    queryFn: () => authorizedRequest((token) => getIssues(token, slug, project.id)),
  })

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  const change = useMutation({
    mutationFn: (request: (token: string) => Promise<unknown>) => authorizedRequest(request),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: issuesKey })
      await queryClient.invalidateQueries({ queryKey: ['cycles', slug, project.id] })
      await queryClient.invalidateQueries({ queryKey: ['modules', slug, project.id] })
    },
  })

  const remove = useMutation({
    mutationFn: () => authorizedRequest((token) => deleteIssue(token, slug, project.id, issueId)),
    onSuccess: () => {
      router.replace(base + '/board')
      queryClient.removeQueries({ queryKey: issueKey })
      void queryClient.invalidateQueries({ queryKey: [...issuesKey, 'list'] })
    },
  })

  // Новое значение показываем сразу, а после ответа сервера обновляем данные
  function edit(values: IssueUpdateInput) {
    void queryClient.cancelQueries({ queryKey: issueKey })
    queryClient.setQueryData<Issue>(issueKey, (current) => current && { ...current, ...values })
    change.mutate((token) => updateIssue(token, slug, project.id, issueId, values))
  }

  if (details.isPending) return <Loading text='Загружаем задачу…' />
  if (!details.data) return <div><LoadError query={details} text='Задача не найдена.' /></div>

  const issue = details.data
  const parent = issues.data?.find((item) => item.id === issue.parent_id)
  const children = issues.data?.filter((item) => item.parent_id === issue.id) ?? []
  const finished = children.filter((item) => states.data?.some((state) => state.id === item.state_id && state.group === 'completed'))
  const freeMembers = members.filter((member) => !issue.assignees.some((item) => item.user_id === member.user_id))
  const freeLabels = labels.data?.filter((label) => !issue.labels.some((item) => item.label.id === label.id)) ?? []
  const disabled = !canWrite || change.isPending

  return (
    <div className='grid animate-rise gap-y-8 lg:-mx-8 lg:-my-6 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_21rem] lg:grid-rows-[auto_1fr]'>
      <article key={issue.id} className='min-w-0 lg:px-8 lg:pt-6'>
        <div className='flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted tabular-nums'>
          <Link href={base + '/board'} className='flex items-center gap-1 hover:text-ink focus-visible:outline-accent'><ChevronLeft size={16} aria-hidden='true' /> {t('Доска')}</Link>
          <span className='text-ink'>{project.identifier}-{issue.sequence_id}</span>
          {parent && <Link href={base + '/issues/' + parent.id} className='text-accent underline underline-offset-4 focus-visible:outline-accent'>{t('Часть задачи {{number}}', { number: project.identifier + '-' + parent.sequence_id })}</Link>}
          {change.isPending && <span role='status'>{t('Сохраняем…')}</span>}
          {change.isError && <span role='alert' className='text-danger'>{t(getErrorText(change.error, 'Не удалось сохранить изменения.'))}</span>}
          {change.isSuccess && <span role='status' className='text-accent'>{t('Сохранено')}</span>}
          {canWrite && (
            <button type='button' onClick={() => {
              remove.reset()
              setDeleteOpen(true)
            }} className='ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-2 text-danger hover:bg-danger-soft focus-visible:outline-accent'>
              <Trash2 size={15} aria-hidden='true' /> {t('Удалить')}
            </button>
          )}
        </div>

        <textarea key={'title' + issue.title} aria-label={t('Название')} rows={1} maxLength={500} readOnly={!canWrite} defaultValue={issue.title}
          onKeyDown={(event) => {
            if (event.key === 'Escape') event.currentTarget.value = issue.title
            if (event.key === 'Enter' || event.key === 'Escape') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          onBlur={(event) => {
            const title = event.target.value.trim()
            if (title && title !== issue.title) edit({ title })
            else event.target.value = issue.title
          }}
          className='mt-2 -ml-3 field-sizing-content w-[calc(100%+1.5rem)] resize-none rounded-2xl px-3 py-2 text-3xl leading-tight tracking-tight not-read-only:hover:bg-raised focus-visible:bg-transparent focus-visible:outline-accent sm:text-[2.6rem] sm:leading-[1.05]' />
        <textarea key={'description' + issue.description} aria-label={t('Описание')} readOnly={!canWrite} defaultValue={issue.description ?? ''}
          placeholder={canWrite ? t('Добавь описание') : t('Без описания')}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            event.currentTarget.value = issue.description ?? ''
            event.currentTarget.blur()
          }}
          onBlur={(event) => {
            const description = event.target.value.trim()
            if (description !== (issue.description ?? '')) edit({ description: description || null })
          }}
          className='mt-1 -ml-3 field-sizing-content min-h-24 w-[calc(100%+1.5rem)] resize-none rounded-2xl px-3 py-2 leading-relaxed placeholder:text-muted not-read-only:hover:bg-raised focus-visible:bg-transparent focus-visible:outline-accent' />

      </article>

      <aside className='border-y border-line py-6 text-sm lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-y-0 lg:border-l lg:p-6'>
        <div className='flex flex-col gap-3 lg:sticky lg:top-22'>
          <h2 className='mb-1 text-xl tracking-tight'>{t('Свойства')}</h2>
          <label className='grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-muted'>{t('Статус')}
            <select disabled={disabled} value={issue.state_id} onChange={(event) => edit({ state_id: event.target.value })}
              className='h-10 w-full rounded-xl border border-line bg-canvas px-3 text-ink hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              {states.data?.map((state) => <option key={state.id} value={state.id}>{state.name}</option>)}
            </select>
          </label>
          <label className='grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-muted'>{t('Приоритет')}
            <select disabled={disabled} value={issue.priority} onChange={(event) => edit({ priority: event.target.value as Priority })}
              className='h-10 w-full rounded-xl border border-line bg-canvas px-3 text-ink hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
              {priorityOrder.map((priority) => <option key={priority} value={priority}>{t(priorities[priority])}</option>)}
            </select>
          </label>
          <label className='grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-muted'>{t('Дата начала')}
            <input key={issue.start_date} type='date' disabled={disabled} defaultValue={issue.start_date?.slice(0, 10)}
              onBlur={(event) => {
                if (event.target.value !== (issue.start_date?.slice(0, 10) ?? '')) edit({ start_date: toApiDate(event.target.value) })
              }}
              className='h-10 w-full rounded-xl border border-line bg-canvas px-3 text-ink hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </label>
          <label className='grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-muted'>{t('Срок')}
            <input key={issue.due_date} type='date' disabled={disabled} defaultValue={issue.due_date?.slice(0, 10)}
              onBlur={(event) => {
                if (event.target.value !== (issue.due_date?.slice(0, 10) ?? '')) edit({ due_date: toApiDate(event.target.value) })
              }}
              className='h-10 w-full rounded-xl border border-line bg-canvas px-3 text-ink hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
          </label>

          <div className='grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2'>
            <span className='pt-2.5 text-muted'>{t('Исполнители')}</span>
            <div className='flex min-w-0 flex-col justify-center gap-1.5'>
              {issue.assignees.map(({ user }) => (
                <span key={user.id} className='flex items-center gap-2'>
                  <Avatar name={user.display_name} src={user.avatar_url} /> <span className='min-w-0 flex-1 truncate'>{user.display_name}</span>
                  {canWrite && <button type='button' disabled={disabled} aria-label={t('Снять {{name}}', { name: user.display_name })}
                    onClick={() => change.mutate((token) => removeAssignee(token, slug, project.id, issue.id, user.id))}
                    className='p-1 text-muted hover:text-danger focus-visible:outline-accent'><X size={15} aria-hidden='true' /></button>}
                </span>
              ))}
              {!canWrite && !issue.assignees.length && <span>{t('Не назначен')}</span>}
              {canWrite && freeMembers.length > 0 && (
                <select aria-label={t('Назначить исполнителя')} disabled={disabled} value='' onChange={(event) => {
                  const userId = event.target.value
                  change.mutate((token) => addAssignee(token, slug, project.id, issue.id, userId))
                }} className='h-10 w-full rounded-xl border border-line bg-canvas px-3 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                  <option value='' disabled>{t('Назначить…')}</option>
                  {freeMembers.map(({ user }) => <option key={user.id} value={user.id}>{user.display_name}</option>)}
                </select>
              )}
            </div>
          </div>

          <div className='grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2'>
            <span className='pt-2.5 text-muted'>{t('Метки')}</span>
            <div className='flex min-w-0 flex-col justify-center gap-1.5'>
              {issue.labels.map(({ label }) => (
                <span key={label.id} className='flex items-center gap-2'>
                  <span aria-hidden='true' className='size-3 shrink-0 rounded-full' style={{ backgroundColor: label.color }} /> <span className='min-w-0 flex-1 truncate'>{label.name}</span>
                  {canWrite && <button type='button' disabled={disabled} aria-label={t('Убрать метку {{name}}', { name: label.name })}
                    onClick={() => change.mutate((token) => removeIssueLabel(token, slug, project.id, issue.id, label.id))}
                    className='p-1 text-muted hover:text-danger focus-visible:outline-accent'><X size={15} aria-hidden='true' /></button>}
                </span>
              ))}
              {!issue.labels.length && !freeLabels.length && <span>{t('Без метки')}</span>}
              {canWrite && freeLabels.length > 0 && (
                <select aria-label={t('Добавить метку')} disabled={disabled} value='' onChange={(event) => {
                  const labelId = event.target.value
                  change.mutate((token) => addIssueLabel(token, slug, project.id, issue.id, labelId))
                }} className='h-10 w-full rounded-xl border border-line bg-canvas px-3 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none'>
                  <option value='' disabled>{t('Добавить…')}</option>
                  {freeLabels.map((label) => <option key={label.id} value={label.id}>{label.name}</option>)}
                </select>
              )}
            </div>
          </div>
          <p className='mt-3 border-t border-line pt-4 text-xs leading-relaxed text-muted'>
            {t('Создана {{date}}', { date: formatTime(issue.created_at, i18n.language) })}<br />
            {t('Изменена {{date}}', { date: formatTime(issue.updated_at, i18n.language) })}
          </p>
        </div>
      </aside>

      <div className='min-w-0 lg:px-8 lg:pb-10'>
        {!issue.parent_id && (
          <section className='mb-10'>
            <div className='mb-2 flex items-center justify-between gap-3'>
              <h2 className='text-2xl tracking-tight'>{t('Подзадачи')}</h2>
              {children.length > 0 && <span className='mr-auto text-muted tabular-nums'>{finished.length}/{children.length}</span>}
              {canWrite && (
                <button type='button' onClick={() => setSubtaskOpen(true)} className='flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent'>
                  <Plus size={16} aria-hidden='true' /> {t('Добавить')}
                </button>
              )}
            </div>
            {children.length === 0
              ? <p className='text-sm text-muted'>{t('Подзадач пока нет.')}</p>
              : <IssueList base={base} identifier={project.identifier} issues={children} states={states.data ?? []} grouped={false} />}
          </section>
        )}

        <Discussion key={issue.id} issueId={issue.id} />
      </div>

      {subtaskOpen && <IssueEditor parentId={issue.id} onClose={() => setSubtaskOpen(false)} />}
      {deleteOpen && (
        <DeleteModal title={t('Удалить задачу?')} text={t('Задача «{{name}}» исчезнет у всей команды вместе с комментариями и файлами. Вернуть её нельзя.', { name: issue.title })}
          busy={remove.isPending} error={remove.isError ? t(getErrorText(remove.error, 'Не удалось удалить задачу. Попробуй ещё раз.')) : undefined}
          onClose={() => setDeleteOpen(false)} onDelete={() => remove.mutate()} />
      )}
    </div>
  )
}

export default IssueDetails
