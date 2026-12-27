'use client'

import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import Logo from '@/components/Logo'

const NotFound = () => {
  const { t } = useTranslation()

  return (
    <main className='m-auto flex min-h-dvh w-[90%] max-w-120 flex-col justify-center gap-5'>
      <Logo />
      <h1 className='text-4xl leading-[1.08] tracking-tight sm:text-5xl'>{t('Такой страницы нет')}</h1>
      <p className='text-muted'>{t('Проверь адрес или вернись к своим пространствам.')}</p>
      <Link href='/workspaces' className='w-fit rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>{t('К пространствам')}</Link>
    </main>
  )
}

export default NotFound
