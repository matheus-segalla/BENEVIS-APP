
import * as React from "react"
import { cn } from "@/lib/utils"
import { Eye, EyeOff, Check, X, AlertCircle } from "lucide-react"

export interface EnhancedInputProps extends React.ComponentProps<"input"> {
  label?: string
  error?: string
  success?: string
  helperText?: string
  showPasswordToggle?: boolean
  validation?: "error" | "success" | "warning"
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  floating?: boolean
}

const EnhancedInput = React.forwardRef<HTMLInputElement, EnhancedInputProps>(
  ({ 
    className, 
    type, 
    label, 
    error, 
    success, 
    helperText, 
    showPasswordToggle = false,
    validation,
    leftIcon,
    rightIcon,
    floating = false,
    ...props 
  }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const [isFocused, setIsFocused] = React.useState(false)
    const [hasValue, setHasValue] = React.useState(!!props.value || !!props.defaultValue)

    const inputType = showPasswordToggle ? (showPassword ? "text" : "password") : type

    const validationIcon = {
      error: <X className="h-4 w-4 text-red-500" />,
      success: <Check className="h-4 w-4 text-green-500" />,
      warning: <AlertCircle className="h-4 w-4 text-amber-500" />
    }

    const validationColor = {
      error: "border-red-500 focus:ring-red-500",
      success: "border-green-500 focus:ring-green-500",
      warning: "border-amber-500 focus:ring-amber-500"
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(!!e.target.value)
      props.onChange?.(e)
    }

    return (
      <div className="space-y-2">
        <div className="relative">
          {/* Floating Label */}
          {floating && label && (
            <label
              className={cn(
                "absolute left-3 transition-all duration-200 pointer-events-none",
                (isFocused || hasValue)
                  ? "top-0 -translate-y-1/2 text-xs bg-background px-1 text-primary font-medium"
                  : "top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
                leftIcon && "left-10"
              )}
            >
              {label}
            </label>
          )}

          {/* Non-floating Label */}
          {!floating && label && (
            <label className="block text-sm font-medium text-foreground mb-1">
              {label}
            </label>
          )}

          {/* Input Container */}
          <div className="relative">
            {/* Left Icon */}
            {leftIcon && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {leftIcon}
              </div>
            )}

            {/* Input */}
            <input
              type={inputType}
              className={cn(
                "flex h-12 w-full rounded-lg border-2 bg-background px-3 py-2 text-base ring-offset-background transition-all duration-200",
                "file:border-0 file:bg-transparent file:text-sm file:font-medium",
                "placeholder:text-muted-foreground/60",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "hover:border-primary/50",
                leftIcon && "pl-10",
                (showPasswordToggle || rightIcon || validation) && "pr-10",
                validation ? validationColor[validation] : "border-input focus-visible:ring-primary focus-visible:border-primary",
                floating && "pt-6 pb-2",
                className
              )}
              ref={ref}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={handleChange}
              {...props}
            />

            {/* Right Side Icons */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {validation && validationIcon[validation]}
              {rightIcon && !validation && rightIcon}
              {showPasswordToggle && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Helper Text */}
        {(error || success || helperText) && (
          <div className="flex items-center gap-1 text-sm">
            {error && (
              <>
                <X className="h-3 w-3 text-red-500 flex-shrink-0" />
                <span className="text-red-600">{error}</span>
              </>
            )}
            {success && !error && (
              <>
                <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                <span className="text-green-600">{success}</span>
              </>
            )}
            {helperText && !error && !success && (
              <span className="text-muted-foreground">{helperText}</span>
            )}
          </div>
        )}
      </div>
    )
  }
)
EnhancedInput.displayName = "EnhancedInput"

export { EnhancedInput }
