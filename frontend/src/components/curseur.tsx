/**
 * Curseur animé du site public : un point (6 px) qui suit exactement la
 * souris et un anneau (36 px) qui le suit avec un léger retard.
 * - Sur un lien ou un bouton, l'anneau grandit (56 px) avec un fond orange léger.
 * - Au clic, il se resserre brièvement.
 * - Uniquement avec une vraie souris, jamais avec « réduire les animations ».
 * - Le curseur du système n'est masqué qu'après le premier mouvement capté
 *   (classe .curseur-actif sur <html>), et reste normal dans les champs de texte.
 * Aucun rendu React pendant les mouvements : tout passe par les styles.
 */
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CURSEUR } from "@/lib/animations";

const INTERACTIFS = 'a[href], button, [role="button"], summary, label, select';
const CHAMPS_TEXTE =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]):not([type="color"]), textarea, [contenteditable=""], [contenteditable="true"]';

const element = (cible: EventTarget | null) => (cible instanceof Element ? cible : null);

export function Curseur() {
  const sourisFine = useMediaQuery(CURSEUR.media);
  const reduit = useMediaQuery("(prefers-reduced-motion: reduce)");
  if (!sourisFine || reduit) return null;
  return <CurseurActif />;
}

function CurseurActif() {
  const pointRef = useRef<HTMLDivElement>(null);
  const anneauRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const point = pointRef.current;
    const anneau = anneauRef.current;
    if (!point || !anneau) return;
    const racine = document.documentElement;

    let x = 0;
    let y = 0;
    let anneauX = 0;
    let anneauY = 0;
    let echelle = 1;
    let cible = 1;
    let survol = false;
    let appui = false;
    let pret = false;
    let image = 0;

    const afficher = (visible: boolean) => {
      point.dataset.visible = String(visible);
      anneau.dataset.visible = String(visible);
    };

    const boucle = () => {
      image = 0;
      anneauX += (x - anneauX) * CURSEUR.suivi;
      anneauY += (y - anneauY) * CURSEUR.suivi;
      echelle += (cible - echelle) * 0.25;
      anneau.style.transform = `translate3d(${anneauX}px, ${anneauY}px, 0) translate(-50%, -50%) scale(${echelle})`;
      const enMouvement =
        Math.abs(x - anneauX) > 0.1 || Math.abs(y - anneauY) > 0.1 || Math.abs(cible - echelle) > 0.002;
      if (enMouvement) image = requestAnimationFrame(boucle);
    };
    const relancer = () => {
      if (!image) image = requestAnimationFrame(boucle);
    };
    const majEchelle = () => {
      cible = (survol ? CURSEUR.anneauSurvol / CURSEUR.anneau : 1) * (appui ? CURSEUR.resserrementClic : 1);
      anneau.dataset.survol = String(survol);
      relancer();
    };

    const surMouvement = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!pret) {
        // Premier mouvement : le curseur animé fonctionne, on masque celui du système
        pret = true;
        anneauX = x;
        anneauY = y;
        racine.classList.add("curseur-actif");
      }
      point.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      afficher(!element(event.target)?.closest(CHAMPS_TEXTE));
      relancer();
    };
    const surSurvol = (event: MouseEvent) => {
      const cibleSurvol = element(event.target);
      survol = !!cibleSurvol?.closest(INTERACTIFS) && !cibleSurvol.closest(CHAMPS_TEXTE);
      majEchelle();
    };
    const surAppui = () => {
      appui = true;
      majEchelle();
    };
    const surRelache = () => {
      appui = false;
      majEchelle();
    };
    const surSortie = () => afficher(false);

    window.addEventListener("mousemove", surMouvement, { passive: true });
    document.addEventListener("mouseover", surSurvol, { passive: true });
    window.addEventListener("mousedown", surAppui, { passive: true });
    window.addEventListener("mouseup", surRelache, { passive: true });
    racine.addEventListener("mouseleave", surSortie);
    window.addEventListener("blur", surSortie);

    return () => {
      cancelAnimationFrame(image);
      racine.classList.remove("curseur-actif");
      window.removeEventListener("mousemove", surMouvement);
      document.removeEventListener("mouseover", surSurvol);
      window.removeEventListener("mousedown", surAppui);
      window.removeEventListener("mouseup", surRelache);
      racine.removeEventListener("mouseleave", surSortie);
      window.removeEventListener("blur", surSortie);
    };
  }, []);

  return (
    <>
      <div ref={anneauRef} className="curseur-anneau" aria-hidden="true" data-visible="false" />
      <div ref={pointRef} className="curseur-point" aria-hidden="true" data-visible="false" />
    </>
  );
}
