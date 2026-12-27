import { getTone } from '@/utils/tones'

const ProjectMark = ({ identifier, className = 'size-6 text-[10px]' }: { identifier: string; className?: string }) => (
  <span aria-hidden='true' style={{ backgroundColor: getTone(identifier) }} className={'flex shrink-0 items-center justify-center rounded-[28%] text-[#181818] ' + className}>{identifier.slice(0, 2).toUpperCase()}</span>
)

export default ProjectMark
