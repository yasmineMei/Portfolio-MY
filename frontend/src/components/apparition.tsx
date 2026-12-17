/**
 * Briques d'animation du site public.
 * - <AnimationsProvider> : charge le minimum de « motion » (LazyMotion).
 * - <Apparition> : l'élément monte de 24 px en apparaissant, une seule fois.
 *
 * Avec « réduire les animations », tout s'affiche directement, sans mouvement.
 */
import type { ReactNode } from "react";
import {
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react";
import {
  APPARITION,
  ZONE_VISIBLE,
  transitionApparition,
} from "@/lib/animations";

export function AnimationsProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

const BALISES = {
  div: m.div,
  section: m.section,
  header: m.header,
  article: m.article,
  li: m.li,
  p: m.p,
} as const;

interface ApparitionProps {
  as?: keyof typeof BALISES;
  /** Délai avant l'apparition (en s), pour une cascade. */
  delai?: number;
  className?: string;
  id?: string;
  role?: string;
  "aria-label"?: string;
  children?: ReactNode;
}

export function Apparition({ as = "div", delai = 0, children, ...rest }: ApparitionProps) {
  const reduit = useReducedMotion();
  const Balise = BALISES[as] as typeof m.div;

  return (
    <Balise
      // Sans animation : l'élément est rendu directement dans son état final.
      initial={reduit ? false : "cache"}
      whileInView="visible"
      viewport={ZONE_VISIBLE}
      variants={APPARITION}
      transition={transitionApparition(delai)}
      {...rest}
    >
      {children}
    </Balise>
  );
}
