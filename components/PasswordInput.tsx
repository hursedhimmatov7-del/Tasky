'use client'

import { useState } from 'react'
import type { ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const PasswordInput = (props: ComponentProps<'input'>) => {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <div className='relative'>
      <input {...props} type={visible ? 'text' : 'password'}
        className='w-full rounded-xl border border-line bg-canvas py-3 pr-12 pl-4 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger' />
      <button type='button' onClick={() => setVisible(!visible)} aria-label={visible ? t('Скрыть пароль') : t('Показать пароль')}
        className='absolute inset-y-0 right-0 px-3.5 text-muted hover:text-ink focus-visible:outline-accent'>
        {visible ? <EyeOff size={18} aria-hidden='true' /> : <Eye size={18} aria-hidden='true' />}
      </button>
    </div>
  )
}

export default PasswordInput
