import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/routes";

function Logout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout().then(() => {
      navigate(ROUTES.LOGIN, { replace: true });
    });
  }, [logout, navigate]);

  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner className="size-10 text-primary" />
    </div>
  );
}

export default Logout;
