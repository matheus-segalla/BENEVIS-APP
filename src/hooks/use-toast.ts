
// Import from the correct module
import { useToast as useToastShadCN } from "@/components/ui/toast";

export const useToast = useToastShadCN;

type ToastProps = {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
};

export const toast = {
  success: (title: string, props?: Omit<ToastProps, "title" | "variant">) => {
    const { description } = props || {};
    useToastShadCN().toast({
      title,
      description,
      variant: "default",
    });
  },
  error: (title: string, props?: Omit<ToastProps, "title" | "variant">) => {
    const { description } = props || {};
    useToastShadCN().toast({
      title,
      description,
      variant: "destructive",
    });
  },
  info: (title: string, props?: Omit<ToastProps, "title" | "variant">) => {
    const { description } = props || {};
    useToastShadCN().toast({
      title,
      description,
    });
  },
};
