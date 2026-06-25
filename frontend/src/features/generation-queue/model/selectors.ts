import type { Task } from "./queueEngine";
import { QueueState, FilterType, SortType } from "./queueReducer";

export interface QueueCounters {
  queued: number;
  running: number;
  done: number;
  failed: number;
  canceled: number;
}

export function getCounters(tasks: Task[]): QueueCounters {
  return tasks.reduce(
    (acc, task) => {
      const status = task.status || "queued";
      acc[status]++;
      return acc;
    },
    { queued: 0, running: 0, done: 0, failed: 0, canceled: 0 }
  );
}

export function getFilteredTasks(tasks: Task[], filter: FilterType): Task[] {
  if (filter === "all") return tasks;
  return tasks.filter((task) => task.status === filter);
}

export function getSortedTasks(tasks: Task[], sort: SortType): Task[] {
  const sorted = [...tasks];
  switch (sort) {
    case "newest":
      return sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    case "oldest":
      return sorted.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    case "type":
      return sorted.sort((a, b) => a.type.localeCompare(b.type));
    case "status":
      const statusOrder = { running: 0, queued: 1, done: 2, failed: 3, canceled: 4 };
      return sorted.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
    case "progress":
      return sorted.sort((a, b) => (b.progress || 0) - (a.progress || 0));
    case "duration":
      return sorted.sort((a, b) => {
        const parseDuration = (d: string | undefined) => {
          if (!d) return 0;
          const parts = d.match(/(\d+):(\d+)/);
          if (parts) return parseInt(parts[1]) * 60 + parseInt(parts[2]);
          const seconds = d.match(/(\d+)s/);
          if (seconds) return parseInt(seconds[1]);
          return 0;
        };
        return parseDuration(b.duration) - parseDuration(a.duration);
      });
    default:
      return sorted;
  }
}

export function getSearchedTasks(tasks: Task[], search: string): Task[] {
  if (!search.trim()) return tasks;
  const query = search.toLowerCase();
  return tasks.filter((task) =>
    task.prompt.toLowerCase().includes(query) ||
    task.modelName.toLowerCase().includes(query)
  );
}

export function getProcessedTasks(
  tasks: Task[],
  filter: FilterType,
  sort: SortType,
  search: string
): Task[] {
  let processed = getFilteredTasks(tasks, filter);
  processed = getSearchedTasks(processed, search);
  processed = getSortedTasks(processed, sort);
  return processed;
}

export function getActiveCount(tasks: Task[]): number {
  return tasks.filter((t) => t.status === "running" || t.status === "queued").length;
}

export function getAverageProgress(tasks: Task[]): number {
  const runningTasks = tasks.filter((t) => t.status === "running");
  if (runningTasks.length === 0) return 0;
  const total = runningTasks.reduce((sum, t) => sum + (t.progress || 0), 0);
  return Math.round(total / runningTasks.length);
}

export function getQueuePositions(tasks: Task[]): Map<string, number> {
  const queued = tasks
    .filter((t) => t.status === "queued")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const positions = new Map<string, number>();
  queued.forEach((task, index) => {
    positions.set(task.id, index + 1);
  });
  return positions;
}

export function getRunningTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.status === "running");
}
