/** Section 1 : photo, nom, métier et logos des technologies. */
import type { CSSProperties } from "react";
import { m, useReducedMotion, type Transition } from "motion/react";
import { APPARITION, ARRIVEE, COURBE, LOGOS, ZONE_VISIBLE } from "@/lib/animations";

import Profile from "@/images/profile.jpg";
import ReactLogo from "@/images/react.png";
import Mongo from "@/images/mongo.png";
import Prisma from "@/images/prisma.png";
import Figma from "@/images/figma.png";
import Nodejs from "@/images/node.png";
import Express from "@/images/express.png";

const TECHNOLOGIES = [
  { src: ReactLogo, alt: "React", className: "w-12 h-12 md:w-18 md:h-18" },
  { src: Mongo, alt: "MongoDB", className: "w-14 h-14 md:w-18 md:h-18" },
  { src: Prisma, alt: "Prisma", className: "w-12 h-12 md:w-19 md:h-19" },
  { src: Figma, alt: "Figma", className: "w-14 h-14 md:w-18 md:h-18" },
  { src: Nodejs, alt: "Node.js", className: "w-14 h-14 md:w-18 md:h-18" },
  { src: Express, alt: "Express", className: "w-14 h-14 md:w-18 md:h-18" },
];

/** Arrivée sur le site : chaque élément apparaît après le précédent. */
const arrivee = (etape: { delai: number; duree: number }): Transition => ({
  delay: etape.delai,
  duration: etape.duree,
  ease: COURBE,
});

export function SectionAccueil() {
  const reduit = useReducedMotion();

  return (
    <section id="accueil" tabIndex={-1} aria-label="Accueil" className="scroll-mt-24 outline-none">
      {/* Profil */}
      <div className="flex flex-col items-center justify-center w-full px-4 py-16 md:py-20">
        <div className="space-y-8 max-w-2xl">
          <m.div
            className="relative flex justify-center"
            initial={reduit ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={arrivee(ARRIVEE.photo)}
          >
            <div className="absolute -inset-6 bg-gradient-to-r rounded-full blur-2xl animate-pulse" />
            <img
              src={Profile}
              alt="Portrait de Meite Mariama Yasmine"
              fetchPriority="high"
              className="relative w-50 h-50 md:w-48 md:h-48 rounded-full object-cover shadow-2xl border-4 border-white"
            />
          </m.div>

          <div className="space-y-4 text-center">
            <m.h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900"
              initial={reduit ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={arrivee(ARRIVEE.nom)}
            >
              Meite <span className="text-[#c76140]">Mariama</span>
            </m.h1>

            <m.p
              className="hero-text text-sm md:text-base text-orange-100 font-bold tracking-wide"
              initial={reduit ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={arrivee(ARRIVEE.metier)}
            >
              Développeuse Full-Stack Web & Mobile
            </m.p>
          </div>
        </div>
      </div>

      {/* Logos des technologies */}
      <div className="py-2 mt-[-45px] mb-4" role="group" aria-label="Technologies">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-8 items-center justify-items-center">
            {TECHNOLOGIES.map((tech, index) => (
              <m.div
                key={tech.alt}
                initial={reduit ? false : "cache"}
                whileInView="visible"
                viewport={ZONE_VISIBLE}
                variants={APPARITION}
                transition={{ duration: 0.4, ease: COURBE, delay: 0.25 + index * LOGOS.cascade }}
              >
                {/* Flottement en CSS, décalé pour chaque logo */}
                <img
                  src={tech.src}
                  alt={tech.alt}
                  className={`${tech.className} object-contain flottement`}
                  style={
                    {
                      animationDelay: `${index * LOGOS.flottement.decalage}s`,
                      animationDuration: LOGOS.flottement.duree,
                      "--flottement": LOGOS.flottement.amplitude,
                    } as CSSProperties
                  }
                />
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
