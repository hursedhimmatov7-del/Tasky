import type { ReactNode } from 'react'
import SettingsNav from '@/components/SettingsNav'

const SettingsLayout = ({ children }: { children: ReactNode }) => (
  <div className='grid grid-cols-1 items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8'>
    <SettingsNav />
    {children}
  </div>
)

export default SettingsLayout
