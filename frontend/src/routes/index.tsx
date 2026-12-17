/**
 * Page d'accueil (site à page unique) de Meite Mariama Yasmine.
 * 1. Profil et logos      #accueil
 * 2. À propos + parcours #a-propos (colonne Formation : #education),
 *                         certifications, approche, valeurs
 * 3. Projets (API)        #projets
 * 4. Expérience           #experience
 * 5. Travaillons ensemble (bouton vers /contact)
 */
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AnimationsProvider } from "@/components/apparition";
import { FondMontagnes } from "@/components/fond-montagnes";
import { Curseur } from "@/components/curseur";
import { SectionAccueil } from "@/components/sections/accueil";
import { SectionAPropos } from "@/components/sections/a-propos";
import { SectionProjets } from "@/components/sections/projets";
import { SectionExperience } from "@/components/sections/experience";
import { SectionTravaillonsEnsemble } from "@/components/sections/travaillons-ensemble";
import { usePublicProjects } from "@/hooks/usePublicProjects";

export const Route = createFileRoute("/")({
  component: () => (
    <AnimationsProvider>
      <HomePage />
      <Curseur />
    </AnimationsProvider>
  ),
});

function HomePage() {
  const projets = usePublicProjects();

  return (
    <div className="relative min-h-screen bg-white">
      <FondMontagnes profondeur voile="bg-linear-to-b from-white/0 to-white/30" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1">
          <SectionAccueil />
          <SectionAPropos />
          <SectionProjets {...projets} />
          <SectionExperience />
          <SectionTravaillonsEnsemble />
        </main>

        <Footer />
      </div>
    </div>
  );
}
