
import * as React from "react"
import { cn } from "@/lib/utils"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "shimmer" | "pulse" | "wave"
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "shimmer", ...props }, ref) => {
    const variants = {
      default: "animate-pulse bg-muted",
      shimmer: "relative overflow-hidden bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent",
      pulse: "animate-pulse bg-gradient-to-r from-muted to-muted/50",
      wave: "relative overflow-hidden bg-muted before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:animate-[wave_1.5s_ease-in-out_infinite]"
    }

    return (
      <div
        ref={ref}
        className={cn("rounded-md", variants[variant], className)}
        {...props}
      />
    )
  }
)
Skeleton.displayName = "Skeleton"

export { Skeleton }
