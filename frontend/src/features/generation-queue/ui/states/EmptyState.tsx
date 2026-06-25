import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export interface EmptyStateProps {
  message?: string;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  message = "Нет задач",
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16", className)}>
      <Inbox className="h-12 w-12 text-zinc-700 mb-4" />
      <p className="text-zinc-500 text-sm">{message}</p>
    </div>
  );
};
