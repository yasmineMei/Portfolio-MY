/**
 * Section 3 : Projets, chargés depuis l'API (dashboard).
 * Pendant le réveil du serveur, des cartes de chargement réservent la place :
 * la page ne saute pas et les liens Éducation et Expérience arrivent au bon
 * endroit. Si le serveur ne répond pas, seule cette section affiche l'erreur.
 */
import { useEffect, useRef } from "react";
import {
  ProjectCard,
  ProjectCardSkeleton,
  ProjectsLoadingNotice,
} from "@/components/project-card";
import { Apparition } from "@/components/apparition";
import { EmptyState, ErrorState } from "@/components/states";
import { TitreSection } from "@/components/sections/titre-section";
import { FaGithub } from "react-icons/fa";
import { REACTION_BOUTON, delaiCascade } from "@/lib/animations";
import { EXTERNAL_LINK, GITHUB_PROFILE } from "@/lib/site";
import type { PublicProjects } from "@/hooks/usePublicProjects";

/**
 * Quand les projets arrivent, la section change un peu de hauteur. Si elle
 * est au-dessus de l'écran (visiteur arrivé sur /#education, par exemple),
 * on décale le défilement d'autant : ce qu'il lit ne bouge pas.
 * Fait à la main : l'ancrage automatique des navigateurs ne couvre pas
 * Safari ni les blocs animés.
 */
function useHauteurStable() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    let hauteur = section.offsetHeight;
    const observateur = new ResizeObserver(() => {
      const nouvelle = section.offsetHeight;
      const ecart = nouvelle - hauteur;
      hauteur = nouvelle;
      // Bas de la section caché (au-dessus de l'écran ou sous l'en-tête) :
      // le changement a lieu hors de la partie lue, on compense.
      const hautVisible = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      if (ecart !== 0 && section.getBoundingClientRect().bottom - ecart <= hautVisible + 4) {
        window.scrollBy({ top: ecart, behavior: "instant" });
      }
    });
    observateur.observe(section);
    return () => observateur.disconnect();
  }, []);

  return ref;
}

export function SectionProjets({ projects, status, error, slow, retry, placeholderCount }: PublicProjects) {
  const ref = useHauteurStable();
  return (
    <section
      ref={ref}
      id="projets"
      tabIndex={-1}
      aria-labelledby="projets-titre"
      aria-busy={status === "loading"}
      className="scroll-mt-24 outline-none py-20 px-4 bg-gradient-to-br from-gray-50 to-white"
    >
      <div className="max-w-7xl mx-auto">
        <TitreSection sousTitre="Découvrez mes réalisations les plus significatives qui démontrent mon expertise en développement Full-Stack">
          <span id="projets-titre">
            Mes <span className="text-[#c76140]">Projets</span>
          </span>
        </TitreSection>

        {status === "loading" && (
          <>
            <ProjectsLoadingNotice slow={slow} />
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: placeholderCount }).map((_, i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          </>
        )}

        {status === "error" && (
          <ErrorState
            message={`Impossible de charger les projets. ${error ?? ""}`}
            onRetry={retry}
            className="max-w-xl mx-auto"
          />
        )}

        {status === "success" && projects.length === 0 && (
          <EmptyState
            title="Aucun projet pour le moment"
            description="Les projets seront bientôt publiés ici."
            className="max-w-xl mx-auto"
          />
        )}

        {status === "success" && projects.length > 0 && (
          <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <Apparition
                as="li"
                key={project._id}
                delai={delaiCascade(index)}
                className="flex flex-col [&>*]:flex-1"
              >
                <ProjectCard project={project} />
              </Apparition>
            ))}
          </ul>
        )}

        {/* Tous les dépôts, y compris ceux qui ne sont pas présentés ici */}
        <div className="text-center mt-12">
          <a
            href={GITHUB_PROFILE}
            {...EXTERNAL_LINK}
            className={`inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-[#c76140] text-white font-semibold hover:bg-[#b15438] shadow-lg ${REACTION_BOUTON}`}
          >
            <FaGithub className="w-5 h-5" aria-hidden="true" />
            Tous mes projets sur GitHub
            <span className="sr-only">(nouvel onglet)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
