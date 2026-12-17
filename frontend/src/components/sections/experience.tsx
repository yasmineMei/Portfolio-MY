/**
 * Section 5 : Expérience (frise de l'accueil + détails de l'ancienne page
 * /experience). Données : src/data/parcours.ts. Les recommandations ne
 * s'affichent que si SHOW_RECOMMENDATIONS vaut true.
 */
import { useRef } from "react";
import { m, useReducedMotion, useScroll } from "motion/react";
import { FaMapMarkerAlt, FaQuoteLeft, FaStar } from "react-icons/fa";
import { Apparition } from "@/components/apparition";
import { SousTitreSection, TitreSection } from "@/components/sections/titre-section";
import { EXPERIENCES, SHOW_RECOMMENDATIONS } from "@/data/parcours";
import JeanMarc from "@/images/jean_marc.jpg";
import Belaid from "@/images/belaid.jfif";

// Recommandations (affichées seulement si SHOW_RECOMMENDATIONS = true)
const RECOMMANDATIONS = [
  {
    nom: "Jean Marc Bonny",
    poste: "Fondateur de TOPECI",
    entreprise: "TOPECI",
    photo: JeanMarc,
    texte:
      "Yasmine est une développeuse talentueuse et passionnée. Son travail sur notre plateforme e-commerce a été exceptionnel. Elle a su comprendre nos besoins et transformer notre vision en une solution technique performante et élégante.",
    note: 5,
  },
  {
    nom: "Samir Belaid",
    poste: "Enseignant Universitaire",
    entreprise: "Faculté des Sciences de Monastir",
    photo: Belaid,
    texte:
      "Étudiante brillante et rigoureuse, Yasmine a toujours démontré une grande capacité d'apprentissage et d'adaptation. Son expertise technique et sa créativité en font une développeuse Full-Stack de grande qualité.",
    note: 5,
  },
];

export function SectionExperience() {
  const reduit = useReducedMotion();
  // La ligne verticale se dessine au fil du défilement
  const frise = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: frise, offset: ["start 80%", "end 60%"] });

  return (
    <section
      id="experience"
      tabIndex={-1}
      aria-labelledby="experience-titre"
      className="scroll-mt-24 outline-none py-20 px-4 bg-gradient-to-br from-white to-gray-50"
    >
      <div className="max-w-5xl mx-auto">
        <TitreSection sousTitre="Mon parcours professionnel m'a permis de développer des compétences solides en développement Full-Stack">
          <span id="experience-titre">
            Mon <span className="text-[#c76140]">Expérience</span>
          </span>
        </TitreSection>

        {/* Frise : de la plus récente à la plus ancienne */}
        <ol ref={frise} className="relative">
          <m.div
            className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 origin-top bg-gradient-to-b from-[#c76140] to-orange-300"
            style={{ scaleY: reduit ? 1 : scrollYProgress }}
            aria-hidden="true"
          ></m.div>

          {EXPERIENCES.map((exp, index) => {
            const gauche = index % 2 === 0;
            return (
              <Apparition
                as="li"
                key={exp.id}
                className={`relative ${index < EXPERIENCES.length - 1 ? "mb-10 md:mb-8" : ""}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-8">
                  <div
                    className="absolute left-8 md:left-1/2 w-4 h-4 bg-[#c76140] rounded-full -translate-x-1/2 border-4 border-white shadow-lg"
                    aria-hidden="true"
                  ></div>

                  {!gauche && <div className="hidden md:block md:w-1/2"></div>}

                  <article
                    className={`md:w-1/2 ml-20 md:ml-0 ${gauche ? "md:pr-12 md:text-right" : "md:pl-12"}`}
                  >
                    <div
                      className={`inline-block px-4 py-1 ${index === 0 ? "bg-[#c76140]" : "bg-orange-500"} text-white rounded-full text-sm font-semibold mb-3`}
                    >
                      {exp.period}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{exp.position}</h3>
                    <p className="text-[#c76140] font-semibold mb-1">{exp.company}</p>
                    <p
                      className={`flex items-center gap-2 text-sm text-gray-500 mb-4 ${gauche ? "md:justify-end" : ""}`}
                    >
                      <FaMapMarkerAlt className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {exp.location} · {exp.type}
                      </span>
                    </p>
                    <p className="text-gray-600 leading-relaxed mb-4">{exp.description}</p>

                    <h4 className="sr-only">Technologies utilisées</h4>
                    <ul className={`flex flex-wrap gap-2 ${gauche ? "md:justify-end" : ""}`}>
                      {exp.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="px-3 py-1 bg-[#c76140]/10 text-[#c76140] rounded-full text-xs font-medium"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </article>

                  {gauche && <div className="hidden md:block md:w-1/2"></div>}
                </div>
              </Apparition>
            );
          })}
        </ol>

        {/* Recommandations (masquées tant que non confirmées) */}
        {SHOW_RECOMMENDATIONS && (
          <div className="mt-20">
            <Apparition>
              <SousTitreSection>
                Recommandations <span className="text-[#c76140]">Professionnelles</span>
              </SousTitreSection>
            </Apparition>
            <ul className="grid md:grid-cols-2 gap-8">
              {RECOMMANDATIONS.map((reco) => (
                <Apparition
                  as="li"
                  key={reco.nom}
                  className="relative bg-linear-to-br from-gray-50 to-white rounded-2xl p-8 shadow-xl border border-gray-100"
                >
                  <FaQuoteLeft className="absolute top-6 right-6 text-[#c76140]/20 w-12 h-12" aria-hidden="true" />
                  <div className="flex items-start gap-4 mb-6">
                    <img
                      src={reco.photo}
                      alt={reco.nom}
                      loading="lazy"
                      className="w-20 h-20 rounded-full object-cover border-4 border-[#c76140] shadow-lg"
                    />
                    <div className="flex-1">
                      <h4 className="text-xl font-bold text-gray-900 mb-1">{reco.nom}</h4>
                      <p className="text-sm font-semibold text-[#c76140] mb-1">{reco.poste}</p>
                      <p className="text-sm text-gray-600">{reco.entreprise}</p>
                    </div>
                  </div>
                  <p className="flex gap-1 mb-4" aria-label={`${reco.note} étoiles sur 5`}>
                    {Array.from({ length: reco.note }).map((_, i) => (
                      <FaStar key={i} className="text-yellow-400 w-5 h-5" aria-hidden="true" />
                    ))}
                  </p>
                  <blockquote className="text-gray-600 leading-relaxed italic">« {reco.texte} »</blockquote>
                </Apparition>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
