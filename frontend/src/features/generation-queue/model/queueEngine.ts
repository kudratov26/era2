import type { Generation, GenType } from "@/entities/generation";
import type { Task, TaskStatus } from "@/entities/generation-task";
import { SortType } from "./queueReducer";

export type { Task, TaskStatus };

export type QueueAction =
  | { type: "SET_TASK"; tasks: Task[] }
  | { type: "ADD_TASK"; task: Task }
  | { type: "START_TASK"; taskId: string }
  | { type: "UPDATE_PROGRESS"; taskId: string; progress: number }
  | { type: "COMPLETE_TASK"; taskId: string }
  | { type: "FAIL_TASK"; taskId: string; error: string }
  | { type: "CANCEL_TASK"; taskId: string }
  | { type: "RETRY_TASK"; taskId: string }
  | { type: "DELETE_TASK"; taskId: string }
  | { type: "CLEAR_COMPLETED" }
  | { type: "SET_FILTER"; filter: TaskStatus | "all" }
  | { type: "SET_SORT"; sort: SortType }
  | { type: "SET_SEARCH"; search: string }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "SET_ERROR"; error: string };

export interface QueueState {
  tasks: Task[];
  filter: TaskStatus | "all";
  sort: SortType;
  search: string;
  loading: boolean;
  error: string | null;
}

const MAX_CONCURRENT = 2;

const ERROR_MESSAGES = [
  "Недостаточно кредитов",
  "Превышено время ожидания",
  "Модель временно недоступна",
  "Ошибка сети",
  "Лимит запросов превышен",
];

const TYPE_DURATION_MS: Record<GenType, number> = {
  text: 3000,
  image: 5000,
  video: 12000,
  audio: 8000,
};

const TICK_INTERVAL_MS: Record<GenType, { min: number; max: number }> = {
  text: { min: 300, max: 500 },
  image: { min: 400, max: 700 },
  video: { min: 600, max: 1000 },
  audio: { min: 500, max: 800 },
};

function getRandomTickInterval(type: GenType): number {
  const range = TICK_INTERVAL_MS[type];
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

function getRandomError(): string {
  return ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
}

function shouldFail(): boolean {
  return Math.random() < 0.15;
}

export class QueueEngine {
  private dispatch: (action: QueueAction) => void;
  private timers: Map<string, NodeJS.Timeout> = new Map();
  private isRunning = false;
  private taskFailureMap: Map<string, boolean> = new Map();

  constructor(dispatch: (action: QueueAction) => void) {
    this.dispatch = dispatch;
  }

  start(state: QueueState) {
    if (this.isRunning) return;
    this.isRunning = true;
    
    // Start progress for already running tasks
    state.tasks.forEach(task => {
      if (task.status === "running" && !this.timers.has(task.id)) {
        this.runTaskProgress(task);
      }
    });
    
    this.processQueue(state);
  }

  processQueueOnStateChange(state: QueueState) {
    if (!this.isRunning) return;
    this.processQueue(state);
  }

  stop() {
    this.isRunning = false;
    this.clearAllTimers();
  }

  private clearAllTimers() {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }

  private clearFailureMap(taskId: string) {
    this.taskFailureMap.delete(taskId);
  }

  private clearTimer(taskId: string) {
    const timer = this.timers.get(taskId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(taskId);
    }
  }

  private processQueue(state: QueueState) {
    if (!this.isRunning) return;

    const runningTasks = state.tasks.filter((t) => t.status === "running");
    const queuedTasks = state.tasks
      .filter((t) => t.status === "queued")
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    if (runningTasks.length < MAX_CONCURRENT && queuedTasks.length > 0) {
      const nextTask = queuedTasks[0];
      this.startTask(nextTask);
    }
  }

  private startTask(task: Task) {
    // Determine if this task should fail (15% chance per task, not per tick)
    this.taskFailureMap.set(task.id, Math.random() < 0.15);
    this.dispatch({ type: "START_TASK", taskId: task.id });
    this.runTaskProgress(task);
  }

  private runTaskProgress(task: Task) {
    if (!this.isRunning) return;

    const tickInterval = getRandomTickInterval(task.type);
    const progressStep = 100 / (TYPE_DURATION_MS[task.type] / tickInterval);

    const timer = setTimeout(() => {
      if (!this.isRunning) return;

      const currentProgress = task.progress;
      const newProgress = Math.min(Math.round(currentProgress + progressStep), 100);


      // Check if this task was marked to fail at start (15% chance per task)
      if (this.taskFailureMap.get(task.id) && newProgress < 100) {
        this.clearTimer(task.id);
        this.clearFailureMap(task.id);
        this.dispatch({ type: "FAIL_TASK", taskId: task.id, error: getRandomError() });
        return;
      }

      if (newProgress >= 100) {
        this.clearTimer(task.id);
        this.clearFailureMap(task.id);
        this.dispatch({ type: "COMPLETE_TASK", taskId: task.id });
        return;
      }

      this.dispatch({ type: "UPDATE_PROGRESS", taskId: task.id, progress: newProgress });

      this.timers.set(task.id, setTimeout(() => {
        this.runTaskProgress({ ...task, progress: newProgress });
      }, tickInterval));
    }, tickInterval);

    this.timers.set(task.id, timer);
  }

  cancelTask(taskId: string) {
    this.clearTimer(taskId);
    this.dispatch({ type: "CANCEL_TASK", taskId });
  }

  retryTask(taskId: string) {
    this.dispatch({ type: "RETRY_TASK", taskId });
  }

  deleteTask(taskId: string) {
    this.clearTimer(taskId);
    this.dispatch({ type: "DELETE_TASK", taskId });
  }

  clearCompleted() {
    this.dispatch({ type: "CLEAR_COMPLETED" });
  }

  setFilter(filter: TaskStatus | "all") {
    this.dispatch({ type: "SET_FILTER", filter });
  }

  setSort(sort: SortType) {
    this.dispatch({ type: "SET_SORT", sort });
  }

  setSearch(search: string) {
    this.dispatch({ type: "SET_SEARCH", search });
  }

  addTask(task: Task) {
    this.dispatch({ type: "ADD_TASK", task });
  }
}
