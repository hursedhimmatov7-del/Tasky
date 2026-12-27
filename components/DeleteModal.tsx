'use client'

import { useTranslation } from 'react-i18next'
import Modal from '@/components/Modal'

type DeleteModalProps = {
  title: string
  text: string
  action?: string
  error?: string
  busy: boolean
  onClose: () => void
  onDelete: () => void
}

const DeleteModal = ({ title, text, action, error, busy, onClose, onDelete }: DeleteModalProps) => {
  const { t } = useTranslation()

  return (
    <Modal title={title} busy={busy} onClose={onClose}>
      <p className='wrap-anywhere text-sm leading-relaxed text-muted'>{text}</p>
      {error && <p role='alert' className='mt-3 text-sm text-danger'>{error}</p>}
      <div className='mt-6 flex flex-wrap justify-end gap-2'>
        <button type='button' disabled={busy} onClick={onClose}
          className='rounded-full px-4 py-2.5 text-sm text-accent hover:bg-raised focus-visible:outline-accent disabled:opacity-60'>{t('Отмена')}</button>
        <button type='button' disabled={busy} onClick={onDelete}
          className='bg-danger-solid rounded-full px-4 py-2.5 text-sm text-white hover:bg-danger-solid/85 focus-visible:outline-accent disabled:opacity-60'>
          {busy ? t('Удаляем…') : action ?? t('Удалить')}
        </button>
      </div>
    </Modal>
  )
}

export default DeleteModal
