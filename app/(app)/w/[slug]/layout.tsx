'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bell, ChevronsUpDown, LayoutGrid, Menu, Plus, Settings, UsersRound, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { useSession, WorkspaceContext } from '@/utils/context'
import AccountMenu from '@/components/AccountMenu'
import IssueSearch from '@/components/IssueSearch'
import LoadError from '@/components/LoadError'
import Logo from '@/components/Logo'
import NavLink from '@/components/NavLink'
import ProjectEditor from '@/components/ProjectEditor'
import ProjectMark from '@/components/ProjectMark'
import { getNotifications } from '@/tanstack/notifications'
import { getProjects } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import { getMembers, getWorkspace } from '@/tanstack/workspaces'
import type { WorkspaceContext as Workspace } from '@/types/context'
import { getTone } from '@/utils/tones'

const WorkspaceLayout = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const { slug, projectId } = useParams<{ slug: string; projectId?: string }>()
  const pathname = usePathname()
  const session = useSession()

  const workspace = useQuery({
    queryKey: ['workspace', slug],
    queryFn: () => authorizedRequest((token) => getWorkspace(token, slug)),
  })

  const members = useQuery({
    queryKey: ['members', slug],
    queryFn: () => authorizedRequest((token) => getMembers(token, slug)),
  })

  const projects = useQuery({
    queryKey: ['projects', slug],
    queryFn: () => authorizedRequest((token) => getProjects(token, slug)),
  })

  const unread = useQuery({
    queryKey: ['notifications', slug, 'count'],
    queryFn: () => authorizedRequest((token) => getNotifications(token, slug, { limit: 1 })),
    select: (page) => page.unread_count,
    refetchInterval: 30_000,
  })

  const role = members.data?.find((member) => member.user_id === session.user.id)?.role
  const canManage = role === 'owner' || role === 'admin'
  const context: Workspace = {
    ...session,
    slug,
    members: members.data ?? [],
    canManage,
    canWrite: canManage || role === 'member',
  }
  const activeProjects = projects.data?.filter((project) => !project.is_archived)
  const name = workspace.data?.name ?? slug
  const base = '/w/' + slug

  const linkStyle = 'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-muted hover:text-ink focus-visible:outline-accent'

  return (
    <WorkspaceContext value={context}>
      <div className='flex min-h-dvh flex-col lg:flex-row'>
        <header className='sticky top-0 z-30 flex items-center gap-1 border-b border-line bg-canvas/80 px-4 py-3 backdrop-blur-xl lg:hidden'>
          <button type='button' aria-expanded={menuOpen} aria-controls='sidebar' aria-label={t('Открыть меню')} onClick={() => setMenuOpen(true)}
            className='-ml-2 rounded-full p-2 hover:bg-raised focus-visible:outline-accent'><Menu size={21} aria-hidden='true' /></button>
          <Logo to='/workspaces' />
          <NavLink href={base + '/notifications'} className='relative ml-auto rounded-full p-2 hover:bg-raised focus-visible:outline-accent'>
            <Bell size={20} aria-label={t('Уведомления')} />
            {!!unread.data && <span aria-hidden='true' className='absolute top-0.5 right-0.5 size-2.5 rounded-full bg-warm' />}
          </NavLink>
        </header>

        {menuOpen && <div aria-hidden='true' onClick={() => setMenuOpen(false)} className='fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300 lg:hidden starting:opacity-0' />}

        <aside id='sidebar' onKeyDown={(event) => {
          if (event.key === 'Escape') setMenuOpen(false)
        }} className={'fixed inset-y-0 left-0 z-50 flex w-68 flex-col gap-5 border-r border-line bg-canvas px-3 py-5 transition-[translate,visibility] duration-400 ease-out lg:visible lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-64 lg:shrink-0 lg:translate-x-0 ' + (menuOpen ? '' : 'invisible -translate-x-full')}>
          <div className='flex items-center justify-between px-3'>
            <Logo to='/workspaces' />
            <button type='button' aria-label={t('Закрыть меню')} onClick={() => setMenuOpen(false)} className='rounded-full p-2 text-muted hover:bg-raised hover:text-ink focus-visible:outline-accent lg:hidden'><X size={20} aria-hidden='true' /></button>
          </div>

          <Link href='/workspaces' title={t('Сменить пространство')} className='flex items-center gap-3 rounded-2xl border border-line px-3 py-2.5 hover:bg-raised focus-visible:outline-accent'>
            <ProjectMark identifier={name} className='size-8 text-xs' />
            <span className='min-w-0 flex-1 truncate'>{name}</span>
            <ChevronsUpDown size={15} aria-hidden='true' className='mr-1 shrink-0 text-muted' />
          </Link>

          <nav aria-label={t('Разделы пространства')} onClick={() => setMenuOpen(false)} className='tabs flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto text-sm [--pill-radius:1rem] [--pill:var(--color-raised)]'>
            <NavLink href={base + '/notifications'} className={linkStyle}>
              <Bell size={17} aria-hidden='true' /> {t('Уведомления')}
              {!!unread.data && <span className='ml-auto rounded-full bg-accent px-2 text-xs leading-5 text-canvas tabular-nums'>{unread.data > 99 ? '99+' : unread.data}</span>}
            </NavLink>
            <NavLink href={base + '/members'} className={linkStyle}><UsersRound size={17} aria-hidden='true' /> {t('Участники')}</NavLink>
            <NavLink href={base + '/settings'} className={linkStyle}><Settings size={17} aria-hidden='true' /> {t('Настройки')}</NavLink>

            <div className='mt-5 flex items-center gap-1'>
              <NavLink href={base + '/projects'} className={'flex-1 ' + linkStyle}><LayoutGrid size={17} aria-hidden='true' /> {t('Проекты')}</NavLink>
              {canManage && (
                <button type='button' aria-label={t('Новый проект')} title={t('Новый проект')} onClick={() => setEditorOpen(true)}
                  className='rounded-full p-2.5 text-muted hover:bg-raised hover:text-ink focus-visible:outline-accent'><Plus size={17} aria-hidden='true' /></button>
              )}
            </div>
            <ul className='flex flex-col gap-0.5'>
              {activeProjects?.map((project) => (
                <li key={project.id}>
                  <NavLink href={base + '/p/' + project.id} className={'group ' + linkStyle}>
                    <span aria-hidden='true' style={{ backgroundColor: getTone(project.identifier) }} className='mx-1 size-3 shrink-0 rounded-full' />
                    <span className='min-w-0 flex-1 truncate'>{project.name}</span>
                    <span className='max-w-14 truncate text-xs'>{project.identifier}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className='border-t border-line pt-3'><AccountMenu session={session} up /></div>
        </aside>

        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='sticky top-0 z-20 hidden h-16 shrink-0 items-center gap-3 border-b border-line bg-canvas/80 px-8 backdrop-blur-xl lg:flex'>
            <p className='min-w-0 flex-1 truncate text-sm text-muted'>{name}</p>
            {projectId && <IssueSearch key={pathname} base={base + '/p/' + projectId} className='w-80' />}
            <NavLink href={base + '/notifications'} className='relative flex size-10 items-center justify-center rounded-full hover:bg-raised focus-visible:outline-accent aria-[current=page]:bg-raised'>
              <Bell size={18} aria-label={t('Уведомления')} />
              {!!unread.data && <span aria-hidden='true' className='absolute top-1.5 right-1.5 size-2.5 rounded-full bg-warm ring-2 ring-canvas' />}
            </NavLink>
          </div>

          <main className='flex w-full min-w-0 flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8'>
            {workspace.isError ? <LoadError query={workspace} text='Не удалось открыть пространство.' /> : children}
          </main>
        </div>
      </div>

      {editorOpen && <ProjectEditor onClose={() => setEditorOpen(false)} />}
    </WorkspaceContext>
  )
}

export default WorkspaceLayout
