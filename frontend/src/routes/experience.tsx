import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne page /experience : redirige vers la section de l'accueil. */
export const Route = createFileRoute("/experience")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "experience", replace: true });
  },
});
