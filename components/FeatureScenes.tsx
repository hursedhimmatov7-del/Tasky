'use client'

import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/Avatar'

// Сценки двигаются от прокрутки, сами анимации лежат в globals.css
const lines = (
  <>
    <span className='block h-1.5 w-2/5 rounded-full bg-muted/50' />
    <span className='mt-2 block h-1.5 w-4/5 rounded-full bg-muted/50' />
  </>
)

export const BoardScene = () => (
  <div aria-hidden='true' className='grid h-60 grid-cols-3 gap-2 rounded-3xl bg-canvas p-3'>
    {['var(--color-sky)', 'var(--color-warm)', 'var(--color-done)'].map((color, index) => (
      <div key={color} style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)` }} className='rounded-2xl'>
        <span style={{ backgroundColor: color }} className='mx-3 mt-3 mb-3 block size-2.5 rounded-full' />
        {index === 2 && (
          <div className='scene-travel relative z-10 mx-1.5 rounded-xl bg-white p-3 shadow-xl shadow-black/40'>
            <span className='block h-1.5 w-2/5 rounded-full bg-black/25' />
            <span className='mt-2 block h-1.5 w-4/5 rounded-full bg-black/70' />
          </div>
        )}
        {index < 2 && <div className='mx-1.5 mt-15 rounded-xl bg-raised p-3'>{lines}</div>}
        {index === 0 && <div className='mx-1.5 mt-2 rounded-xl bg-raised p-3'>{lines}</div>}
      </div>
    ))}
  </div>
)

// Четырнадцать делений, по одному на день спринта
export const CycleScene = () => (
  <div aria-hidden='true' className='relative flex h-60 items-center justify-center rounded-3xl bg-canvas'>
    <svg viewBox='0 0 120 120' className='size-46 -rotate-90' fill='none' strokeWidth='11'>
      <defs>
        <linearGradient id='cycle-shine' x1='0' y1='0' x2='1' y2='1'>
          <stop stopColor='#6fbfff' /><stop offset='.5' stopColor='#b39dff' /><stop offset='1' stopColor='#ff8f6b' />
        </linearGradient>
        <mask id='cycle-days'><circle cx='60' cy='60' r='52' pathLength={14} strokeDasharray='.82 .18' stroke='#fff' /></mask>
      </defs>
      <g mask='url(#cycle-days)'>
        <circle cx='60' cy='60' r='52' stroke='var(--color-raised)' />
        <circle cx='60' cy='60' r='52' pathLength={14} strokeDasharray='14 14' stroke='url(#cycle-shine)' className='scene-ring' />
      </g>
    </svg>
    <Check size={56} strokeWidth={2.5} className='scene-check absolute' />
  </div>
)

export const TalkScene = () => {
  const { t } = useTranslation()

  return (
    <div aria-hidden='true' className='flex h-60 flex-col justify-center gap-3 rounded-3xl bg-canvas p-5 text-sm'>
      <p className='scene-left flex items-end gap-2'>
        <Avatar name='Нигина' className='size-8 text-xs' />
        <span className='rounded-2xl rounded-bl-md bg-raised px-4 py-3'>{t('Экраны готовы, посмотришь?')}</span>
      </p>
      <p className='scene-right flex items-end justify-end gap-2'>
        <span className='rounded-2xl rounded-br-md bg-white px-4 py-3 text-[#181818]'>{t('Да, забираю в работу')}</span>
        <Avatar name='Фирдавс' className='size-8 text-xs' />
      </p>
    </div>
  )
}
