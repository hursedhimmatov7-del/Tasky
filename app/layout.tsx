import { Suspense } from 'react'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { Onest } from 'next/font/google'
import Providers from '@/components/Providers'
import './globals.css'

const onest = Onest({
  variable: '--font-onest',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
})

export const metadata: Metadata = {
  title: 'Tasky: задачи команды',
  description: 'Доска, спринты и обсуждения команды в одном месте.',
}

// Тему ставим до первой отрисовки, чтобы экран не мигал
const themeScript = `document.documentElement.dataset.theme = localStorage.getItem('tasky-theme') === 'dark' ? 'dark' : 'light'`

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang='ru' className={onest.variable} suppressHydrationWarning>
      <body className='font-sans'>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  )
}

export default RootLayout
