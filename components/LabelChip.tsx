const LabelChip = ({ name, color }: { name: string; color: string }) => (
  <span className='flex max-w-full items-center gap-1.5 text-xs text-ink'>
    <span aria-hidden='true' className='size-2 shrink-0 rounded-full' style={{ backgroundColor: color }} />
    <span className='truncate'>{name}</span>
  </span>
)

export default LabelChip
