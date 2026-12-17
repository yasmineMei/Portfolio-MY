import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne page /projet : redirige vers la section de l'accueil. */
export const Route = createFileRoute("/projet")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "projets", replace: true });
  },
});
