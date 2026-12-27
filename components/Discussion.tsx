'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useProject } from '@/utils/context'
import { priorities } from '@/utils/options'
import { getErrorText } from '@/tanstack/api'
import { createComment, deleteComment, getActivity, getComments, updateComment } from '@/tanstack/comments'
import { getLabels } from '@/tanstack/labels'
import { getStates } from '@/tanstack/states'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Activity, Comment, Priority } from '@/types/issues'
import { formatDate, formatTime } from '@/utils/dates'
import Avatar from '@/components/Avatar'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'

const Discussion = ({ issueId }: { issueId: string }) => {
  const { t, i18n } = useTranslation()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null)
  const [deletingId, setDeletingId] = useState('')
  const queryClient = useQueryClient()
  const { slug, project, members, user } = useProject()
  const commentsKey = ['comments', issueId]

  const comments = useQuery({
    queryKey: commentsKey,
    queryFn: () => authorizedRequest((token) => getComments(token, slug, project.id, issueId)),
  })

  const activity = useQuery({
    queryKey: ['issues', slug, project.id, 'activity', issueId],
    queryFn: () => authorizedRequest((token) => getActivity(token, slug, project.id, issueId)),
  })

  const states = useQuery({
    queryKey: ['states', slug, project.id],
    queryFn: () => authorizedRequest((token) => getStates(token, slug, project.id)),
  })

  const labels = useQuery({
    queryKey: ['labels', slug, project.id],
    queryFn: () => authorizedRequest((token) => getLabels(token, slug, project.id)),
  })

  const add = useMutation({
    mutationFn: (body: string) => authorizedRequest((token) => createComment(token, slug, project.id, issueId, body)),
    onSuccess: async () => {
      setText('')
      await queryClient.invalidateQueries({ queryKey: commentsKey })
    },
  })

  const save = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => authorizedRequest((token) => updateComment(token, slug, project.id, issueId, id, body)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentsKey })
      setEditing(null)
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => authorizedRequest((token) => deleteComment(token, slug, project.id, issueId, id)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentsKey })
      setDeletingId('')
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (text.trim() && !add.isPending) add.mutate(text.trim())
  }

  function saveEditing() {
    if (editing?.body.trim() && !save.isPending) save.mutate({ id: editing.id, body: editing.body.trim() })
  }

  function getName(field: string, value: string | null) {
    if (!value) return t('нет')
    if (field === 'state') return states.data?.find((state) => state.id === value)?.name ?? t('неизвестно')
    if (field === 'label') return labels.data?.find((label) => label.id === value)?.name ?? t('неизвестно')
    if (field === 'user') return members.find((member) => member.user_id === value)?.user.display_name ?? t('неизвестно')
    if (field === 'priority') return t(priorities[value as Priority] ?? value)
    return formatDate(value, i18n.language)
  }

  function describe({ action, field, old_value: from, new_value: to }: Activity) {
    if (action === 'issue.created') return t('Задача создана')
    if (action === 'issue.assignee_added') return t('Назначен исполнитель: {{name}}', { name: getName('user', to) })
    if (action === 'issue.assignee_removed') return t('Исполнитель снят: {{name}}', { name: getName('user', from) })
    if (action === 'issue.label_added') return t('Добавлена метка: {{name}}', { name: getName('label', to) })
    if (action === 'issue.label_removed') return t('Убрана метка: {{name}}', { name: getName('label', from) })
    if (action === 'issue.attachment_added') return t('Прикреплён файл')
    if (action === 'issue.attachment_removed') return t('Файл удалён')
    if (action !== 'issue.updated') return ''
    if (field === 'state_id') return t('Статус: {{from}} → {{to}}', { from: getName('state', from), to: getName('state', to) })
    if (field === 'priority') return t('Приоритет: {{from}} → {{to}}', { from: getName('priority', from), to: getName('priority', to) })
    if (field === 'title') return t('Новое название: «{{title}}»', { title: to })
    if (field === 'description') return t(to ? 'Описание изменено' : 'Описание удалено')
    if (field === 'start_date') return to ? t('Дата начала: {{date}}', { date: getName('date', to) }) : t('Дата начала убрана')
    if (field === 'due_date') return to ? t('Срок: {{date}}', { date: getName('date', to) }) : t('Срок убран')
    if (field === 'parent_id') return t(to ? 'Задача стала подзадачей' : 'Задача больше не подзадача')
    return t('Задача изменена')
  }

  const feed: { id: string; date: string; comment?: Comment; entry?: Activity }[] = [
    ...(comments.data ?? []).map((comment) => ({ id: comment.id, date: comment.created_at, comment })),
    ...(activity.data ?? []).map((entry) => ({ id: entry.id, date: entry.created_at, entry })).filter(({ entry }) => describe(entry)),
  ].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <section>
      <h2 className='text-2xl tracking-tight'>{t('Обсуждение')}</h2>
      {comments.isPending && <Loading text='Загружаем комментарии…' className='mt-3' />}
      {comments.isError && <div className='mt-3'><LoadError query={comments} text='Не удалось загрузить комментарии.' /></div>}

      <ol className='mt-4 flex flex-col gap-4'>
        {feed.map(({ id, date, comment, entry }) => {
          if (entry) {
            return (
              <li key={id} className='flex flex-wrap gap-x-2 pl-11 text-sm text-muted'>
                <span className='min-w-0 wrap-anywhere'>{describe(entry)}</span>
                <span>({entry.actor.display_name}, <time dateTime={date}>{formatTime(date, i18n.language)}</time>)</span>
              </li>
            )
          }
          if (!comment) return null

          return (
            <li key={id} className='flex gap-3'>
              <Avatar name={comment.author.display_name} src={comment.author.avatar_url} className='size-8 text-xs' />
              <div className='min-w-0 flex-1'>
                <p className='flex flex-wrap items-baseline gap-x-2 text-sm'>
                  <span>{comment.author.display_name}</span>
                  <time dateTime={date} className='text-xs text-muted'>{formatTime(date, i18n.language)}</time>
                  {comment.updated_at !== comment.created_at && !comment.deleted_at && <span className='text-xs text-muted'>{t('изменено')}</span>}
                </p>

                {comment.deleted_at && <p className='mt-1 text-sm text-muted'>{t('Комментарий удалён')}</p>}
                {!comment.deleted_at && editing?.id !== comment.id && <p className='mt-1 leading-relaxed wrap-anywhere whitespace-pre-wrap'>{comment.body}</p>}

                {editing?.id === comment.id && (
                  <div className='mt-2'>
                    <textarea autoFocus aria-label={t('Комментарий')} rows={3} disabled={save.isPending} value={editing.body}
                      onChange={(event) => setEditing({ ...editing, body: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') setEditing(null)
                        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) saveEditing()
                      }}
                      className='w-full rounded-xl border border-line bg-canvas px-4 py-2.5 hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
                    {save.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(save.error, 'Не удалось сохранить комментарий.'))}</p>}
                    <div className='mt-1.5 flex gap-2 text-sm'>
                      <button type='button' disabled={save.isPending || !editing.body.trim()} onClick={saveEditing}
                        className='rounded-full bg-accent px-3 py-1.5 text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{save.isPending ? t('Сохраняем…') : t('Сохранить')}</button>
                      <button type='button' disabled={save.isPending} onClick={() => setEditing(null)} className='rounded-full px-3 py-1.5 hover:bg-raised focus-visible:outline-accent'>{t('Отмена')}</button>
                    </div>
                  </div>
                )}

                {comment.author.id === user.id && !comment.deleted_at && editing?.id !== comment.id && (
                  <div className='mt-1 flex flex-wrap gap-4 text-xs text-muted'>
                    {deletingId === comment.id ? (
                      <>
                        <button type='button' disabled={remove.isPending} onClick={() => remove.mutate(comment.id)}
                          className='text-danger hover:underline focus-visible:outline-accent'>{remove.isPending ? t('Удаляем…') : t('Точно удалить')}</button>
                        <button type='button' onClick={() => setDeletingId('')} className='hover:text-ink focus-visible:outline-accent'>{t('Отмена')}</button>
                        {remove.isError && <span role='alert' className='text-danger'>{t(getErrorText(remove.error, 'Не удалось удалить комментарий.'))}</span>}
                      </>
                    ) : (
                      <>
                        <button type='button' onClick={() => {
                          save.reset()
                          setEditing({ id: comment.id, body: comment.body })
                        }} className='hover:text-ink focus-visible:outline-accent'>{t('Изменить')}</button>
                        <button type='button' onClick={() => {
                          remove.reset()
                          setDeletingId(comment.id)
                        }} className='hover:text-danger focus-visible:outline-accent'>{t('Удалить')}</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <form onSubmit={submit} className='mt-6 flex flex-col items-end gap-2'>
        <textarea rows={2} aria-label={t('Новый комментарий')} placeholder={t('Напиши комментарий')} value={text} disabled={add.isPending}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) event.currentTarget.form?.requestSubmit()
          }}
          className='w-full rounded-xl border border-line bg-canvas px-4 py-3 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none' />
        {add.isError && <p role='alert' className='self-start text-sm text-danger'>{t(getErrorText(add.error, 'Не удалось отправить комментарий. Попробуй ещё раз.'))}</p>}
        <button type='submit' disabled={add.isPending || !text.trim()}
          className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>{add.isPending ? t('Отправляем…') : t('Отправить')}</button>
      </form>
    </section>
  )
}

export default Discussion
