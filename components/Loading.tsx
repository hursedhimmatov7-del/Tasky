'use client'

import { useTranslation } from 'react-i18next'

const Loading = ({ text, className = '' }: { text: string; className?: string }) => {
  const { t } = useTranslation()

  return (
    <div role='status' className={'flex flex-col gap-3 ' + className}>
      <span className='sr-only'>{t(text)}</span>
      {[100, 82, 91].map((width, index) => (
        <span key={width} aria-hidden='true' style={{ width: width + '%', animationDelay: index * 0.12 + 's' }}
          className='h-12 animate-shimmer rounded-2xl bg-linear-to-r from-raised from-30% via-line via-50% to-raised to-70% bg-size-[200%_100%]' />
      ))}
    </div>
  )
}

export default Loading
