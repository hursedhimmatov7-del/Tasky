'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const Modal = ({ title, busy = false, onClose, children }: { title: string; busy?: boolean; onClose: () => void; children: ReactNode }) => {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby='modal-title' onClose={onClose} onCancel={(event) => {
      if (busy) event.preventDefault()
    }} className='m-auto max-h-[90dvh] w-[92%] max-w-130 overflow-y-auto rounded-[2rem] bg-panel p-6 text-ink shadow-2xl transition duration-350 ease-out backdrop:bg-black/35 backdrop:backdrop-blur-sm sm:p-9 starting:open:translate-y-6 starting:open:scale-97 starting:open:opacity-0'>
      <div className='mb-7 flex items-start justify-between gap-3'>
        <h2 id='modal-title' className='min-w-0 wrap-anywhere text-3xl leading-[1.08] tracking-tight'>{title}</h2>
        <button type='button' disabled={busy} aria-label={t('Закрыть')} onClick={() => dialog.current?.close()}
          className='-mt-1 -mr-1 rounded-full p-2 text-muted hover:bg-raised hover:text-ink focus-visible:outline-accent disabled:opacity-60'><X size={18} aria-hidden='true' /></button>
      </div>
      {children}
    </dialog>
  )
}

export default Modal
