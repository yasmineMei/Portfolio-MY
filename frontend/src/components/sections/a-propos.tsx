/**
 * Section 2 : À propos, fusionnée avec le parcours académique.
 * - Ordinateur : présentation (photo, titre, compétences clés, boutons) à
 *   gauche, formation à droite (ancre #education), séparées par une ligne
 *   fine. Mobile : une colonne, dans cet ordre.
 * - Puis certifications et « Mon approche » (version courte).
 */
import { FaMobileAlt, FaNodeJs, FaReact } from "react-icons/fa";
import { Apparition } from "@/components/apparition";
import { LienSection } from "@/components/lien-section";
import { Certifications } from "@/components/sections/certifications";
import { Formation } from "@/components/sections/formation";
import { SousTitreSection, TitreSection } from "@/components/sections/titre-section";
import { REACTION_BOUTON, delaiCascade } from "@/lib/animations";
import { SITE } from "@/lib/site";
import Photo from "@/images/profile2.jpeg";

/** Compétences clés de la présentation. */
const COMPETENCES = [
  { nom: "React & TypeScript", Icone: FaReact },
  { nom: "Node.js & Express", Icone: FaNodeJs },
  { nom: "React Native", Icone: FaMobileAlt },
];

const APPROCHE = [
  {
    titre: "Écoute & Analyse",
    texte: "Comprendre vos besoins, vos objectifs et les défis à relever pour définir une solution adaptée.",
    badge: "from-blue-500 to-blue-600",
  },
  {
    titre: "Conception & Design",
    texte: "Création de maquettes et prototypes pour visualiser la solution avant le développement.",
    badge: "from-purple-500 to-purple-600",
  },
  {
    titre: "Développement",
    texte: "Code propre, performant et maintenable avec les meilleures pratiques du secteur.",
    badge: "from-[#c76140] to-orange-500",
  },
  {
    titre: "Test & Livraison",
    texte: "Tests rigoureux, déploiement sécurisé et accompagnement post-livraison.",
    badge: "from-green-500 to-green-600",
  },
];

export function SectionAPropos() {
  return (
    <section className="py-10 px-4 bg-white" aria-labelledby="a-propos-titre">
      <div className="max-w-6xl mx-auto">
        <TitreSection className="mb-14">
          <span id="a-propos-titre">
            À Propos de <span className="text-[#c76140]">Moi</span>
          </span>
        </TitreSection>

        {/* Présentation | Formation. L'ancre #a-propos est ici (et non sur le
            titre) : le lien « À propos » du menu arrive sur la photo. */}
        <div
          id="a-propos"
          tabIndex={-1}
          className="scroll-mt-24 outline-none grid gap-12 lg:grid-cols-2 lg:gap-0 lg:items-start"
        >
          <Apparition className="flex flex-col items-center text-center lg:items-start lg:text-left lg:pr-12">
            <div className="relative">
              <div
                className="absolute -inset-3 rounded-full bg-[#c76140]/20 blur-xl"
                aria-hidden="true"
              />
              <img
                src={Photo}
                alt="Meite Mariama Yasmine"
                width={224}
                height={224}
                loading="lazy"
                decoding="async"
                className="relative size-[224px] rounded-full object-cover border-4 border-white shadow-xl"
              />
            </div>

            <h3 className="mt-8 text-2xl md:text-3xl font-bold text-gray-900">
              Développeuse web &amp; mobile
            </h3>
            <p className="mt-4 max-w-md text-gray-600 leading-relaxed">
              Je conçois des applications web et mobiles, de la maquette à la mise en ligne.
              J'aime les interfaces claires, rapides et agréables à utiliser.
            </p>

            <ul className="mt-6 space-y-3" aria-label="Compétences clés">
              {COMPETENCES.map(({ nom, Icone }) => (
                <li key={nom} className="flex items-center gap-3 text-gray-800 font-medium">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-[#c76140]/10 text-[#c76140]">
                    <Icone aria-hidden="true" />
                  </span>
                  {nom}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
              <a
                href={SITE.cvUrl}
                download={SITE.cvFileName}
                type="application/pdf"
                className={`inline-flex items-center justify-center px-8 py-4 rounded-xl bg-[#c76140] text-white font-semibold hover:bg-[#b15438] shadow-lg hover:shadow-xl ${REACTION_BOUTON}`}
              >
                Télécharger CV
              </a>
              <LienSection
                section="projets"
                className={`inline-flex items-center justify-center px-8 py-4 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold hover:border-[#c76140] hover:text-[#c76140] ${REACTION_BOUTON}`}
              >
                Voir mes projets
              </LienSection>
            </div>
          </Apparition>
          <Formation className="lg:border-l lg:border-gray-200 lg:pl-12" />
        </div>

        <div className="mt-20">
          <Certifications />
        </div>

        {/* Mon approche (version courte) */}
        <div className="mt-20">
          <Apparition>
            <SousTitreSection>
              Mon <span className="text-[#c76140]">Approche</span>
            </SousTitreSection>
          </Apparition>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {APPROCHE.map((etape, index) => (
              <Apparition as="li" key={etape.titre} delai={delaiCascade(index, 4)} className="flex">
                <div className="w-full rounded-2xl bg-gray-50 p-5">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`w-8 h-8 shrink-0 bg-gradient-to-br ${etape.badge} rounded-lg flex items-center justify-center text-white font-bold`}
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <h4 className="font-bold text-gray-900">{etape.titre}</h4>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{etape.texte}</p>
                </div>
              </Apparition>
            ))}
          </ol>
        </div>

        
      </div>
    </section>
  );
}
