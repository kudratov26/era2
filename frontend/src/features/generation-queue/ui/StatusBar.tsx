import * as React from "react";
import { useNavigate, useLocation } from "@/shared/routing";
import { useQueueContext } from "../model/QueueProvider";
import { ProgressBar } from "./ProgressBar";
import { cn } from "@/shared/lib/utils";
import { Loader2, ChevronRight, ArrowRight } from "lucide-react";
import { TaskStatus } from "../model/queueEngine";
import { typeIcons } from "../model/constants";
import { GenType } from "@/entities/generation";
import Eclipse from "@/shared/ui/Eclipse";


export const StatusBar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { tasks, loading } = useQueueContext();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const runningTasks = tasks.filter((t) => t.status === "running");
  const queuedTasks = tasks.filter((t) => t.status === "queued");
  const activeCount = runningTasks.length + queuedTasks.length;

  const statusText: Record<TaskStatus, string> = {
    queued: "в очереди",
    running: "в процессе",
    done: "завершено",
    failed: "ошибка",
    canceled: "отменено",
  };

  const typeText: Record<GenType, string> = {
    image: "изображения",
    video: "видео",
    audio: "аудио",
    text: "текста",
  };

  if (loading || activeCount === 0 || pathname === "/queue") {
    return null;
  }


  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate("/queue");
  };

  const averageProgress = runningTasks.length > 0
    ? Math.round(runningTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / runningTasks.length)
    : 0;

  const isGenerationPage = ["/text", "/design"].includes(pathname);
  const isVideoPage = ["/video", "/audio"].includes(pathname);
  const mobileBottomClass = isGenerationPage ? "bottom-65" : isVideoPage ? "bottom-85" : "bottom-0";

  // Single task - desktop only
  if (activeCount === 1) {
    const task = runningTasks[0] || queuedTasks[0];
    const isRunning = task.status === "running";

    return (
      <>
        {/* Mobile */}
        <div
          onClick={handleClick}
          className={cn(
            "py-2.5 pl-3 pr-3.5 mx-3 fixed z-50 bg-[#1A1614] border border-[#E85420]/40 shadow-xl cursor-pointer",
            "md:hidden", mobileBottomClass, "left-0 right-0 w-auto rounded-[18px]"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Eclipse className="w-[18px] h-[18px]" />
              <div>
                <h3 className="text-[13px] font-semibold text-foreground mb-px">
                  Генерации идут
                </h3>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {activeCount} активны · {averageProgress}%
                </span>
              </div>
            </div>
            <ArrowRight size={14} color="hsl(var(--muted-foreground))" />
          </div>
          <div className="mt-3">
            <ProgressBar progress={averageProgress} showPercentage={false} />
          </div>
        </div>

        {/* Desktop */}
        <div
          onClick={handleClick}
          className={cn(
            "pt-3 pb-[14px] px-[14px] fixed z-50 bg-[#1A1614] backdrop-blur-sm border border-[#E85420]/40 rounded-[18px] shadow-xl cursor-pointer hover:bg-zinc-800/95 transition-colors",
            "hidden md:block md:bottom-6 md:right-6 md:w-[320px]"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 pb-3">
              <Eclipse className="w-[18px] h-[18px]" />
              <div>
                <h3 className="text-[13px] font-semibold text-foreground mb-px">
                  Генерация {typeText[task.type]}
                </h3>
                <span className="text-[11px] text-muted-foreground font-mono">{task.modelName} · {task.progress}%</span>
              </div>
            </div>
            <ArrowRight size={14} color="hsl(var(--muted-foreground))" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[10px] bg-[linear-gradient(120deg,#3B1A0A_0%,#1A1614_100%)] text-[14px] text-[#FF7A3D] flex items-center justify-center">
              {typeIcons[task.type]}
            </div>
            <div className="flex-1">
              <p className="text-[12px] text-muted-foreground whitespace-pre-wrap truncate line-clamp-2 mb-2.5">{task.prompt}</p>
              <ProgressBar progress={task.progress || 0} showPercentage={false} />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div
        onClick={handleClick}
        className={cn(
          "py-2.5 pl-3 pr-3.5 mx-3 fixed z-50 bg-[#1A1614] border border-[#E85420]/40 shadow-xl cursor-pointer",
          "md:hidden", mobileBottomClass, "left-0 right-0 w-auto rounded-t-[18px]"
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Eclipse className="w-[18px] h-[18px]" />
            <div>
              <h3 className="text-[13px] font-semibold text-foreground mb-px">
                Генерации идут
              </h3>
              <span className="text-[11px] text-muted-foreground font-mono">
                {activeCount} активны · {averageProgress}%
              </span>
            </div>
          </div>
          <ArrowRight size={14} color="hsl(var(--muted-foreground))" />
        </div>
        <div className="mt-3">
          <ProgressBar progress={averageProgress} showPercentage={false} />
        </div>
      </div>

      <div
        onClick={handleToggle}
        className={cn(
          "fixed z-50 bg-[#1A1614] backdrop-blur-sm border border-[#E85420]/40 rounded-lg shadow-xl cursor-pointer hover:bg-zinc-800/95 transition-all",
          "hidden md:block md:bottom-6 md:right-7",
          isExpanded ? "w-[332px] border rounded-lg" : "w-fit"
        )}
      >
        {/* Collapsed state */}
        {!isExpanded ? (
          <div className="pl-[14px] pr-4 py-2.5 flex items-center gap-3">
            <Eclipse className="w-[16px] h-[16px]" />
            <span className="text-sm font-medium text-zinc-200">
              {activeCount} Генерации идут
            </span>
            <span className="text-[13px] text-[#FF7A3D] font-mono">
              ·
            </span>
            {runningTasks.length > 0 && (
              <span className="text-[13px] text-[#FF7A3D] font-mono">
                {averageProgress}%
              </span>
            )}
          </div>
        ) : (
          /* Expanded state */
          <div className="py-3">
            <div className="px-3.5">
              {/* Header */}
              <div className="flex items-center mb-2.5 gap-2.5">
                <Eclipse className="w-[18px] h-[18px]" />
                <div className="flex flex-col gap-px">
                  <span className="text-[13px] font-semibold text-foreground">
                    Генерации идут
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="font-mono">{activeCount} активны •</span>
                    {runningTasks.length > 0 && (
                      <span className="font-mono">{averageProgress}%</span>
                    )}
                  </div>
                </div>
              </div>

              {/* task list */}
              <div className="space-y-2.5 pt-1 pb-2.5">
                {[...runningTasks, ...queuedTasks].slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-center gap-2.5">
                    <div className="p-2 rounded-sm bg-[linear-gradient(120deg,#3B1A0A_0%,#1A1614_100%)] text-xs text-[#FF7A3D]">
                      {typeIcons[task.type]}
                    </div>
                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                      <span className="truncate text-xs text-muted-foreground">{task.prompt}</span>
                      {task.status === "running" && (
                        <ProgressBar progress={task.progress} showPercentage={false} />
                      )}
                    </div>
                    <span className={cn(
                      "font-mono text-[11px] text-right shrink-0",
                      task.status === "running" ? "text-orange-400" : "text-muted-foreground"
                    )}>
                      {task.status === "running" ? `${task.progress.toFixed(0)}%` : statusText[task.status]}
                    </span>
                  </div>
                ))}
              </div>

            </div>
            {/* Footer */}
            <div
              onClick={handleClick}
              className="border-t pt-2.5 px-3.5 flex items-center justify-center gap-1.5 text-[13px] text-[#FF7A3D] font-medium cursor-pointer"
            >
              Открыть очередь
              <ArrowRight size={13} />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
