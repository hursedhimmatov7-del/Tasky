import { getTone } from '@/utils/tones'

const Avatar = ({ name, src, className = 'size-6 text-[10px]' }: { name: string; src?: string | null; className?: string }) => {
  // Фото приходит с любого адреса или строкой data:, поэтому обычный img
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt={name} title={name} className={'shrink-0 rounded-full object-cover ring-2 ring-panel ' + className} />

  return (
    <span title={name} style={{ backgroundColor: getTone(name) }} className={'inline-flex shrink-0 items-center justify-center rounded-full text-[#181818] ring-2 ring-panel ' + className}>
      {name.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
    </span>
  )
}

export default Avatar
