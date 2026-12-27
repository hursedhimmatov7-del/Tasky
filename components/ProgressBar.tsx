import type { Progress } from '@/types/planning'
import { progressColors, progressOrder } from '@/utils/options'

const ProgressBar = ({ progress, className = 'h-2' }: { progress: Progress; className?: string }) => (
  <span aria-hidden='true' className={'flex w-full gap-0.5 overflow-hidden rounded-full bg-raised ' + className}>
    {progressOrder.filter((group) => progress[group] > 0).map((group) => (
      <span key={group} style={{ flexGrow: progress[group], backgroundColor: progressColors[group] }} className='progress-line h-full basis-0 transition-all duration-500' />
    ))}
  </span>
)

export default ProgressBar
