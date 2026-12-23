import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-3 text-gray-900">404</h1>
        <p className="text-lg text-gray-600 mb-4">Página não encontrada</p>
        <a href="/" className="text-primary hover:underline font-medium">
          Voltar ao início
        </a>
      </div>
    </div>
  );
};

export default NotFound;
