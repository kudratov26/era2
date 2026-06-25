import { X, MoreHorizontal, Download, RefreshCw, ExternalLink } from "lucide-react";
import { useQueue } from "../model/useQueue";
import { cn } from "@/shared/lib/utils";
import { useNavigate } from "@/shared/routing";
import type { Task } from "../model/queueEngine";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { STATUS_CONFIG, TYPE_DURATION_MS, typeIcons } from "../model/constants";

interface TaskCardProps {
  task: Task;
  queuePosition?: number;
  onCancel?: () => void;
  onRetry?: () => void;
  onDownload?: () => void;
  onDelete?: () => void;
}

export function TaskCard({
  task,
  queuePosition,
  onCancel,
  onRetry,
  onDownload,
  onDelete,
}: TaskCardProps) {
  const navigate = useNavigate();
  const status = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.queued;
  const isRunning = task.status === "running";

  return (
    <div
      className={cn(
        "p-4 rounded-[16px] border bg-card transition-colors",
        isRunning ? "border-primary/35" : "border-border"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-[48px] h-[48px] rounded-[12px] flex items-center justify-center bg-[linear-gradient(120deg,#3B1A0A_0%,#1A1614_100%)] text-[20px] text-[#FF7A3D] shrink-0">
          {typeIcons[task.type]}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-medium leading-snug text-foreground">
            {task.prompt}
          </p>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="flex items-center gap-1.5 font-medium px-2 py-[3px] rounded-full bg-[#1A1514] text-[#C8BEB6] font-mono text-[12px]">
              <span className="inline-block w-1.5 h-1.5 bg-[#E85420] rounded-full" />
              {task.modelName}
            </span>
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
                  <span>позиция {queuePosition ?? '—'}</span>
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
                    <span>{label ? `за ${label}` : 'готово'}</span>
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
        </div>
      </div>

      {isRunning && (
        <div className="mt-3 h-1.5 rounded-full overflow-hidden bg-secondary">
          <div
            className="h-full rounded-full transition-all duration-300 bg-primary"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <span
            className={cn("px-[10px] py-[5px] rounded-sm text-[12px] font-medium", status.bg)}
            style={{ color: status.color }}
          >
            {status.label}
          </span>

          {isRunning && (
            <span className="ml-2 text-[13px] font-mono tabular-nums font-medium text-[#FF7A3D]">
              {Math.round(task.progress)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {task.status === "done" && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-sm text-primary w-[34px]"
              onClick={onDownload}
            >
              <Download size={18} />
            </Button>
          )}
          {(task.status === "failed" || task.status === "canceled") && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-sm text-primary w-[34px]"
              onClick={onRetry}
            >
              <RefreshCw size={18} />
            </Button>
          )}
          {(isRunning || task.status === "queued") && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-sm w-[34px] text-muted-foreground"
              onClick={onCancel}
            >
              <X size={18} />
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="rounded-sm text-muted-foreground md:w-8 w-[34px]">
                <MoreHorizontal size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {task.status === "done" && (
                <DropdownMenuItem onClick={onDownload}>
                  <Download size={16} className="mr-2" />
                  Скачать
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate(`/task/${task.id}`)}>
                <ExternalLink size={16} className="mr-2" />
                Перейти
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <X size={16} className="mr-2" />
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </div>
    </div>
  );
}

export default TaskCard;