/**
 * Réglages des animations du site public (accueil, Contact, pages de projet).
 *
 * Règles : 0,2 à 0,6 s, pas de rebond ni de rotation, seulement opacity et
 * transform. Avec « réduire les animations », tout s'affiche directement.
 * Le dashboard et /login n'utilisent aucune de ces animations.
 */
import type { Transition, Variants } from "motion/react";

/** Courbe douce qui ralentit à la fin, sans rebond. */
export const COURBE = [0.22, 1, 0.36, 1] as const;

export const DUREE = {
  courte: 0.25,
  normale: 0.5,
} as const;

/** Distance parcourue par un élément qui apparaît (en px). */
export const DECALAGE_Y = 24;

/** Délai entre deux éléments d'une cascade (en s). */
export const CASCADE = 0.08;

/**
 * Un élément s'anime une seule fois, dès que le moindre bout entre à l'écran
 * (« some » : fonctionne aussi pour les blocs très hauts). Ainsi, rien ne
 * reste transparent dans la partie visible de la page.
 */
export const ZONE_VISIBLE = {
  once: true,
  amount: "some",
  margin: "0px",
} as const;

/** Sections : le titre et le contenu montent de 24 px en apparaissant. */
export const APPARITION: Variants = {
  cache: { opacity: 0, y: DECALAGE_Y },
  visible: { opacity: 1, y: 0 },
};

export const transitionApparition = (delai = 0): Transition => ({
  duration: DUREE.normale,
  ease: COURBE,
  delay: delai,
});

/** Délai d'un élément de grille : la cascade repart à chaque ligne. */
export const delaiCascade = (index: number, colonnes = 3) => (index % colonnes) * CASCADE;

/** Arrivée sur le site : photo, puis nom, puis métier (0,75 s au total). */
export const ARRIVEE = {
  photo: { delai: 0, duree: 0.45 },
  nom: { delai: 0.15, duree: 0.45 },
  metier: { delai: 0.3, duree: 0.45 },
} as const;

/**
 * Logos des technologies : cascade, puis léger flottement.
 * Le flottement est une animation CSS (voir .flottement dans index.css) :
 * une boucle sans fin tourne mieux sur mobile sans JavaScript à chaque image.
 * C'est la seule animation plus longue que 0,6 s, car un aller-retour de
 * 4 px en 0,6 s paraîtrait agité.
 */
export const LOGOS = {
  cascade: 0.06,
  flottement: { amplitude: "-4px", duree: "4s", decalage: 0.35 },
} as const;

/** Fond de montagnes : déplacement maximal (px) au défilement, ordinateur seulement. */
export const PARALLAXE = {
  distance: 40,
  surDefilement: 1600,
  media: "(min-width: 1024px) and (pointer: fine)",
} as const;


/** Trait orange du menu qui glisse vers la page active. */
export const transitionMenu: Transition = { duration: 0.35, ease: COURBE };


/**
 * Boutons : léger soulèvement au survol, petit enfoncement au clic.
 * En CSS (Tailwind) : réaction immédiate, même avant le chargement du
 * JavaScript, et désactivée par « réduire les animations » (motion-safe).
 */
export const REACTION_BOUTON =
  "transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98]";

/**
 * Curseur animé (src/components/curseur.tsx), seulement avec une vraie souris.
 * Tailles en px ; `suivi` : part du chemin parcourue par l'anneau à chaque
 * image (plus petit = plus de retard).
 */
export const CURSEUR = {
  media: "(hover: hover) and (pointer: fine)",
  anneau: 36,
  anneauSurvol: 56,
  suivi: 0.2,
  resserrementClic: 0.8,
} as const;
