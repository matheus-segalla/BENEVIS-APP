
import * as React from "react"
import { cn } from "@/lib/utils"
import { Plus } from "lucide-react"

interface FloatingActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
  size?: "sm" | "default" | "lg"
  theme?: "primary" | "secondary" | "success" | "warning" | "danger"
}

const FloatingActionButton = React.forwardRef<HTMLButtonElement, FloatingActionButtonProps>(
  ({ className, icon, position = "bottom-right", size = "default", theme = "primary", children, ...props }, ref) => {
    const positions = {
      "bottom-right": "fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-4",
      "bottom-left": "fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-4",
      "top-right": "fixed top-[calc(4rem+env(safe-area-inset-top,0px))] right-4",
      "top-left": "fixed top-[calc(4rem+env(safe-area-inset-top,0px))] left-4"
    }

    const sizes = {
      sm: "h-12 w-12",
      default: "h-14 w-14",
      lg: "h-16 w-16"
    }

    const iconSizes = {
      sm: "h-5 w-5",
      default: "h-6 w-6", 
      lg: "h-7 w-7"
    }

    const themes = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/25",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-secondary/25",
      success: "bg-green-600 text-white hover:bg-green-700 shadow-green-600/25",
      warning: "bg-yellow-600 text-white hover:bg-yellow-700 shadow-yellow-600/25",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-red-600/25"
    }

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-full shadow-lg transition-transform duration-150 active:scale-95 z-40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2",
          positions[position],
          sizes[size],
          themes[theme],
          "md:hidden", // Only show on mobile
          className
        )}
        {...props}
      >
        {icon ? (
          React.cloneElement(icon as React.ReactElement, {
            className: cn(iconSizes[size], "group-hover:rotate-90 transition-transform duration-300")
          })
        ) : (
          <Plus className={cn(iconSizes[size], "group-hover:rotate-90 transition-transform duration-300")} />
        )}
        {children}
      </button>
    )
  }
)
FloatingActionButton.displayName = "FloatingActionButton"

export { FloatingActionButton }
