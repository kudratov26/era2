import { useQueue } from "../model/useQueue"
import { getCounters } from "../model/selectors"

interface QueueStatsProps {
  counters?: ReturnType<typeof getCounters>
}

const QueueStats = ({ counters: propsCounters }: QueueStatsProps) => {
  const { tasks } = useQueue()
  const counters = propsCounters || getCounters(tasks)

  const stats = [
    { label: 'В очереди', value: counters.queued, color: 'text-[#8A7F78]' },
    { label: 'Идёт', value: counters.running, color: 'text-[#E85420]' },
    { label: 'Готово', value: counters.done, color: 'text-[#34D399]' },
    { label: 'Ошибки', value: counters.failed, color: 'text-[#FF6B6B]' },
  ]
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 md:mt-6">
      {stats.map((stat, index) => (
        <div key={index} className="flex flex-col gap-2 bg-card border border-border rounded-[16px] p-[14px] md:px-[18px] md:py-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full bg-current ${stat.color}`}></span>
            <span className="text-[13px] text-muted-foreground">{stat.label}</span>
          </div>
          <span className="text-[24px] md:text-[28px] font-bold text-foreground font-mono">{stat.value}</span>
        </div>
      ))}
    </div>
  )
}

export default QueueStats