
import { useNavigate, useParams, useLocation } from "react-router-dom";

export const useRouter = () => {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  return {
    pathname: location.pathname,
    query: Object.fromEntries(new URLSearchParams(location.search)),
    params,
    navigate,
    push: navigate,
  };
};

export default useRouter;
