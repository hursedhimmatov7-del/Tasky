'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import ChromeCheck from '@/components/ChromeCheck'
import Logo from '@/components/Logo'
import SettingsControls from '@/components/SettingsControls'

// filled от 0 до 1: на регистрации галочка дорисовывается вместе с формой
const AuthCard = ({ title, filled = 1, children }: { title: string; filled?: number; children: ReactNode }) => {
  const { t } = useTranslation()

  return (
    <main className='grid min-h-dvh lg:grid-cols-2'>
      <section className='flex flex-col px-5 py-6 sm:px-8'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Logo />
          <SettingsControls />
        </div>
        <div className='m-auto w-full max-w-104 animate-rise py-10'>
          <Link href='/' className='mb-6 flex w-fit items-center gap-1.5 text-sm text-muted hover:text-ink focus-visible:outline-accent'><ArrowLeft size={16} aria-hidden='true' /> {t('На главную')}</Link>
          <h1 className='mb-10 text-4xl leading-[1.08] tracking-tight sm:text-[3.4rem]'>{title}</h1>
          {children}
        </div>
      </section>

      <aside className='night relative m-3 hidden overflow-hidden rounded-[2.25rem] p-9 lg:block'>
        <ChromeCheck filled={0.24 + filled * 0.52} className='absolute inset-0 size-full' />
        <p className='relative max-w-120 animate-rise text-4xl leading-[1.08] tracking-tight xl:text-5xl' style={{ animationDelay: '.15s' }}>{t('Держи доску, спринты и обсуждения в одном месте.')}</p>
      </aside>
    </main>
  )
}

export default AuthCard
