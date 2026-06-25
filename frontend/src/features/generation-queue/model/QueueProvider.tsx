import { createContext, useContext, useReducer, useEffect, useRef, ReactNode, useCallback } from "react";
import type { Task, TaskStatus, QueueState } from "./queueEngine";
import { queueReducer, SortType } from "./queueReducer";
import { QueueEngine } from "./queueEngine";
import { QUEUE_SEED_TASKS } from "@/entities/generation-task";

// Types
interface QueueContextType extends QueueState {
  addTask: (task: Task) => void;
  cancelTask: (id: string) => void;
  retryTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setFilter: (filter: TaskStatus | "all") => void;
  setSort: (sort: SortType) => void;
  setSearch: (search: string) => void;
  clearCompleted: () => void;
}

const STORAGE_KEY = "era2-queue-state";

function loadFromStorage(): Task[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Task[];

    return parsed.map((task) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      startedAt: task.startedAt ? new Date(task.startedAt) : null,
      completedAt: task.completedAt ? new Date(task.completedAt) : null,
      status: task.status === "running" ? "queued" : task.status,
      progress: task.status === "running" ? 0 : task.progress,
    }));
  } catch {
    return null;
  }
}

function saveToStorage(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore errors
  }
}

// Context
const QueueContext = createContext<QueueContextType | undefined>(undefined);

const INITIAL_STATE: QueueState = {
  tasks: [],
  filter: "all",
  sort: "newest",
  search: "",
  loading: false,
  error: null,
};

// Provider
export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, INITIAL_STATE);
  const engineRef = useRef<QueueEngine | null>(null);

  useEffect(() => {
    const tasks = loadFromStorage() ?? QUEUE_SEED_TASKS;
    dispatch({ type: "SET_TASK", tasks });
  }, []);

  useEffect(() => {
    engineRef.current = new QueueEngine(dispatch);
    engineRef.current.start(state);

    return () => {
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    engineRef.current?.processQueueOnStateChange(state);
  }, [state.tasks]);

  // Debounced localStorage save to avoid performance issues with many tasks
  const saveToStorageDebounced = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (tasks: Task[]) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          saveToStorage(tasks);
        }, 1000); // Save after 1 second of no changes
      };
    })(),
    []
  );

  useEffect(() => {
    if (state.tasks.length > 0) {
      saveToStorageDebounced(state.tasks);
    }
  }, [state.tasks, saveToStorageDebounced]);

  const addTask      = (task: Task)            => engineRef.current?.addTask(task);
  const cancelTask   = (id: string)            => engineRef.current?.cancelTask(id);
  const retryTask    = (id: string)            => engineRef.current?.retryTask(id);
  const deleteTask   = (id: string)            => engineRef.current?.deleteTask(id);
  const clearCompleted = ()                    => engineRef.current?.clearCompleted();
  const setFilter    = (f: TaskStatus | "all") => engineRef.current?.setFilter(f);
  const setSort      = (s: SortType)           => engineRef.current?.setSort(s);
  const setSearch    = (s: string)             => engineRef.current?.setSearch(s);

  const value: QueueContextType = {
    ...state,
    addTask,
    cancelTask,
    retryTask,
    deleteTask,
    setFilter,
    setSort,
    setSearch,
    clearCompleted,
  };

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}

export function useQueueContext() {
  const context = useContext(QueueContext);
  if (!context) {
    throw new Error("useQueueContext must be used within QueueProvider");
  }
  return context;
}