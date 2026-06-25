import { X, MoreHorizontal, Download, RefreshCw, ExternalLink } from "lucide-react";
import { useQueue } from "../model/useQueue";
import { ModelGlyph } from "@/shared/ui/era/ModelGlyph";
import { cn } from "@/shared/lib/utils";
import type { Task } from "../model/queueEngine";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

interface TaskCardProps {
  task: Task;
  queuePosition?: number;
  onCancel?: () => void;
  onRetry?: () => void;
  onDownload?: () => void;
  onDelete?: () => void;
}

export function TaskCard({ task, queuePosition, onCancel, onRetry, onDownload, onDelete }: TaskCardProps) {
  const { cancelTask: contextCancel, retryTask: contextRetry, deleteTask: contextDelete } = useQueue();

  const handleCancel = onCancel || (() => contextCancel(task.id));
  const handleRetry = onRetry || (() => contextRetry(task.id));
  const handleDelete = onDelete || (() => contextDelete(task.id));
  const handleDownload = onDownload || (() => console.log('Download', task.id));

  const getStatusInfo = () => {
    switch (task.status) {
      case "running":
        return {
          label: "Идёт",
          color: "hsl(var(--primary))",
          showProgress: true,
        };
      case "queued":
        return {
          label: "В очереди",
          color: "hsl(var(--muted-foreground))",
          showProgress: false,
        };
      case "done":
        return {
          label: "Готово",
          color: "#22c55e",
          showProgress: false,
        };
      case "failed":
        return {
          label: "Ошибка",
          color: "#ef4444",
          showProgress: false,
        };
      case "canceled":
        return {
          label: "Отменено",
          color: "hsl(var(--muted-foreground))",
          showProgress: false,
        };
      default:
        return {
          label: "Неизвестно",
          color: "hsl(var(--muted-foreground))",
          showProgress: false,
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div
      className="p-4 rounded-xl border transition-colors"
      style={{
        background: "hsl(var(--card))",
        borderColor: "hsl(var(--border))",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <ModelGlyph name={task.modelName} size={36} />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate" style={{ color: "hsl(var(--foreground))" }}>
            {task.prompt}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
              {task.modelName}
            </span>
            <span className="text-xs tabular-nums" style={{ color: "hsl(var(--muted-foreground))" }}>
              {task.credits} cr
            </span>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 mt-3">
        <span
          className={cn(
            "px-2 py-0.5 rounded-full text-xs font-medium",
            task.status === "done" && "bg-[rgba(34,197,94,0.1)]",
            task.status === "failed" && "bg-[rgba(239,68,68,0.1)]",
            task.status === "running" && "bg-[rgba(232,84,32,0.1)]",
            (task.status === "queued" || task.status === "canceled") && "bg-[rgba(255,255,255,0.05)]"
          )}
          style={{ color: statusInfo.color }}
        >
          {statusInfo.label}
        </span>
        {task.status === "queued" && task.position && (
          <span className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
            позиция {task.position}
          </span>
        )}
        {task.error && (
          <span className="text-xs" style={{ color: "#ef4444" }}>
            {task.error}
          </span>
        )}
        {task.status === "running" && (
          <span className="text-xs tabular-nums ml-auto" style={{ color: "hsl(var(--primary))" }}>
            {Math.round(task.progress)}%
          </span>
        )}
      </div>

      {/* Progress Bar */}
      {statusInfo.showProgress && (
        <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: "hsl(var(--secondary))" }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${task.progress}%`,
              background: "hsl(var(--primary))",
            }}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t" style={{ borderColor: "hsl(var(--border))" }}>
        {task.status === "done" && (
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-colors hover:bg-[rgba(34,197,94,0.1)]"
            style={{ color: "#22c55e" }}
          >
            <Download size={16} />
            <span className="text-xs font-medium">Скачать</span>
          </button>
        )}
        {(task.status === "failed" || task.status === "canceled") && (
          <button
            onClick={handleRetry}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-colors hover:bg-[rgba(232,84,32,0.1)]"
            style={{ color: "hsl(var(--primary))" }}
          >
            <RefreshCw size={16} />
            <span className="text-xs font-medium">Повторить</span>
          </button>
        )}
        {(task.status === "running" || task.status === "queued") && (
          <button
            onClick={handleCancel}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition-colors hover:bg-[rgba(239,68,68,0.1)]"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            <X size={16} />
            <span className="text-xs font-medium">Отменить</span>
          </button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-10 h-10 flex items-center justify-center rounded-lg transition-colors hover:bg-[rgba(239,68,68,0.1)]"
              style={{ color: "hsl(var(--muted-foreground))" }}
            >
              <MoreHorizontal size={18} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {task.status === "done" && (
              <DropdownMenuItem onClick={handleDownload}>
                <Download size={16} className="mr-2" />
                Скачать
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => console.log('Go to', task.id)}>
              <ExternalLink size={16} className="mr-2" />
              Перейти
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              <X size={16} className="mr-2" />
              Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default TaskCard;