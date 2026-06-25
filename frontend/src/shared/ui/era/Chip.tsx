import * as React from "react"
import { cn } from "@/shared/lib/utils"

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: React.ReactNode
}

/**
 * ERA2 Chip — pill filter button. Use for tags, filters, segmented controls.
 */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ active = false, children, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      data-active={active}
      className={cn(
        "inline-flex items-center gap-1.5 px-3.5 h-[34px] rounded-full",
        "text-[13px] font-medium leading-none",
        "border transition-colors duration-200",
        active
          ? "bg-primary text-primary-foreground rounded-full shadow-[0_6px_24px_-6px_rgba(232,84,32,0.4),inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#ff7a3d]"
          : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-[hsl(20_17%_20%)]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
)
Chip.displayName = "Chip"
