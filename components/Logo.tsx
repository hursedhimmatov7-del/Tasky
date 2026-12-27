import { useId } from 'react'
import Link from 'next/link'

const Logo = ({ to = '/' }: { to?: string }) => {
  const shine = useId()

  return (
    <Link href={to} className='flex w-fit items-center gap-2 text-[1.6rem] leading-none font-semibold tracking-[-.05em] text-ink focus-visible:outline-accent'>
      <svg aria-hidden='true' viewBox='0 0 42 38' className='h-6.5 w-auto' fill='none' strokeWidth='8.6' strokeLinecap='round'>
        <defs>
          <linearGradient id={shine} gradientUnits='userSpaceOnUse' x1='3' y1='15' x2='17' y2='32'>
            <stop stopColor='#6fbfff' />
            <stop offset='.5' stopColor='#b39dff' />
            <stop offset='.95' stopColor='#ff8f6b' />
          </linearGradient>
        </defs>
        <path d='m6 19 10.5 12.5' stroke={`url(#${shine})`} />
        <path d='M16.5 31.5 36 6' stroke='currentColor' />
      </svg>
      tasky
    </Link>
  )
}

export default Logo
