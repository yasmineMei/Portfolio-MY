import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { m } from "motion/react";
import { X } from "lucide-react";
import {
  FaMailBulk,
  FaHome,
  FaBookOpen,
  FaUser,
  FaBriefcase,
  FaBuilding,
} from "react-icons/fa";
import { Link, useRouterState } from "@tanstack/react-router";
import Logo from "../images/logo.png";
import { SITE } from "@/lib/site";
import { REACTION_BOUTON, transitionMenu } from "@/lib/animations";
import { LIGNE_SECTION_ACTIVE, SECTIONS, type SectionId } from "@/lib/sections";
import { LienSection } from "@/components/lien-section";

type CleMenu = SectionId | "contact";

const ICONES: Record<CleMenu, typeof FaHome> = {
  accueil: FaHome,
  "a-propos": FaUser,
  projets: FaBriefcase,
  education: FaBookOpen,
  experience: FaBuilding,
  contact: FaMailBulk,
};

/** Section visible à l'écran, repérée par une ligne juste sous l'en-tête. */
function useSectionVisible(actif: boolean, hash: string) {
  const [section, setSection] = useState<SectionId>("accueil");

  useEffect(() => {
    if (!actif) return;
    let frame = 0;
    const calculer = () => {
      frame = 0;
      const ligne = LIGNE_SECTION_ACTIVE;
      // Dernière section traversée par la ligne ; entre deux sections, la
      // dernière dont le haut est passé. Sur ordinateur, « À propos » et
      // « Éducation » commencent à la même hauteur (deux colonnes) : l'adresse
      // (#a-propos ou #education) départage.
      let traversee: { id: SectionId; top: number } | null = null;
      let passee: SectionId = "accueil";
      for (const { id } of SECTIONS) {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (!rect || rect.top > ligne) continue;
        passee = id;
        if (rect.bottom <= ligne) continue;
        const memeHauteur = traversee && Math.abs(rect.top - traversee.top) < 2;
        if (!memeHauteur || hash === id) traversee = { id, top: rect.top };
      }
      setSection(traversee?.id ?? passee);
    };
    const planifier = () => {
      if (!frame) frame = requestAnimationFrame(calculer);
    };
    planifier();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, [actif, hash]);

  return section;
}

/** Entrée du menu à surligner : section visible sur l'accueil, sinon la page. */
function useCleActive(): CleMenu | null {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const hash = useRouterState({ select: (state) => state.location.hash });
  const section = useSectionVisible(pathname === "/", hash);
  if (pathname === "/") return section;
  if (pathname === "/contact") return "contact";
  return null;
}

/** Largeur de référence du trait (px) : il est ensuite étiré avec scaleX. */
const LARGEUR_TRAIT = 100;
type PositionTrait = { x: number; scaleX: number };

// Dernière position connue : quand l'en-tête est recréé (accueil ↔ autres
// pages), le trait repart de là au lieu d'apparaître d'un coup.
let dernierePosition: PositionTrait | null = null;

/**
 * Trait orange sous l'entrée active du menu : il glisse vers la section
 * visible (transform uniquement). Mesuré par ResizeObserver, donc juste après
 * un changement de section, de taille de fenêtre ou le chargement des polices.
 */
function useTraitMenu(cle: CleMenu | null) {
  const navRef = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<PositionTrait | null>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const mesurer = () => {
      const actif = nav.querySelector<HTMLElement>('a[data-actif="true"]');
      if (!actif || actif.offsetWidth === 0) {
        setPosition(null);
        return;
      }
      const largeur = actif.offsetWidth * 0.75;
      const suivante = {
        x: actif.offsetLeft + (actif.offsetWidth - largeur) / 2,
        scaleX: largeur / LARGEUR_TRAIT,
      };
      dernierePosition = suivante;
      setPosition(suivante);
    };
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(nav);
    nav.querySelectorAll("a").forEach((lien) => observateur.observe(lien));
    return () => observateur.disconnect();
  }, [cle]);

  return { navRef, position, depart: dernierePosition };
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const cleActive = useCleActive();
  const { navRef, position, depart } = useTraitMenu(cleActive);
  const fermerMenu = () => setIsMenuOpen(false);
  // Position de départ figée au premier rendu de cet en-tête
  const [positionInitiale] = useState(depart);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Empêcher le défilement quand le menu mobile est ouvert
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMenuOpen]);

  return (
    // Hauteur fixe (96 px) : l'en-tête qui rétrécit au défilement ne fait plus
    // bouger le contenu, et les sections arrivent exactement sous lui.
    <div className="sticky top-0 z-50 h-24 pointer-events-none">
    <header
      className={`pointer-events-auto transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg py-2"
          : "bg-transparent py-4"
      }`}
    >
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Titre */}
          <LienSection
            section="accueil"
            className="flex items-center group"
            aria-label="Retour à l'accueil"
          >
            <div className="relative flex items-center space-x-3">
              <div className="relative">
                <img
                  src={Logo}
                  alt=""
                  className="w-10 h-10 md:w-12 md:h-12 object-contain transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute -inset-1 bg-gradient-to-r from-[#c76140] to-[#ff8c47] rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
              </div>

              <div className="hidden sm:block">
                <h3 className="text-black text-xl font-bold bg-gradient-to-r from-[#c76140] to-[#ff6c17] bg-clip-text text-transparent">
                  Meite Yasmine
                </h3>
                <p className="text-xs text-gray-600">Développeuse Fullstack</p>
              </div>
            </div>
          </LienSection>

          {/* Navigation Desktop */}
          <nav ref={navRef} className="relative hidden md:flex items-center space-x-1">
            {SECTIONS.map((section) => (
              <LienSection
                key={section.id}
                section={section.id}
                className={lienBureau(cleActive === section.id)}
                data-actif={cleActive === section.id}
                aria-current={cleActive === section.id ? "location" : undefined}
              >
                {section.label}
                <TraitSurvol />
              </LienSection>
            ))}
            <Link
              to="/contact"
              className={lienBureau(cleActive === "contact")}
              data-actif={cleActive === "contact"}
            >
              Contact
              <TraitSurvol />
            </Link>
            {position && (
              <m.span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-0.5 origin-left bg-[#c76140]"
                style={{ width: LARGEUR_TRAIT }}
                initial={positionInitiale ?? false}
                animate={position}
                transition={transitionMenu}
              />
            )}
          </nav>

          {/* Bouton Télécharger CV Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            <a
              href={SITE.cvUrl}
              download={SITE.cvFileName}
              type="application/pdf"
              className={`px-4 py-2 text-white bg-gradient-to-r from-[#c76141] to-[#e07b5c] 
                rounded-lg hover:from-[#b55637] hover:to-[#c76141] shadow-md hover:shadow-lg ${REACTION_BOUTON}`}
            >
              <span className="font-semibold">Télécharger CV</span>
            </a>
          </div>

          {/* Bouton Menu Mobile */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-gray-700" />
            ) : (
              <div className="space-y-1.5">
                <span className="block w-6 h-0.5 bg-gray-700"></span>
                <span className="block w-6 h-0.5 bg-gray-700"></span>
                <span className="block w-4 h-0.5 bg-gray-700 ml-auto"></span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile : rendu dans <body> (l'en-tête flouté piégerait un
          élément « fixed ») et rogné par son conteneur pour ne jamais créer
          de défilement horizontal quand il est fermé. */}
      {createPortal(
      <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none md:hidden">
      {isMenuOpen && (
        <div
          className="absolute inset-0 bg-black/50 pointer-events-auto transition-opacity duration-300"
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        className={`absolute top-0 right-0 h-full w-64 pointer-events-auto bg-gradient-to-b from-white to-gray-50 shadow-2xl 
          transform transition-transform duration-300 ease-in-out ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
        inert={!isMenuOpen}
      >
        {/* En-tête du menu mobile */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img src={Logo} alt="" className="w-10 h-10" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">Menu</h3>
              <p className="text-xs text-gray-500">Navigation</p>
            </div>
          </div>
          <button
            onClick={() => setIsMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Navigation Mobile */}
        <nav className="p-6">
          <ul className="space-y-4">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <LienSection
                  section={section.id}
                  onNavigate={fermerMenu}
                  className={lienMobile(cleActive === section.id)}
                  aria-current={cleActive === section.id ? "location" : undefined}
                >
                  <ContenuLienMobile cle={section.id} label={section.label} />
                </LienSection>
              </li>
            ))}
            <li>
              <Link to="/contact" onClick={fermerMenu} className={lienMobile(cleActive === "contact")}>
                <ContenuLienMobile cle="contact" label="Contact" />
              </Link>
            </li>
          </ul>

          {/* Bouton Télécharger CV Mobile */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <a
              href={SITE.cvUrl}
              download={SITE.cvFileName}
              type="application/pdf"
              className="w-full py-3 text-white bg-gradient-to-r from-[#c76141] to-[#e07b5c] 
                rounded-lg hover:from-[#b55637] hover:to-[#c76141] transition-all 
                duration-300 shadow-md active:scale-95 flex items-center justify-center space-x-2"
            >
              <svg
                className="w-5 h-5"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="font-semibold">Télécharger CV</span>
            </a>

            <p className="text-xs text-gray-500 text-center mt-2">
              PDF - 69 Ko
            </p>
          </div>
        </nav>

        {/* Footer du menu mobile */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-900">Meite Yasmine</p>
            <p className="text-xs text-gray-500 mt-1">Développeuse Fullstack</p>
            <p className="text-xs text-gray-400 mt-3">
              © {new Date().getFullYear()} Tous droits réservés
            </p>
          </div>
        </div>
      </div>
      </div>,
      document.body,
      )}
    </header>
    </div>
  );
}

const lienBureau = (actif: boolean) =>
  `relative px-3 py-2 text-sm transition-colors group ${
    actif ? "text-[#c76140] font-semibold" : "font-medium text-gray-700 hover:text-[#c76140]"
  }`;

/** Trait au survol des autres liens (le lien actif a déjà le trait qui glisse). */
function TraitSurvol() {
  return (
    <span
      className="absolute bottom-0 left-1/8 w-3/4 h-0.5 bg-[#c76140] scale-x-0 transition-transform duration-300 group-hover:scale-x-100 group-data-[actif=true]:hidden"
      aria-hidden="true"
    ></span>
  );
}

const lienMobile = (actif: boolean) =>
  `flex items-center space-x-4 p-3 rounded-lg hover:bg-gradient-to-r hover:from-[#c76140]/10 hover:to-[#ff8c47]/5 hover:text-[#c76140] transition-all group ${
    actif ? "bg-gradient-to-r from-[#c76140]/10 to-[#ff8c47]/5 text-[#c76140] font-semibold" : ""
  }`;

function ContenuLienMobile({ cle, label }: { cle: CleMenu; label: string }) {
  const Icon = ICONES[cle];
  return (
    <>
      <Icon className="w-5 h-5 text-[#c76140] group-hover:scale-110 transition-transform" aria-hidden="true" />
      <span className="font-medium text-gray-900 group-hover:text-[#c76140]">{label}</span>
    </>
  );
}
