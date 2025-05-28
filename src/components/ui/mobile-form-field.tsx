
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileFormFieldProps {
  label: string;
  type?: "text" | "number" | "email" | "tel" | "password" | "textarea" | "search";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  className?: string;
  autoComplete?: string;
  inputMode?: "text" | "numeric" | "decimal" | "tel" | "search" | "email" | "url";
}

const MobileFormField: React.FC<MobileFormFieldProps> = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  error,
  className,
  autoComplete,
  inputMode
}) => {
  const isMobile = useIsMobile();
  
  // Auto-detect inputMode based on type if not provided
  const getInputMode = () => {
    if (inputMode) return inputMode;
    
    switch (type) {
      case "number":
        return "numeric";
      case "email":
        return "email";
      case "tel":
        return "tel";
      case "search":
        return "search";
      default:
        return "text";
    }
  };

  // Auto-detect autoComplete based on type
  const getAutoComplete = () => {
    if (autoComplete) return autoComplete;
    
    switch (type) {
      case "email":
        return "email";
      case "tel":
        return "tel";
      case "password":
        return "current-password";
      default:
        return "off";
    }
  };

  const inputProps = {
    id: label.toLowerCase().replace(/\s+/g, '-'),
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    placeholder,
    required,
    autoComplete: getAutoComplete(),
    inputMode: getInputMode(),
    className: cn(
      "transition-all duration-200",
      isMobile && "text-base", // Prevent zoom on iOS
      error && "border-red-500 focus:border-red-500",
      className
    )
  };

  return (
    <div className="space-y-2">
      <Label 
        htmlFor={inputProps.id}
        className={cn(
          "text-sm font-medium",
          required && "after:content-['*'] after:ml-0.5 after:text-red-500"
        )}
      >
        {label}
      </Label>
      
      {type === "textarea" ? (
        <Textarea
          {...inputProps}
          rows={isMobile ? 3 : 4}
          className={cn(
            inputProps.className,
            "resize-none" // Disable resize on mobile
          )}
        />
      ) : (
        <Input
          {...inputProps}
          type={type === "search" ? "text" : type}
          className={cn(
            inputProps.className,
            isMobile && "h-11" // Larger touch targets on mobile
          )}
        />
      )}
      
      {error && (
        <p className="text-sm text-red-600 mt-1">{error}</p>
      )}
    </div>
  );
};

export { MobileFormField };
