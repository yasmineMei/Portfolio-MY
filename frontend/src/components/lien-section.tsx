/**
 * Lien vers une section de l'accueil : <Link to="/" hash="...">.
 * - Sur l'accueil : défilement doux jusqu'à la section, sans recharger.
 * - Ailleurs (/contact, page d'un projet) : ouvre l'accueil directement à la
 *   bonne section (défilement géré par TanStack Router).
 */
import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { defilerVersSection, type SectionId } from "@/lib/sections";

interface LienSectionProps {
  section: SectionId;
  className?: string;
  children: ReactNode;
  /** Appelé au clic, avant le défilement (ex. fermer le menu mobile). */
  onNavigate?: () => void;
  "aria-current"?: "location" | undefined;
  "aria-label"?: string;
  "data-actif"?: boolean;
}

export function LienSection({ section, onNavigate, children, ...rest }: LienSectionProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Nouvel onglet, clic du milieu… : comportement normal du navigateur
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    onNavigate?.();
    if (pathname !== "/") return; // TanStack Router ouvre l'accueil à la section

    event.preventDefault();
    // Une image plus tard : le menu mobile est déjà fermé quand la page défile
    requestAnimationFrame(() => defilerVersSection(section));
    navigate({
      to: "/",
      hash: section,
      replace: true,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  };

  return (
    <Link
      to="/"
      hash={section}
      // Arrivée depuis une autre page : saut direct à la section
      hashScrollIntoView={{ block: "start" }}
      activeOptions={{ exact: true, includeHash: true }}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </Link>
  );
}
