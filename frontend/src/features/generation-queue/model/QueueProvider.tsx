import { createContext, useContext, useReducer, useEffect, useRef, ReactNode } from "react";
import { MOCK_GENERATIONS } from "@/entities/generation";
import type { Task, TaskStatus, QueueState } from "./queueEngine";
import { queueReducer } from "./queueReducer";
import { QueueEngine } from "./queueEngine";

interface QueueContextType extends QueueState {
  addTask: (task: Task) => void;
  cancelTask: (id: string) => void;
  retryTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setFilter: (filter: TaskStatus | "all") => void;
  setSort: (sort: "newest" | "oldest") => void;
  setSearch: (search: string) => void;
  clearCompleted: () => void;
}

const QueueContext = createContext<QueueContextType | undefined>(undefined);

const INITIAL_STATE: QueueState = {
  tasks: [],
  filter: "all",
  sort: "newest",
  search: "",
  loading: false,
  error: null,
};

function createSeedTasks(): Task[] {
  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000);
  
  return MOCK_GENERATIONS.map((gen, index) => {
    let status: TaskStatus = "queued";
    let progress = 0;
    
    if (index === 0) {
      status = "running";
      progress = 45;
    } else if (index === 1) {
      status = "running";
      progress = 72;
    } else if (index === 2) {
      status = "queued";
    } else if (index === 3) {
      status = "queued";
    } else if (index === 4) {
      status = "done";
      progress = 100;
    } else if (index === 5) {
      status = "done";
      progress = 100;
    } else if (index === 6) {
      status = "failed";
      progress = 35;
    } else {
      status = "queued";
    }
    
    return {
      ...gen,
      status,
      progress,
      error: status === "failed" ? "Модель временно недоступна" : undefined,
    };
  });
}

interface QueueProviderProps {
  children: ReactNode;
}

export function QueueProvider({ children }: QueueProviderProps) {
  const [state, dispatch] = useReducer(queueReducer, INITIAL_STATE);
  const engineRef = useRef<QueueEngine | null>(null);

  useEffect(() => {
    const seedTasks = createSeedTasks();
    dispatch({ type: "SET_TASK", tasks: seedTasks });
  }, []);

  useEffect(() => {
    engineRef.current = new QueueEngine(dispatch);
    engineRef.current.start(state);

    return () => {
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.processQueueOnStateChange(state);
    }
  }, [state]);

  const cancelTask = (taskId: string) => {
    engineRef.current?.cancelTask(taskId);
  };

  const retryTask = (taskId: string) => {
    engineRef.current?.retryTask(taskId);
  };

  const deleteTask = (taskId: string) => {
    engineRef.current?.deleteTask(taskId);
  };

  const setFilter = (filter: TaskStatus | "all") => {
    engineRef.current?.setFilter(filter);
  };

  const setSort = (sort: "newest" | "oldest") => {
    engineRef.current?.setSort(sort);
  };

  const setSearch = (search: string) => {
    engineRef.current?.setSearch(search);
  };

  const clearCompleted = () => {
    engineRef.current?.clearCompleted();
  };

  const addTask = (task: Task) => {
    engineRef.current?.addTask(task);
  };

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