import QueueStats from "@/features/generation-queue/ui/QueueStats"
import QueueToolbar from "@/features/generation-queue/ui/QueueToolbar"
import TaskRow from "@/features/generation-queue/ui/TaskRow"
import TaskCard from "@/features/generation-queue/ui/TaskCard"
import { Button } from "@/shared/ui/button"
import { useQueue } from "@/features/generation-queue/model/useQueue"
import { getProcessedTasks, getCounters, getQueuePositions } from "@/features/generation-queue/model/selectors"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useQueueContext } from "@/features/generation-queue/model/QueueProvider"
import { LoadingState } from "@/features/generation-queue"
import { ErrorState } from "@/features/generation-queue/ui/states/ErorrState"
import { EmptyState } from "@/features/generation-queue/ui/states/EmptyState"

const GenerationQueue = () => {
  const [loading, setLoading] = useState(true)

  const context = useQueueContext()
  const counters = getCounters(context.tasks)
  const processedTasks = getProcessedTasks(
    context.tasks,
    context.filter,
    context.sort,
    context.search
  )
  const queuePositions = getQueuePositions(context.tasks)

  const handleClearCompleted = () => {
    context.clearCompleted()
  }

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  if (loading || context.loading) { return <LoadingState /> }
  if (context.error) { return <ErrorState message={context.error} /> }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-40 md:pt-10 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[24px] mb-1 md:text-[30px] font-bold tracking-tight text-balance">
            Очередь генераций
          </h1>
          <p className="text-[14px] md:text-[15px] text-muted-foreground">
            Все ваши задачи в реальном времени
          </p>
        </div>
        {counters.done > 0 && (
          <Button variant="outline" onClick={handleClearCompleted}>Очистить готовые</Button>
        )}
      </div>
      <QueueStats counters={counters} />
      <QueueToolbar
        filter={context.filter}
        sort={context.sort}
        search={context.search}
        onFilterChange={context.setFilter}
        onSortChange={context.setSort}
        onSearchChange={context.setSearch}
      />

      {processedTasks.length === 0 ? (
        <EmptyState message={context.search ? "Ничего не найдено" : "Нет задач"} />
      ) : (
        <div className="space-y-2.5 mt-5 md:mt-6">
          <AnimatePresence>
            {processedTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="hidden md:block overflow-hidden"
              >
                <TaskRow
                  task={task}
                  queuePosition={queuePositions.get(task.id)}
                  onCancel={() => context.cancelTask(task.id)}
                  onRetry={() => context.retryTask(task.id)}
                  onDownload={() => console.log('Download', task.id)}
                  onDelete={() => context.deleteTask(task.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {processedTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="md:hidden overflow-hidden"
              >
                <TaskCard
                  task={task}
                  queuePosition={queuePositions.get(task.id)}
                  onCancel={() => context.cancelTask(task.id)}
                  onRetry={() => context.retryTask(task.id)}
                  onDownload={() => console.log('Download', task.id)}
                  onDelete={() => context.deleteTask(task.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

export default GenerationQueue