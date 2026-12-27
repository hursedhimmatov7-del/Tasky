'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, CornerDownRight, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useProject } from '@/utils/context'
import Avatar from '@/components/Avatar'
import IssueEditor from '@/components/IssueEditor'
import IssueFilters from '@/components/IssueFilters'
import LabelChip from '@/components/LabelChip'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import PriorityIcon from '@/components/PriorityIcon'
import StateIcon from '@/components/StateIcon'
import { useIssueFilters } from '@/utils/filters'
import { getErrorText } from '@/tanstack/api'
import { getIssues, updateIssue } from '@/tanstack/issues'
import { getLabels } from '@/tanstack/labels'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Issue } from '@/types/issues'
import { formatDate } from '@/utils/dates'

const Board = () => {
  const { t, i18n } = useTranslation()
  const [creatingIn, setCreatingIn] = useState<string | null>(null)
  const [dragged, setDragged] = useState<Issue | null>(null)
  const [overState, setOverState] = useState('')
  const filters = useIssueFilters()
  const queryClient = useQueryClient()
  const { slug, project, members, canWrite } = useProject()
  const issuesKey = ['issues', slug, project.id]

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  const issues = useQuery({
    queryKey: [...issuesKey, 'list', filters],
    queryFn: () => authorizedRequest((token) => getIssues(token, slug, project.id, filters)),
    placeholderData: (previous) => previous,
  })

  const move = useMutation({
    mutationFn: ({ id, stateId }: { id: string; stateId: string }) =>
      authorizedRequest((token) => updateIssue(token, slug, project.id, id, { state_id: stateId })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: issuesKey })
      await queryClient.invalidateQueries({ queryKey: ['cycles', slug, project.id] })
      await queryClient.invalidateQueries({ queryKey: ['modules', slug, project.id] })
    },
  })

  // Пока сервер отвечает, карточка уже стоит в новой колонке
  const boardIssues = issues.data?.map((issue) => move.isPending && issue.id === move.variables.id ? { ...issue, state_id: move.variables.stateId } : issue) ?? []
  const columns = [...states.data ?? []].sort((a, b) => a.order - b.order)
  const closedStates = new Set(columns.filter((state) => state.group === 'completed' || state.group === 'cancelled').map((state) => state.id))
  const today = new Date().toISOString().slice(0, 10)
  const canMove = canWrite && !move.isPending

  function moveIssue(issue: Issue, stateId: string) {
    if (canMove && issue.state_id !== stateId) move.mutate({ id: issue.id, stateId })
  }

  return (
    <section className='flex flex-1 flex-col gap-4'>
      <IssueFilters states={columns} labels={labels.data ?? []} members={members}>
        {canWrite && (
          <button type='button' onClick={() => setCreatingIn('')}
            className='flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новая задача')}
          </button>
        )}
      </IssueFilters>

      {move.isError && <p role='alert' className='rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger'>{t(getErrorText(move.error, 'Не удалось переместить задачу. Попробуй ещё раз.'))}</p>}
      {states.isError && <LoadError query={states} text='Не удалось загрузить статусы.' />}
      {issues.isError && <LoadError query={issues} text='Не удалось загрузить задачи.' />}
      {(states.isPending || issues.isPending) && <Loading text='Загружаем задачи…' />}
      {issues.data?.length === 0 && (
        <p className='text-sm text-muted'>{Object.keys(filters).length ? t('Под эти фильтры ничего не подошло.') : t('Задач пока нет. Создай первую, и она появится в своей колонке.')}</p>
      )}

      {states.data && issues.data && (
        <div className='-mx-4 flex flex-1 snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8'>
          {columns.map((state, index) => {
            const items = boardIssues.filter((issue) => issue.state_id === state.id)
            const canDrop = dragged !== null && dragged.state_id !== state.id

            return (
              <section key={state.id} aria-label={state.name}
                onDragOver={(event) => {
                  if (!canDrop) return
                  event.preventDefault()
                  setOverState(state.id)
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverState('')
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  if (dragged) moveIssue(dragged, state.id)
                  setDragged(null)
                  setOverState('')
                }}
                style={{ backgroundColor: `color-mix(in srgb, ${state.color} ${canDrop && overState === state.id ? 20 : 7}%, var(--color-canvas))`, animationDelay: index * 0.06 + 's' }}
                className='flex w-[82vw] max-w-76 shrink-0 animate-rise snap-start flex-col rounded-3xl p-2.5 transition-colors duration-300 sm:w-76 lg:max-h-[calc(100dvh-7rem)] lg:min-h-96'>
                <header className='flex items-center gap-2 px-2 pt-1.5 pb-3'>
                  <StateIcon group={state.group} color={state.color} />
                  <h2 className='min-w-0 truncate'>{state.name}</h2>
                  <span className='text-muted tabular-nums'>{items.length}</span>
                  {canWrite && (
                    <button type='button' onClick={() => setCreatingIn(state.id)} aria-label={t('Добавить задачу в «{{name}}»', { name: state.name })}
                      className='ml-auto rounded-full p-1.5 text-muted hover:bg-panel hover:text-ink focus-visible:outline-accent'><Plus size={16} aria-hidden='true' /></button>
                  )}
                </header>

                <ul className='flex min-h-20 flex-1 flex-col gap-2.5 overflow-y-auto rounded-2xl'>
                  {items.length === 0 && <li className='px-2 py-2 text-sm text-muted'>{t('Здесь пока нет задач.')}</li>}
                  {items.map((issue) => {
                    const children = issues.data.filter((item) => item.parent_id === issue.id)
                    const closed = closedStates.has(issue.state_id)

                    return (
                      <li key={issue.id} className={move.variables?.id === issue.id ? 'animate-drop' : undefined}>
                        <Link href={'/w/' + slug + '/p/' + project.id + '/issues/' + issue.id} draggable={canMove}
                          aria-keyshortcuts={canMove ? 'Alt+ArrowLeft Alt+ArrowRight' : undefined}
                          onDragStart={(event) => {
                            event.dataTransfer.effectAllowed = 'move'
                            event.dataTransfer.setData('text/plain', issue.title)
                            setDragged(issue)
                          }}
                          onDragEnd={() => {
                            setDragged(null)
                            setOverState('')
                          }}
                          onKeyDown={(event) => {
                            const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
                            const next = columns[index + step]
                            if (!event.altKey || !step || !next) return
                            event.preventDefault()
                            moveIssue(issue, next.id)
                          }}
                          className={'shine block rounded-2xl border border-line bg-panel p-4 hover:shadow-lg hover:shadow-black/5 focus-visible:-outline-offset-2 focus-visible:outline-accent ' + (canMove ? 'cursor-grab ' : '') + (dragged?.id === issue.id ? 'opacity-40' : '')}>
                          <span className='flex items-center justify-between text-xs text-muted tabular-nums'>
                            {project.identifier}-{issue.sequence_id} <PriorityIcon priority={issue.priority} />
                          </span>
                          <span className={'mt-1.5 block wrap-anywhere leading-snug ' + (closed ? 'text-muted line-through' : '')}>{issue.title}</span>
                          {issue.labels.length > 0 && (
                            <span className='mt-2.5 flex flex-wrap gap-1.5'>
                              {issue.labels.map(({ label }) => <LabelChip key={label.id} name={label.name} color={label.color} />)}
                            </span>
                          )}
                          {(issue.due_date || children.length > 0 || issue.assignees.length > 0) && (
                            <span className='mt-3 flex min-h-6 items-center gap-3 text-xs text-muted tabular-nums'>
                              {issue.due_date && (
                                <time dateTime={issue.due_date.slice(0, 10)} className={'flex items-center gap-1 ' + (!closed && issue.due_date.slice(0, 10) < today ? 'text-danger' : '')}>
                                  <CalendarDays size={14} aria-hidden='true' /> {formatDate(issue.due_date, i18n.language)}
                                </time>
                              )}
                              {children.length > 0 && (
                                <span title={t('Подзадачи')} className='flex items-center gap-1'>
                                  <CornerDownRight size={14} aria-hidden='true' /> {children.filter((item) => closedStates.has(item.state_id)).length}/{children.length}
                                </span>
                              )}
                              <span className='ml-auto flex -space-x-1'>
                                {issue.assignees.slice(0, 3).map(({ user }) => <Avatar key={user.id} name={user.display_name} src={user.avatar_url} />)}
                              </span>
                            </span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}

      {creatingIn !== null && <IssueEditor stateId={creatingIn} onClose={() => setCreatingIn(null)} />}
    </section>
  )
}

export default Board
