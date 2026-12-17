/**
 * Fond de montagnes fixe du site public.
 * Avec `profondeur`, il remonte très légèrement au défilement (sur ordinateur
 * seulement, et jamais avec « réduire les animations »).
 */
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PARALLAXE } from "@/lib/animations";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import Background from "../images/background.jpg";

export function FondMontagnes({
  profondeur = false,
  voile,
}: {
  profondeur?: boolean;
  /** Classes du dégradé posé sur la photo. */
  voile: string;
}) {
  const ordinateur = useMediaQuery(PARALLAXE.media);
  const reduit = useReducedMotion();
  const actif = profondeur && ordinateur && !reduit;

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, PARALLAXE.surDefilement], [0, -PARALLAXE.distance], {
    clamp: true,
  });

  return (
    <m.div
      aria-hidden="true"
      // Actif : le fond dépasse un peu en bas pour qu'aucun bord n'apparaisse.
      className={`fixed inset-x-0 top-0 z-0 bg-cover bg-center bg-no-repeat ${
        actif ? "-bottom-12 will-change-transform" : "bottom-0"
      }`}
      style={{ backgroundImage: `url(${Background})`, y: actif ? y : 0 }}
    >
      <div className={`absolute inset-0 ${voile}`} />
    </m.div>
  );
}
