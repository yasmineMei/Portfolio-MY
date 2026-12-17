/**
 * Sections de la page d'accueil, dans l'ordre d'affichage.
 * Les identifiants servent d'ancres : /#a-propos, /#projets…
 * « education » est la colonne Formation, à l'intérieur de « À propos ».
 */
export const SECTIONS = [
  { id: "accueil", label: "Accueil" },
  { id: "a-propos", label: "À propos" },
  { id: "education", label: "Éducation" },
  { id: "projets", label: "Projets" },
  { id: "experience", label: "Expérience" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * Ligne (en px depuis le haut de la fenêtre) qui décide de la section
 * « visible » : juste sous l'en-tête (96 px). Un lien du menu amène sa
 * section exactement là, elle est donc aussitôt surlignée.
 */
export const LIGNE_SECTION_ACTIVE = 96 + 40;

export const prefereMoinsDAnimations = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Fait défiler jusqu'à une section de l'accueil, en douceur sauf si le
 * visiteur préfère réduire les animations. Le focus suit, pour le clavier
 * et les lecteurs d'écran, sans provoquer un second défilement.
 */
export function defilerVersSection(id: SectionId) {
  const cible = document.getElementById(id);
  if (!cible) return;
  const behavior: ScrollBehavior = prefereMoinsDAnimations() ? "auto" : "smooth";
  if (id === "accueil") window.scrollTo({ top: 0, behavior });
  else cible.scrollIntoView({ behavior, block: "start" });
  cible.focus({ preventScroll: true });
}
