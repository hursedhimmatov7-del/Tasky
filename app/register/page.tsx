'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { z } from 'zod'
import AuthCard from '@/components/AuthCard'
import GoogleButton from '@/components/GoogleButton'
import PasswordInput from '@/components/PasswordInput'
import { getErrorText, loginWithGoogle, registerUser } from '@/tanstack/api'
import { saveStorage, sessionKey } from '@/tanstack/tanstack'
import { getReturnPath, withReturn } from '@/utils/path'
import type { Session } from '@/types/auth'

const schema = z.object({
  display_name: z.string().trim().min(1, 'Введи имя').max(100, 'До 100 символов'),
  email: z.email('Введи корректную почту'),
  password: z.string().min(8, 'Минимум 8 символов'),
  confirm: z.string().min(1, 'Повтори пароль'),
}).refine((values) => values.password === values.confirm, {
  path: ['confirm'],
  message: 'Пароли не совпадают',
})

type RegisterForm = z.infer<typeof schema>

const Register = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const from = useSearchParams().get('from')
  const queryClient = useQueryClient()
  const { control, register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    defaultValues: { display_name: '', email: '', password: '', confirm: '' },
  })
  const values = useWatch({ control })
  const filled = Object.values(values).filter(Boolean).length

  function openSession(session: Session) {
    saveStorage(session)
    queryClient.setQueryData(sessionKey, session)
    router.replace(getReturnPath(from))
  }

  const mutation = useMutation({ mutationFn: registerUser, onSuccess: openSession })
  const google = useMutation({ mutationFn: loginWithGoogle, onSuccess: openSession })
  const error = mutation.error ?? google.error

  return (
    <AuthCard title={t('Создать аккаунт')} filled={filled / 4}>
      <form noValidate className='flex flex-col gap-4' onSubmit={handleSubmit((values) => mutation.mutate({ display_name: values.display_name, email: values.email, password: values.password }))}>
        <div className='flex flex-col gap-1.5'>
          <label htmlFor='display_name' className='text-sm'>{t('Имя')}</label>
          <input id='display_name' type='text' autoComplete='name' placeholder={t('Амина')}
            aria-invalid={!!errors.display_name} aria-describedby={errors.display_name ? 'display_name-error' : undefined}
            className='w-full rounded-xl border border-line bg-canvas px-4 py-3 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger'
            {...register('display_name')} />
          {errors.display_name && <p id='display_name-error' className='text-sm text-danger'>{t(errors.display_name.message ?? '')}</p>}
        </div>
        <div className='flex flex-col gap-1.5'>
          <label htmlFor='email' className='text-sm'>{t('Электронная почта')}</label>
          <input id='email' type='email' autoComplete='email' placeholder='name@example.com'
            aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined}
            className='w-full rounded-xl border border-line bg-canvas px-4 py-3 placeholder:text-muted hover:border-muted focus-visible:border-glow focus-visible:ring-4 focus-visible:ring-glow/20 focus-visible:outline-none aria-invalid:border-danger'
            {...register('email')} />
          {errors.email && <p id='email-error' className='text-sm text-danger'>{t(errors.email.message ?? '')}</p>}
        </div>
        <div className='flex flex-col gap-1.5'>
          <label htmlFor='password' className='text-sm'>{t('Пароль')}</label>
          <PasswordInput id='password' autoComplete='new-password' placeholder={t('Минимум 8 символов')}
            aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')} />
          {errors.password && <p id='password-error' className='text-sm text-danger'>{t(errors.password.message ?? '')}</p>}
        </div>
        <div className='flex flex-col gap-1.5'>
          <label htmlFor='confirm' className='text-sm'>{t('Повтори пароль')}</label>
          <PasswordInput id='confirm' autoComplete='new-password'
            aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? 'confirm-error' : undefined}
            {...register('confirm')} />
          {errors.confirm && <p id='confirm-error' className='text-sm text-danger'>{t(errors.confirm.message ?? '')}</p>}
        </div>
        {error && <p role='alert' className='rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger'>{t(getErrorText(error, 'Не удалось войти. Попробуй ещё раз.'))}</p>}
        <button type='submit' disabled={mutation.isPending || google.isPending}
          className='mt-2 rounded-full bg-accent px-5 py-3 text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
          {mutation.isPending ? t('Создаём аккаунт…') : t('Создать аккаунт')}
        </button>
      </form>

      <GoogleButton onLogin={(credential) => google.mutate(credential)} />

      <p className='mt-6 border-t border-line pt-5 text-sm text-muted'>
        {t('Уже есть аккаунт?')}{' '}
        <Link href={withReturn('/login', from)} className='text-accent underline underline-offset-4 focus-visible:outline-accent'>{t('Войти')}</Link>
      </p>
    </AuthCard>
  )
}

export default Register
