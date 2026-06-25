import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  progress: number;
  showPercentage?: boolean;
}

export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  ({ progress, showPercentage = true, className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center gap-2", className)} {...props}>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-orange-500 rounded-full transition-all duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showPercentage && (
        <span className="text-[11px] font-mono text-zinc-400 min-w-[32px] text-right">
          {Math.round(progress)}%
        </span>
      )}
    </div>
  )
);
ProgressBar.displayName = "ProgressBar";
