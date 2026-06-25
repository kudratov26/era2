import QueueStats from "@/features/generation-queue/ui/QueueStats"
import QueueToolbar from "@/features/generation-queue/ui/QueueToolbar"
import TaskRow from "@/features/generation-queue/ui/TaskRow"
import TaskCard from "@/features/generation-queue/ui/TaskCard"
import { Button } from "@/shared/ui/button"
import { useQueue } from "@/features/generation-queue/model/useQueue"
import { getProcessedTasks, getCounters, getQueuePositions } from "@/features/generation-queue/model/selectors"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

const GenerationQueue = () => {
  const { tasks, filter, sort, search, cancelTask, retryTask, deleteTask, clearCompleted } = useQueue()
  const [loading, setLoading] = useState(true)
  const processedTasks = getProcessedTasks(tasks, filter, sort, search)
  const counters = getCounters(tasks)
  const queuePositions = getQueuePositions(tasks)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  const handleClearCompleted = () => {
    clearCompleted()
  }

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-40 md:pt-10 pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-card border border-border rounded-[16px] animate-pulse" />
          ))}
        </div>
        <div className="space-y-2 mt-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-card border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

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
        <Button variant="outline" onClick={handleClearCompleted}>Очистить готовые</Button>
      </div>
      <QueueStats counters={counters} />
      <QueueToolbar />
      <div className="space-y-2 mt-6">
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
                onCancel={() => cancelTask(task.id)}
                onRetry={() => retryTask(task.id)}
                onDownload={() => console.log('Download', task.id)}
                onDelete={() => deleteTask(task.id)}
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
                onCancel={() => cancelTask(task.id)}
                onRetry={() => retryTask(task.id)}
                onDownload={() => console.log('Download', task.id)}
                onDelete={() => deleteTask(task.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default GenerationQueue