'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import ChromeCheck from '@/components/ChromeCheck'
import { BoardScene, CycleScene, TalkScene } from '@/components/FeatureScenes'
import Logo from '@/components/Logo'
import ProgressRing from '@/components/ProgressRing'
import PublicRoute from '@/components/PublicRoute'
import SettingsControls from '@/components/SettingsControls'

const tasks = ['Собрать требования', 'Нарисовать экраны', 'Подключить вход', 'Настроить доску', 'Позвать команду']

const features = [
  { Scene: BoardScene, name: 'Двигай задачи по доске', text: 'Перетащи задачу в другую колонку, и статус сменится у всей команды. Те же задачи и фильтры открываются списком.' },
  { Scene: CycleScene, name: 'Работай циклами', text: 'Спринт с датами начала и конца. Tasky сам покажет, какие циклы идут, какие впереди и сколько работы готово.' },
  { Scene: TalkScene, name: 'Обсуждай прямо в задаче', text: 'Комментарии и история изменений лежат внутри задачи, а уведомления подскажут, где тебя ждут.' },
]

const Home = () => {
  const { t } = useTranslation()
  const [done, setDone] = useState([0, 1])
  const left = tasks.map((_, index) => index).filter((index) => !done.includes(index))
  const progress = {
    total: tasks.length,
    backlog: 0,
    unstarted: Math.max(0, left.length - 1),
    started: Math.min(1, left.length),
    completed: done.length,
    cancelled: 0,
    completion_percentage: done.length / tasks.length * 100,
  }
  // Отметка в списке сразу переносит карточку на доске
  const columns = [
    { name: 'Не начато', color: 'var(--color-sky)', items: left.slice(1) },
    { name: 'В работе', color: 'var(--color-warm)', items: left.slice(0, 1) },
    { name: 'Готово', color: 'var(--color-done)', items: done },
  ]

  function toggleTask(index: number) {
    setDone(done.includes(index) ? done.filter((item) => item !== index) : [...done, index])
  }

  return (
    <PublicRoute>
      <header className='fixed inset-x-3 top-3 z-30 flex items-center justify-between gap-3 rounded-full border border-line/70 bg-canvas/80 py-2 pr-2 pl-5 backdrop-blur-xl sm:inset-x-5 sm:top-4'>
        <Logo />
        <div className='flex items-center gap-1 sm:gap-3'>
          <SettingsControls />
          <Link href='/login' className='rounded-full bg-accent px-5 py-2.5 text-sm text-canvas hover:bg-accent-hover focus-visible:outline-accent'>{t('Войти')}</Link>
        </div>
      </header>

      <div className='relative flex min-h-dvh flex-col overflow-hidden px-5 sm:px-10'>
        <ChromeCheck className='absolute inset-x-0 bottom-0 h-[58%] w-full sm:h-[76%] lg:h-full' />

        <section className='relative pt-28 sm:pt-36'>
          <h1 className='max-w-210 text-[2.5rem] leading-[1.04] tracking-tight sm:text-6xl sm:leading-[1.02] lg:text-[5rem]'>
            {t('Задачи команды, доведённые до конца').split(' ').map((word, index) => (
              <Fragment key={index}>
                <span className='-mb-[.2em] inline-block overflow-y-clip pb-[.2em]'>
                  <span className='inline-block animate-lift' style={{ animationDelay: index * 0.07 + 's' }}>{word}</span>
                </span>{' '}
              </Fragment>
            ))}
          </h1>
          <div className='animate-rise' style={{ animationDelay: '.45s' }}>
            <p className='mt-7 max-w-110 leading-relaxed text-muted sm:text-lg'>{t('Доска, спринты и обсуждения в одном месте. Видно, что сделать, кому и к какому сроку.')}</p>
            <Link href='/register' className='shine mt-9 inline-block rounded-full bg-accent px-7 py-4 text-canvas hover:bg-accent-hover focus-visible:outline-accent'>{t('Создать пространство')}</Link>
          </div>
        </section>
      </div>

      <main>
        <section className='px-5 pt-20 pb-24 sm:px-10 sm:pt-32 sm:pb-36'>
          <div className='reveal flex flex-wrap items-end justify-between gap-8'>
            <h2 className='max-w-190 text-4xl text-balance leading-[1.04] tracking-tight sm:text-6xl'>{t('Отметь задачу, и доска обновится')}</h2>
            <ProgressRing progress={progress} className='size-28 text-2xl tracking-tight' />
          </div>

          <div className='mt-12 grid gap-x-10 gap-y-12 sm:mt-16 lg:grid-cols-2'>
            <ul className='flex flex-col gap-1'>
              {tasks.map((task, index) => (
                <li key={task}>
                  <label className='flex cursor-pointer items-center gap-4 rounded-3xl px-4 py-4 text-xl tracking-tight transition-colors hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-accent sm:text-3xl'>
                    <input type='checkbox' checked={done.includes(index)} onChange={() => toggleTask(index)} className='sr-only' />
                    <span aria-hidden='true' className={'flex size-8 shrink-0 items-center justify-center rounded-[.7rem] border-2 transition-colors ' + (done.includes(index) ? 'border-accent bg-accent text-canvas' : 'border-line')}>
                      {done.includes(index) && <Check size={18} strokeWidth={3} className='animate-drop' />}
                    </span>
                    <span className={'transition-colors ' + (done.includes(index) ? 'text-muted' : '')}>{t(task)}</span>
                  </label>
                </li>
              ))}
            </ul>

            <div aria-hidden='true' className='grid min-h-90 grid-cols-3 gap-2 sm:gap-3'>
              {columns.map((column) => (
                <div key={column.name} style={{ backgroundColor: `color-mix(in srgb, ${column.color} 10%, var(--color-canvas))` }} className='rounded-3xl p-2 text-sm sm:p-3'>
                  <p className='flex justify-between gap-2 px-1.5 pt-1.5 pb-3 font-medium'>{t(column.name)} <span className='text-muted tabular-nums'>{column.items.length}</span></p>
                  <div className='flex flex-col gap-2'>
                    {column.items.map((index) => (
                      <p key={index} className='animate-drop rounded-2xl border border-line bg-panel p-2.5 leading-snug wrap-anywhere sm:p-4'>
                        <span className='mb-1.5 block text-xs text-muted'>SITE-{index + 1}</span> {t(tasks[index])}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='night aurora unfold relative isolate mx-3 overflow-clip rounded-[2.5rem] px-4 pt-16 pb-4 sm:px-7 sm:pt-28 sm:pb-7'>
          <h2 className='px-2 text-4xl leading-[1.04] tracking-tight sm:text-7xl'>{t('Как вести проект')}</h2>
          <div className='mt-12 grid gap-3 sm:mt-24 sm:gap-4 lg:grid-cols-3'>
            {features.map(({ Scene, name, text }) => (
              <article key={name} className='scene flex flex-col rounded-[2rem] bg-white/6 p-3'>
                <Scene />
                <h3 className='mt-6 px-3 text-2xl leading-tight tracking-tight'>{t(name)}</h3>
                <p className='mt-3 max-w-95 px-3 pb-5 leading-relaxed text-muted'>{t(text)}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className='flex flex-wrap items-end justify-between gap-x-8 gap-y-10 px-5 py-20 sm:px-10 sm:py-32'>
        <div className='reveal'>
          <p className='max-w-190 text-4xl text-balance leading-[1.04] font-medium tracking-tight sm:text-7xl'>{t('Собери команду в Tasky')}</p>
          <p className='mt-6 text-muted sm:text-lg'>{t('Создай пространство и позови коллег по ссылке.')}</p>
        </div>
        <Link href='/register' className='shine rounded-full bg-accent px-7 py-4 text-canvas hover:bg-accent-hover focus-visible:outline-accent'>{t('Создать аккаунт')}</Link>
      </footer>
    </PublicRoute>
  )
}

export default Home
