import * as React from "react";
import { Outlet, createRootRoute, useNavigate } from "@tanstack/react-router";
import { Toaster, toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const TanStackRouterDevtools = import.meta.env.PROD
  ? () => null
  : React.lazy(() =>
      import("@tanstack/router-devtools").then((res) => ({
        default: res.TanStackRouterDevtools,
      })),
    );

/**
 * Session expirée (réponse 401) : déconnexion, message, puis /login.
 * Plusieurs requêtes refusées en même temps n'affichent qu'un seul message.
 */
function SessionWatcher() {
  const { sessionExpired, acknowledgeSessionExpired } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!sessionExpired) return;
    acknowledgeSessionExpired();
    toast.error("Session expirée, reconnecte-toi", { id: "session-expired" });
    navigate({ to: "/login" });
  }, [sessionExpired, acknowledgeSessionExpired, navigate]);

  return null;
}

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster richColors closeButton position="top-right" />
      {/* Après le Toaster, pour que le message soit bien affiché */}
      <SessionWatcher />
      <React.Suspense fallback={null}>
        <TanStackRouterDevtools />
      </React.Suspense>
    </>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
