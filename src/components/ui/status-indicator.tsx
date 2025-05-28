
import * as React from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

const statusIndicatorVariants = cva(
  "inline-flex items-center gap-2 text-sm font-medium",
  {
    variants: {
      variant: {
        default: "text-foreground",
        success: "text-green-600",
        warning: "text-amber-600",
        error: "text-red-600",
        info: "text-blue-600",
        pending: "text-gray-600"
      },
      size: {
        sm: "text-xs",
        default: "text-sm",
        lg: "text-base"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)

const dotVariants = cva(
  "rounded-full",
  {
    variants: {
      variant: {
        default: "bg-gray-400",
        success: "bg-green-500 animate-pulse",
        warning: "bg-amber-500 animate-pulse",
        error: "bg-red-500 animate-pulse",
        info: "bg-blue-500 animate-pulse",
        pending: "bg-gray-400 animate-bounce"
      },
      size: {
        sm: "h-2 w-2",
        default: "h-3 w-3",
        lg: "h-4 w-4"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)

interface StatusIndicatorProps 
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statusIndicatorVariants> {
  label: string
  showDot?: boolean
  pulse?: boolean
}

const StatusIndicator = React.forwardRef<HTMLDivElement, StatusIndicatorProps>(
  ({ className, variant, size, label, showDot = true, pulse = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(statusIndicatorVariants({ variant, size }), className)}
        {...props}
      >
        {showDot && (
          <span 
            className={cn(
              dotVariants({ variant, size }),
              pulse && "animate-pulse"
            )} 
          />
        )}
        <span>{label}</span>
      </div>
    )
  }
)
StatusIndicator.displayName = "StatusIndicator"

export { StatusIndicator, statusIndicatorVariants }
