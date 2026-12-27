'use client'

import NavLink from '@/components/NavLink'
import { useProject } from '@/utils/context'
import { useTranslation } from 'react-i18next'

const SettingsNav = () => {
  const { t } = useTranslation()
  const { slug, project } = useProject()
  const base = '/w/' + slug + '/p/' + project.id + '/settings'

  return (
    <nav aria-label={t('Настройки проекта')} className='tabs flex gap-1 overflow-x-auto text-sm [--pill:var(--color-raised)] lg:flex-col'>
      <NavLink exact href={base} className='shrink-0 rounded-full px-4 py-2.5 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>{t('Общее и участники')}</NavLink>
      <NavLink href={base + '/states'} className='shrink-0 rounded-full px-4 py-2.5 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>{t('Статусы')}</NavLink>
      <NavLink href={base + '/labels'} className='shrink-0 rounded-full px-4 py-2.5 text-muted hover:text-ink focus-visible:-outline-offset-2 focus-visible:outline-accent'>{t('Метки')}</NavLink>
    </nav>
  )
}

export default SettingsNav
