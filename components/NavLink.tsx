'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NavLink = ({ href, exact = false, className, children }: { href: string; exact?: boolean; className: string; children: ReactNode }) => {
  const pathname = usePathname()
  const path = href.split('?')[0]
  const active = pathname === path || (!exact && pathname.startsWith(path + '/'))

  return <Link href={href} aria-current={active ? 'page' : undefined} className={className}>{children}</Link>
}

export default NavLink
