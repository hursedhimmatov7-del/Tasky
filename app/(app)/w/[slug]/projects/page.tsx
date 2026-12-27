'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useWorkspace } from '@/utils/context'
import LoadError from '@/components/LoadError'
import Loading from '@/components/Loading'
import ProjectEditor from '@/components/ProjectEditor'
import ProjectMark from '@/components/ProjectMark'
import { getProjects } from '@/tanstack/projects'
import { authorizedRequest } from '@/tanstack/tanstack'

const Projects = () => {
  const { t } = useTranslation()
  const [editorOpen, setEditorOpen] = useState(false)
  const { slug, canManage } = useWorkspace()

  const projects = useQuery({
    queryKey: ['projects', slug],
    queryFn: () => authorizedRequest((token) => getProjects(token, slug)),
  })

  return (
    <section className='flex flex-col gap-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <h1 className='text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Проекты')}</h1>
        {canManage && (
          <button type='button' onClick={() => setEditorOpen(true)}
            className='flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>
            <Plus size={17} aria-hidden='true' /> {t('Новый проект')}
          </button>
        )}
      </header>

      {projects.isPending && <Loading text='Загружаем проекты…' />}
      {projects.isError && <LoadError query={projects} text='Не удалось загрузить проекты.' />}
      {projects.data?.length === 0 && (
        <div className='rounded-3xl border border-dashed border-line px-6 py-14 text-center'>
          <p className='text-2xl tracking-tight'>{t('Проектов пока нет')}</p>
          <p className='mt-1 text-muted'>{canManage ? t('Создай первый и добавь в него задачи.') : t('Их может создать админ пространства.')}</p>
        </div>
      )}

      {!!projects.data?.length && (
        <ul className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {projects.data.map((project) => (
            <li key={project.id} className={project.is_archived ? 'opacity-60' : undefined}>
              <Link href={'/w/' + slug + '/p/' + project.id + '/board'} className='shine flex h-full flex-col sm:min-h-44 rounded-3xl border border-line bg-panel p-6 hover:shadow-xl hover:shadow-black/5 focus-visible:outline-accent'>
                <span className='flex items-start gap-4'>
                  <ProjectMark identifier={project.identifier} className='size-12 text-base' />
                  <span className='min-w-0'>
                    <span className='block text-2xl leading-tight tracking-tight wrap-anywhere'>{project.name}</span>
                    <span className='mt-1 block text-sm text-muted'>{project.is_archived ? t('В архиве') : project.identifier}</span>
                  </span>
                </span>
                <span className='mt-4 line-clamp-2 text-sm leading-relaxed text-muted'>{project.description || t('Без описания')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {editorOpen && <ProjectEditor onClose={() => setEditorOpen(false)} />}
    </section>
  )
}

export default Projects
