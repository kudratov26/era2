import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface LoadingStateProps {
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ className }) => {
  return (
          <div className="max-w-[1440px] mx-auto px-4 md:px-40 md:pt-10 pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-20">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-card border border-border rounded-[16px] animate-pulse" />
          ))}
        </div>
        <div className="space-y-2.5 mt-20">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-23 bg-card border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
  );
};
