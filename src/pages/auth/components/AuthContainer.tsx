
import { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

type AuthContainerProps = {
  children: ReactNode;
  footerContent?: ReactNode;
};

const AuthContainer = ({ children, footerContent }: AuthContainerProps) => {
  const isMobile = useIsMobile();
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className={isMobile ? "w-[95%] max-w-md" : "w-[400px]"}>
        <CardHeader>
          <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
        </CardHeader>
        <CardContent>
          {children}
        </CardContent>
        {footerContent && (
          <CardFooter className="flex justify-center">
            {footerContent}
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default AuthContainer;
