import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne page d'un projet (/projet/<id>) : redirige vers la section Projets. */
export const Route = createFileRoute("/projet/$id")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "projets", replace: true });
  },
});
