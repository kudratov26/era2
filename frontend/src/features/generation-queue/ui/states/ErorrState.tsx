import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

export interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = "Ошибка загрузки",
  onRetry,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16", className)}>
      <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
      <p className="text-zinc-500 text-sm mb-4">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Повторить
        </Button>
      )}
    </div>
  );
};
