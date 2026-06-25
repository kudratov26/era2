import { X, MoreHorizontal, Download, RefreshCw, ExternalLink } from "lucide-react";
import { useQueue } from "../model/useQueue";
import { ModelGlyph } from "@/shared/ui/era/ModelGlyph";
import { cn } from "@/shared/lib/utils";
import type { Task } from "../model/queueEngine";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { STATUS_CONFIG, TYPE_DURATION_MS, typeIcons } from "../model/constants";

interface TaskRowProps {
  task: Task;
  queuePosition?: number;
  onCancel?: () => void;
  onRetry?: () => void;
  onDownload?: () => void;
  onDelete?: () => void;
}

export function TaskRow({ task, queuePosition, onCancel, onRetry, onDownload, onDelete }: TaskRowProps) {
  const { cancelTask: contextCancel, retryTask: contextRetry, deleteTask: contextDelete } = useQueue();

  const handleCancel = onCancel || (() => contextCancel(task.id));
  const handleRetry = onRetry || (() => contextRetry(task.id));
  const handleDelete = onDelete || (() => contextDelete(task.id));
  const handleDownload = onDownload || (() => console.log('Download', task.id));

  return (
    <div className={`flex items-center gap-4 px-4 py-[14px] rounded-[16px] bg-card border transition-colors hover:bg-[rgba(255,255,255,0.02)] ${task.status === "running" ? "border-primary/35" : "border-border"}`}>
      {/* Icon */}
      <div className="w-[56px] h-[56px] rounded-[12px] flex items-center justify-center bg-[linear-gradient(120deg,#3B1A0A_0%,#1A1614_100%)] text-[20px] text-[#FF7A3D]">
        {typeIcons[task.type]}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-[7px]">
        <div className="text-[15px] font-medium truncate text-foreground">
          {task.prompt}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="flex items-center gap-1.5 font-medium px-2 py-[3px] rounded-full bg-[#1A1514] text-[#C8BEB6] font-mono text-[12px]">
            <span className="inline-block w-1.5 h-1.5 bg-[#E85420] rounded-full"></span>
            {task.modelName}
          </span>
          <span className="text-[12px] text-muted-foreground">·</span>
          <p className="text-xs tabular-nums text-muted-foreground">
            {task.status === "running" && (() => {
              const remainingSec = Math.round(
                TYPE_DURATION_MS[task.type] * (1 - task.progress / 100) / 1000
              );
              const label = remainingSec >= 60
                ? `${Math.floor(remainingSec / 60)} мин ${remainingSec % 60} сек`
                : `~${remainingSec} сек`;
              return (
                <>
                  <span>{label}</span>
                  <span className="mx-1 text-xs">•</span>
                  <span>{task.credits} cr</span>
                </>
              );
            })()}
            {task.status === "queued" && (
              <>
                <span>позиция {queuePosition ?? '—'} в очереди</span>
                <span className="mx-1 text-xs">•</span>
                <span>{task.credits} cr</span>
              </>
            )}
            {task.status === "done" && (() => {
              const sec = task.startedAt && task.completedAt
                ? Math.round((new Date(task.completedAt).getTime() - new Date(task.startedAt).getTime()) / 1000)
                : null;
              const label = sec !== null && sec >= 60
                ? `${Math.floor(sec / 60)} мин ${sec % 60} сек`
                : sec !== null ? `${sec} сек` : null;
              return (
                <>
                  <span>{label ? `готово за ${label}` : 'готово'}</span>
                  <span className="mx-1 text-xs">•</span>
                  <span>{task.credits} cr</span>
                </>
              );
            })()}
            {task.status === "failed" && (
              <span>{task.error ?? 'неизвестная ошибка'}</span>
            )}
            {task.status === "canceled" && (
              <span>отменено пользователем</span>
            )}
          </p>
        </div>

        {/* Progress Bar */}
        {STATUS_CONFIG[task.status].showProgress && (
          <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "hsl(var(--secondary))" }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${task.progress}%`,
                background: "hsl(var(--primary))",
              }}
            />
          </div>
        )}
      </div>
      {/* Actions */}
      <div className="flex items-center gap-1.5">
        {/* Status and Progress */}
        <div className="flex items-center gap-3">
          {task.status === "running" && (
            <span className="text-[13px] font-mono tabular-nums text-[#FF7A3D]">
              {Math.round(task.progress)}%
            </span>
          )}

          <span
            className={cn(
              "px-[10px] py-[5px] mx-3 rounded-sm text-[12px] font-medium",
              task.status === "done" && "bg-[#10B981]/13",
              task.status === "failed" && "bg-[#FF5A5A]/13",
              task.status === "running" && "bg-[#3A1A0A]",
              task.status === "queued" && "bg-[#FFFFFF]/5",
              task.status === "canceled" && "bg-[#1A1514]",
            )}
            style={{ color: STATUS_CONFIG[task.status].color }}
          >
            {STATUS_CONFIG[task.status].label}
          </span>

        </div>
        {task.status === "done" && (
          <Button variant="ghost" size="sm" className="rounded-sm text-primary w-8">
            <Download size={18} />
          </Button>
        )}
        {(task.status === "failed" || task.status === "canceled") && (
          <Button variant="ghost" size="sm" className="rounded-sm text-primary w-8" onClick={handleRetry}>
            <RefreshCw size={18} />
          </Button>
        )}
        {(task.status === "running" || task.status === "queued") && (
          <Button variant="ghost" size="sm" className="rounded-sm text-muted-foreground w-8" onClick={handleCancel}>
            <X size={18} />
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="rounded-sm w-8">
              <MoreHorizontal size={18} />
            </Button>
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

export default TaskRow;