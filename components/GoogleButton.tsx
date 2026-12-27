'use client'

import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

type GoogleIdentity = {
  initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } }
  }
}

const clientId: string | undefined = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
const scriptUrl = 'https://accounts.google.com/gsi/client'

const GoogleButton = ({ onLogin }: { onLogin: (credential: string) => void }) => {
  const { t, i18n } = useTranslation()
  const container = useRef<HTMLDivElement>(null)
  const login = useRef(onLogin)

  useEffect(() => {
    login.current = onLogin
  }, [onLogin])

  useEffect(() => {
    if (!clientId) return
    const id = clientId

    function render() {
      if (!container.current || !window.google) return
      window.google.accounts.id.initialize({ client_id: id, callback: ({ credential }) => login.current(credential) })
      container.current.innerHTML = ''
      window.google.accounts.id.renderButton(container.current, {
        theme: 'outline', size: 'large', text: 'continue_with', locale: i18n.language,
        width: Math.min(container.current.offsetWidth, 400),
      })
    }

    if (window.google) {
      render()
      return
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${scriptUrl}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = scriptUrl
      script.async = true
      document.head.append(script)
    }
    script.addEventListener('load', render)
    return () => script.removeEventListener('load', render)
  }, [i18n.language])

  if (!clientId) return null

  return (
    <div className='mt-5'>
      <p className='mb-4 text-center text-sm text-muted'>{t('или')}</p>
      <div ref={container} className='flex min-h-11 justify-center' />
    </div>
  )
}

export default GoogleButton
