'use client'

import { useState } from 'react'
import { Globe, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { flushSync } from 'react-dom'

const SettingsControls = () => {
  const { t, i18n } = useTranslation()
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  const themeLabel = t(theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему')

  // Новая тема раскрывается кругом от кнопки, а старые браузеры меняют её сразу
  function toggleTheme(button: HTMLElement) {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement

    function change() {
      root.dataset.theme = nextTheme
      localStorage.setItem('tasky-theme', nextTheme)
      flushSync(() => setTheme(nextTheme))
    }

    if (!document.startViewTransition) return change()
    const box = button.getBoundingClientRect()
    root.style.setProperty('--x', box.x + box.width / 2 + 'px')
    root.style.setProperty('--y', box.y + box.height / 2 + 'px')
    root.classList.add('theme-change')
    void document.startViewTransition(change).finished.finally(() => root.classList.remove('theme-change'))
  }

  return (
    <div className='flex w-fit max-w-full items-center gap-1'>
      <label className='relative flex min-w-0 items-center rounded-full hover:bg-raised'>
        <Globe size={15} aria-hidden='true' className='pointer-events-none absolute left-2.5 text-muted' />
        <select aria-label={t('Язык')} value={i18n.language} onChange={(event) => void i18n.changeLanguage(event.target.value)}
          className='h-8 min-w-0 rounded-full bg-transparent pl-7.5 pr-1 text-xs text-ink focus-visible:outline-accent'>
          <option value='ru' lang='ru'>RU</option>
          <option value='tg' lang='tg'>TJ</option>
          <option value='en' lang='en'>EN</option>
        </select>
      </label>
      <button type='button' aria-label={themeLabel} title={themeLabel} onClick={(event) => toggleTheme(event.currentTarget)}
        className='flex size-8 items-center justify-center rounded-full hover:bg-raised focus-visible:outline-accent'>
        {theme === 'dark' ? <Sun size={16} aria-hidden='true' /> : <Moon size={16} aria-hidden='true' />}
      </button>
    </div>
  )
}

export default SettingsControls
