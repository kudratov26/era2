// import { useState } from "react";
// import { X, ChevronDown, ChevronUp, MoreHorizontal, Download, RefreshCw } from "lucide-react";
// import { useQueue } from "@/features/generation-queue/model/useQueue";
// import { ModelGlyph } from "@/shared/ui/era/ModelGlyph";
// import { cn } from "@/shared/lib/utils";

// export function StatusBar() {
//   const { tasks } = useQueue();
//   const [expanded, setExpanded] = useState(false);

//   const activeTasks = tasks.filter(t => t.status === "running" || t.status === "queued");
//   const completedTasks = tasks.filter(t => t.status === "done");
//   const failedTasks = tasks.filter(t => t.status === "failed" || t.status === "canceled");

//   if (activeTasks.length === 0 && completedTasks.length === 0 && failedTasks.length === 0) {
//     return null;
//   }

//   const displayTasks = expanded ? [...activeTasks, ...completedTasks.slice(0, 3), ...failedTasks.slice(0, 2)].slice(0, 3) : activeTasks.slice(0, 3);

//   return (
//     <div className="fixed bottom-4 right-4 z-50 w-80">
//       <div
//         className="rounded-xl border shadow-2xl overflow-hidden transition-all duration-300"
//         style={{
//           background: "hsl(var(--popover))",
//           borderColor: "hsl(var(--border))",
//         }}
//       >
//         {/* Header */}
//         <div
//           className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-[rgba(255,255,255,0.02)] transition-colors"
//           onClick={() => setExpanded(!expanded)}
//         >
//           <div className="flex items-center gap-2">
//             <div className="flex items-center gap-1.5">
//               <span className="text-xs font-medium" style={{ color: "hsl(var(--foreground))" }}>
//                 Очередь
//               </span>
//               <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ background: "hsl(var(--primary))", color: "white" }}>
//                 {activeTasks.length}
//               </span>
//             </div>
//             {activeTasks.length > 0 && (
//               <span className="text-[10px]" style={{ color: "hsl(var(--muted-foreground))" }}>
//                 {activeTasks.filter(t => t.status === "running").length} / {activeTasks.filter(t => t.status === "queued").length}
//               </span>
//             )}
//           </div>
//           <div className="flex items-center gap-1">
//             {expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
//           </div>
//         </div>

//         {/* Task List */}
//         {expanded && (
//           <div className="border-t" style={{ borderColor: "hsl(var(--border))" }}>
//             {displayTasks.map((task) => (
//               <TaskItem key={task.id} task={task} />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// function TaskItem({ task }: { task: any }) {
//   const { cancelTask, retryTask, deleteTask } = useQueue();

//   const getStatusInfo = () => {
//     switch (task.status) {
//       case "running":
//         return {
//           label: "Идёт",
//           color: "hsl(var(--primary))",
//           showProgress: true,
//         };
//       case "queued":
//         return {
//           label: "В очереди",
//           color: "hsl(var(--muted-foreground))",
//           showProgress: false,
//         };
//       case "done":
//         return {
//           label: "Готово",
//           color: "#22c55e",
//          showProgress: false,
//         };
//       case "failed":
//         return {
//           label: "Ошибка",
//           color: "#ef4444",
//           showProgress: false,
//         };
//       case "canceled":
//         return {
//           label: "Отменено",
//           color: "hsl(var(--muted-foreground))",
//           showProgress: false,
//         };
//       default:
//         return {
//           label: "Неизвестно",
//           color: "hsl(var(--muted-foreground))",
//           showProgress: false,
//         };
//     }
//   };

//   const statusInfo = getStatusInfo();

//   return (
//     <div
//       className="flex items-center gap-2 px-3 py-2 hover:bg-[rgba(255,255,255,0.02)] transition-colors border-b last:border-b-0"
//       style={{ borderColor: "hsl(var(--border))" }}
//     >
//       {/* Icon */}
//       <ModelGlyph name={task.modelName} size={24} />

//       {/* Content */}
//       <div className="flex-1 min-w-0">
//         <div className="text-xs font-medium truncate" style={{ color: "hsl(var(--foreground))" }}>
//           {task.prompt}
//         </div>
//         <div className="flex items-center gap-1.5 mt-0.5">
//           <span className="text-[10px]" style={{ color: "hsl(var(--muted-foreground))" }}>
//             {task.modelName}
//           </span>
//           <span className="text-[10px] tabular-nums" style={{ color: "hsl(var(--muted-foreground))" }}>
//             {task.credits} cr
//           </span>
//         </div>

//         {/* Status */}
//         <div className="flex items-center gap-1.5 mt-1">
//           <span
//             className="text-[10px] font-medium"
//             style={{ color: statusInfo.color }}
//           >
//             {statusInfo.label}
//           </span>
//           {task.status === "queued" && task.position && (
//             <span className="text-[10px]" style={{ color: "hsl(var(--muted-foreground))" }}>
//               #{task.position}
//             </span>
//           )}
//           {task.status === "running" && (
//             <span className="text-[10px] tabular-nums" style={{ color: "hsl(var(--primary))" }}>
//               {Math.round(task.progress)}%
//             </span>
//           )}
//         </div>

