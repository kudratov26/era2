import type { Generation, GenType } from "@/entities/generation";

export type TaskStatus = "queued" | "running" | "done" | "failed" | "canceled";

export interface Task extends Generation {
  status: TaskStatus;
  progress: number;
  error?: string;
  position?: number;
  queuePosition?: number | null;
  startedAt?: Date | null;
  completedAt?: Date | null;
}
