import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne page /about : redirige vers la section de l'accueil. */
export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "a-propos", replace: true });
  },
});
