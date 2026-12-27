'use client'

import { useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { CheckCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import { useWorkspace } from '@/utils/context'
import Avatar from '@/components/Avatar'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import { getErrorText } from '@/tanstack/api'
import { getIssue } from '@/tanstack/issues'
import { getNotifications, readAllNotifications, readNotification } from '@/tanstack/notifications'
import { getProjects } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import type { Notification } from '@/types/notifications'
import { formatTime } from '@/utils/dates'

const texts = {
  issue_assigned: 'Тебе назначена задача',
  comment_added: 'Новый комментарий к задаче',
  mentioned: 'Тебя упомянули в задаче',
}

const Notifications = () => {
  const { t, i18n } = useTranslation()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { slug } = useWorkspace()
  const notificationsKey = ['notifications', slug]

  const notifications = useInfiniteQuery({
    queryKey: [...notificationsKey, unreadOnly ? 'unread' : 'all'],
    queryFn: ({ pageParam }) => authorizedRequest((token) => getNotifications(token, slug, {
      limit: 50,
      read: unreadOnly ? 'false' : undefined,
      cursor: pageParam || undefined,
    })),
    initialPageParam: '',
    getNextPageParam: (page) => page.next_cursor,
    refetchInterval: 30_000,
  })

  // В уведомлении нет проекта, поэтому ищем задачу по проектам пространства
  const open = useMutation({
    mutationFn: async (notification: Notification) => {
      if (!notification.is_read) await authorizedRequest((token) => readNotification(token, slug, notification.id))
      const issueId = notification.issue_id
      if (!issueId) return ''

      const projects = await queryClient.fetchQuery({
        queryKey: ['projects', slug],
        queryFn: () => authorizedRequest((token) => getProjects(token, slug)),
      })
      for (const project of projects) {
        try {
          await authorizedRequest((token) => getIssue(token, slug, project.id, issueId))
          return '/w/' + slug + '/p/' + project.id + '/issues/' + issueId
        } catch (error) {
          if (!isAxiosError(error) || error.response?.status !== 404) throw error
        }
      }
      throw new Error('Задача не найдена')
    },
    onSuccess: (path) => {
      if (path) router.push(path)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKey }),
  })

  const readAll = useMutation({
    mutationFn: () => authorizedRequest((token) => readAllNotifications(token, slug)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationsKey }),
  })

  const items = notifications.data?.pages.flatMap((page) => page.data) ?? []
  const unreadCount = notifications.data?.pages[0].unread_count ?? 0
  const busy = open.isPending || readAll.isPending

  return (
    <section className='flex max-w-200 flex-col gap-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <h1 className='text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Уведомления')}</h1>
        <button type='button' disabled={!unreadCount || busy} onClick={() => readAll.mutate()}
          className='flex items-center gap-2 border border-line rounded-full px-4 py-2.5 text-sm hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>
          <CheckCheck size={17} aria-hidden='true' /> {readAll.isPending ? t('Отмечаем…') : t('Прочитать все')}
        </button>
      </header>

      <div className='tabs flex w-fit max-w-full overflow-x-auto rounded-full bg-raised p-1 text-sm [--pill:var(--color-pill)]'>
        <button type='button' aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}
          className='shrink-0 rounded-full px-4.5 py-2 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>{t('Все')}</button>
        <button type='button' aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}
          className='shrink-0 rounded-full px-4.5 py-2 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>
          {t('Непрочитанные')} <span className='tabular-nums'>{unreadCount || ''}</span>
        </button>
      </div>

      {open.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(open.error, 'Не удалось открыть задачу. Возможно, её уже удалили.'))}</p>}
      {readAll.isError && <p role='alert' className='text-sm text-danger'>{t(getErrorText(readAll.error, 'Не удалось отметить уведомления. Попробуй ещё раз.'))}</p>}
      {notifications.isPending && <Loading text='Загружаем уведомления…' />}
      {notifications.isError && <LoadError query={notifications} text='Не удалось загрузить уведомления.' />}
      {notifications.isSuccess && items.length === 0 && <p className='text-muted'>{unreadOnly ? t('Всё прочитано.') : t('Уведомлений пока нет. Они появятся, когда тебе назначат задачу или ответят в обсуждении.')}</p>}

      {items.length > 0 && (
        <ul className='divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel'>
          {items.map((item) => (
            <li key={item.id} className={item.is_read ? undefined : 'bg-raised/60'}>
              <button type='button' disabled={busy || (item.is_read && !item.issue_id)} aria-busy={open.isPending && open.variables.id === item.id} onClick={() => open.mutate(item)}
                className='flex w-full items-center gap-4 px-4 py-4 text-left enabled:hover:bg-raised focus-visible:outline-accent'>
                <Avatar name={item.actor.display_name} src={item.actor.avatar_url} className='size-10 text-sm' />
                <span className='min-w-0 flex-1'>
                  <span className={item.is_read ? 'block text-muted' : 'block'}>{t(texts[item.type])}</span>
                  <span className='block text-sm text-muted'>{item.actor.display_name}, <time dateTime={item.created_at}>{formatTime(item.created_at, i18n.language)}</time></span>
                </span>
                {!item.is_read && <span role='img' aria-label={t('Не прочитано')} className='size-2.5 shrink-0 rounded-full bg-warm' />}
              </button>
            </li>
          ))}
        </ul>
      )}
      {notifications.hasNextPage && (
        <button type='button' disabled={notifications.isFetching} onClick={() => notifications.fetchNextPage()}
          className='w-fit border border-line rounded-full px-4 py-2.5 text-sm hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{notifications.isFetchingNextPage ? t('Загружаем…') : t('Показать ещё')}</button>
      )}
    </section>
  )
}

export default Notifications
