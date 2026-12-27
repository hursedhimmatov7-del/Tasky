'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { z } from 'zod'
import AuthCard from '@/components/AuthCard'
import GoogleButton from '@/components/GoogleButton'
import PasswordInput from '@/components/PasswordInput'
import { getErrorText, loginUser, loginWithGoogle } from '@/tanstack/api'
import { saveStorage, sessionKey } from '@/tanstack/tanstack'
import { getReturnPath, withReturn } from '@/utils/path'
import type { LoginInput, Session } from '@/types/auth'

const schema = z.object({
  email: z.email('Введи корректную почту'),
  password: z.string().min(1, 'Введи пароль'),
})

const Login = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const params = useSearchParams()
  const from = params.get('from')
  const passwordChanged = params.has('passwordChanged')
  const queryClient = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  function openSession(session: Session) {
    saveStorage(session)
    queryClient.setQueryData(sessionKey, session)
    router.replace(getReturnPath(from))
  }

  const mutation = useMutation({ mutationFn: loginUser, onSuccess: openSession })
  const google = useMutation({ mutationFn: loginWithGoogle, onSuccess: openSession })
  const error = mutation.error ?? google.error

  return (
    <AuthCard title={t('Войти в аккаунт')}>
      {passwordChanged && <p role='status' className='mb-5 rounded-2xl bg-raised px-4 py-3 text-sm'>{t('Пароль изменён. Войди с новым паролем.')}</p>}

      <form noValidate className='flex flex-col gap-4' onSubmit={handleSubmit((values) => mutation.mutate(values))}>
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
          <PasswordInput id='password' autoComplete='current-password'
            aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')} />
          {errors.password && <p id='password-error' className='text-sm text-danger'>{t(errors.password.message ?? '')}</p>}
        </div>
        {error && <p role='alert' className='rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger'>{t(getErrorText(error, 'Не удалось войти. Попробуй ещё раз.'))}</p>}
        <button type='submit' disabled={mutation.isPending || google.isPending}
          className='mt-2 rounded-full bg-accent px-5 py-3 text-canvas hover:bg-accent-hover focus-visible:outline-accent disabled:opacity-60'>
          {mutation.isPending ? t('Входим…') : t('Войти')}
        </button>
      </form>

      <GoogleButton onLogin={(credential) => google.mutate(credential)} />

      <p className='mt-6 border-t border-line pt-5 text-sm text-muted'>
        {t('Впервые в Tasky?')}{' '}
        <Link href={withReturn('/register', from)} className='text-accent underline underline-offset-4 focus-visible:outline-accent'>{t('Создать аккаунт')}</Link>
      </p>
    </AuthCard>
  )
}

export default Login