//         {/* Progress Bar */}
//         {statusInfo.showProgress && (
//           <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: "hsl(var(--secondary))" }}>
//             <div
//               className="h-full rounded-full transition-all duration-300"
//               style={{
//                 width: `${task.progress}%`,
//                 background: "hsl(var(--primary))",
//               }}
//             />
//           </div>
//         )}
//       </div>

//       {/* Actions */}
//       <div className="flex items-center gap-0.5">
//         {(task.status === "failed" || task.status === "canceled") && (
//           <button
//             onClick={() => retryTask(task.id)}
//             className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:bg-[rgba(232,84,32,0.1)]"
//             style={{ color: "hsl(var(--primary))" }}
//             title="Повторить"
//           >
//             <RefreshCw size={12} />
//           </button>
//         )}
//         {(task.status === "running" || task.status === "queued") && (
//           <button
//             onClick={() => cancelTask(task.id)}
//             className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:bg-[rgba(239,68,68,0.1)]"
//             style={{ color: "hsl(var(--muted-foreground))" }}
//             title="Отменить"
//           >
//             <X size={12} />
//           </button>
//         )}
//         <button
//           onClick={() => deleteTask(task.id)}
//           className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:bg-[rgba(239,68,68,0.1)]"
//           style={{ color: "hsl(var(--muted-foreground))" }}
//           title="Удалить"
//         >
//           <MoreHorizontal size={12} />
//         </button>
//       </div>
//     </div>
//   );
// }


import * as React from "react";
import { useNavigate } from "@/shared/routing";
import { useQueueContext } from "../model/QueueProvider";
import { ProgressBar } from "./ProgressBar";
import { cn } from "@/shared/lib/utils";
import { Loader2, ChevronRight, Image, Video, FileText, Mic, ArrowRight } from "lucide-react";
import { GenType, GenStatus } from "@/entities/generation";

const typeIcons: Record<GenType, React.ReactNode> = {
  text: <FileText size={12} />,
  image: <Image size={12} />,
  video: <Video size={12} />,
  audio: <Mic size={12} />,
};

export const StatusBar: React.FC = () => {
  const navigate = useNavigate();
  const { tasks, loading } = useQueueContext();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const runningTasks = tasks.filter((t) => t.status === "running");
  const queuedTasks = tasks.filter((t) => t.status === "queued");
  const activeCount = runningTasks.length + queuedTasks.length;

  const statusText: Record<GenStatus, string> = {
    queued: "в очереди",
    running: "в процессе",
    done: "завершено",
    failed: "ошибка",
    canceled: "отменено",
  };

  if (loading || activeCount === 0) {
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

  // Single task - compact card
  if (activeCount === 1) {
    const task = runningTasks[0] || queuedTasks[0];
    const isRunning = task.status === "running";

    return (
      <div
        onClick={handleClick}
        className={cn(
          "fixed z-50 bg-zinc-900/95 backdrop-blur-sm border border-zinc-800 rounded-lg shadow-xl cursor-pointer hover:bg-zinc-800/95 transition-colors",
          "md:bottom-6 md:right-6 md:w-80",
          "bottom-0 left-0 right-0 w-full border-t border-b-0 rounded-t-lg rounded-b-none pb-safe"
        )}
      >
        <div className="p-3 flex items-center gap-3">
          {isRunning ? (
            <Loader2 className="h-4 w-4 text-orange-400 animate-spin" />
          ) : (
            typeIcons[task.type]
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-zinc-300 truncate">
                {task.modelName}
              </span>
              {isRunning && (
                <span className="text-[10px] text-zinc-500 font-mono">
                  {task.progress}%
                </span>
              )}
            </div>
            {isRunning && (
              <ProgressBar progress={task.progress || 0} showPercentage={false} />
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
        </div>
      </div>
    );
  }

  // Multiple tasks - with collapsed/expanded states
  const previewTasks = [...runningTasks, ...queuedTasks].slice(0, 3);

  return (
    <div
      onClick={handleToggle}
      className={cn(
        "fixed z-50 bg-[#1A1614] backdrop-blur-sm border border-[#E85420]/40 rounded-lg shadow-xl cursor-pointer hover:bg-zinc-800/95 transition-all",
        "md:bottom-6 md:right-7",
        "bottom-0 right-0",
        isExpanded ? "w-[332px] border rounded-lg" : "w-fit"
      )}
    >
      {/* Collapsed state */}
      {!isExpanded ? (
        <div className="pl-[14px] pr-4 py-2.5 flex items-center gap-3">
          <Loader2 className="h-4 w-4 text-orange-400 animate-spin" />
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
              <Loader2 className="h-4 w-4 text-orange-400 animate-spin" />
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

            {/* Mini task list */}
            <div className="space-y-2.5 pt-1 pb-2.5">
              {previewTasks.map((task) => (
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
                    {task.status === "running" ? `${task.progress}%` : statusText[task.status]}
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
  );
};
