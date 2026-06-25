import type { Task, TaskStatus, QueueState, QueueAction } from "./queueEngine";

export type FilterType = TaskStatus | "all";
export type SortType = "newest" | "oldest" | "type" | "status" | "progress" | "duration";

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case "SET_TASK":
      return { ...state, tasks: action.tasks };

    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.task] };

    case "START_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? { ...task, status: "running", progress: 0, startedAt: new Date() }
            : task
        ),
      };

    case "COMPLETE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? { ...task, status: "done", progress: 100, completedAt: new Date() }
            : task
        ),
      };

    case "UPDATE_PROGRESS":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId ? { ...task, progress: Math.round(action.progress) } : task
        ),
      };

    case "FAIL_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId ? { ...task, status: "failed" as const, error: action.error } : task
        ),
      };

    case "CANCEL_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId ? { ...task, status: "canceled" as const } : task
        ),
      };

    case "RETRY_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? { ...task, status: "queued" as const, progress: 0, error: undefined }
            : task
        ),
      };

    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.taskId) };

    case "CLEAR_COMPLETED":
      return { ...state, tasks: state.tasks.filter((task) => task.status !== "done") };

    case "SET_FILTER":
      return { ...state, filter: action.filter };

    case "SET_SORT":
      return { ...state, sort: action.sort };

    case "SET_SEARCH":
      return { ...state, search: action.search };

    case "SET_LOADING":
      return { ...state, loading: action.loading };

    case "SET_ERROR":
      return { ...state, error: action.error };

    default:
      return state;
  }
}
