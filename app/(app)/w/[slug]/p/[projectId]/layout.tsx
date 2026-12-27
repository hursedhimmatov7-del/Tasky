'use client'

import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, usePathname, useSearchParams } from 'next/navigation'
import Avatar from '@/components/Avatar'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import NavLink from '@/components/NavLink'
import ProjectMark from '@/components/ProjectMark'
import { getProject, getProjectMembers } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'
import { ProjectContext, useWorkspace } from '@/utils/context'

const ProjectLayout = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation()
  const { projectId } = useParams<{ projectId: string }>()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const workspace = useWorkspace()
  const { slug } = workspace

  const project = useQuery({
    queryKey: ['project', slug, projectId],
    queryFn: () => authorizedRequest((token) => getProject(token, slug, projectId)),
  })

  const members = useQuery({
    queryKey: ['project-members', slug, projectId],
    queryFn: () => authorizedRequest((token) => getProjectMembers(token, slug, projectId)),
  })

  if (project.isPending) return <Loading text='Загружаем проект…' />
  if (!project.data) return <LoadError query={project} text='Не удалось загрузить проект.' />

  const base = '/w/' + slug + '/p/' + projectId
  const filters = search && /\/(board|issues)$/.test(pathname) ? '?' + search : ''
  const links = [
    { href: base + '/board' + filters, name: t('Доска') },
    { href: base + '/issues' + filters, name: t('Список') },
    { href: base + '/cycles', name: t('Циклы') },
    { href: base + '/modules', name: t('Модули') },
    { href: base + '/settings', name: t('Настройки') },
  ]

  return (
    <div className='flex flex-1 flex-col gap-6'>
      <header>
        <p className='truncate text-sm text-muted'>
          <Link href={'/w/' + slug + '/projects'} className='hover:text-ink hover:underline focus-visible:outline-accent'>{t('Проекты')}</Link> / <span className='text-ink'>{project.data.name}</span>
        </p>
        <div className='mt-4 flex items-center gap-4'>
          <ProjectMark identifier={project.data.identifier} className='size-11 text-base' />
          <h1 className='min-w-0 text-3xl leading-[1.08] tracking-tight wrap-anywhere sm:text-5xl'>{project.data.name}</h1>
          <span className='hidden self-end text-sm text-muted sm:block'>{project.data.identifier}</span>
          <span className='ml-auto hidden -space-x-2 md:flex'>
            {members.data?.slice(0, 5).map(({ user }) => <Avatar key={user.id} name={user.display_name} src={user.avatar_url} className='size-9 text-xs' />)}
          </span>
        </div>
        <nav aria-label={t('Разделы проекта')} className='tabs mt-7 flex w-fit max-w-full overflow-x-auto rounded-full bg-raised p-1 text-sm [--pill:var(--color-pill)]'>
          {links.map((link) => (
            <NavLink key={link.name} href={link.href} className='shrink-0 rounded-full px-4.5 py-2 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>{link.name}</NavLink>
          ))}
        </nav>
      </header>
      <ProjectContext value={{ ...workspace, project: project.data }}>
        <Fragment key={projectId}>{children}</Fragment>
      </ProjectContext>
    </div>
  )
}

export default ProjectLayout
