import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";

import { Header } from "../components/header";
import { Footer } from "../components/footer";
import { AnimationsProvider } from "@/components/apparition";
import { FondMontagnes } from "@/components/fond-montagnes";
import { Curseur } from "@/components/curseur";

export const Route = createFileRoute("/_home")({
  component: RouteComponent,
});

/** Page où le fond prend un léger effet de profondeur : Contact. */
const avecProfondeur = (pathname: string) => pathname === "/contact";

function RouteComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <AnimationsProvider>
      <div className="relative min-h-screen bg-white">
        {/* Image en arrière-plan avec overlay */}
        <FondMontagnes
          profondeur={avecProfondeur(pathname)}
          voile="bg-linear-to-b from-white/0 to-white/20"
        />

        {/* Contenu au-dessus */}
        <div className="relative z-10 flex flex-col min-h-screen">
          <Header />

          {/* Contenu principal : chaque page fournit son propre <main> */}
          <div className="flex flex-1 flex-col">
            <Outlet />
          </div>

          <Footer />
        </div>
      </div>
      <Curseur />
    </AnimationsProvider>
  );
}
