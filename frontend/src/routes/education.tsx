import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne page /education : redirige vers la section de l'accueil. */
export const Route = createFileRoute("/education")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "education", replace: true });
  },
});
