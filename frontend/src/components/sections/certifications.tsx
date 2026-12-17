/**
 * Certifications obtenues, puis formations en cours (plus discrètes).
 * Données : src/data/certifications.ts.
 */
import { FaCertificate, FaExternalLinkAlt, FaHourglassHalf } from "react-icons/fa";
import { Apparition } from "@/components/apparition";
import { SousTitreSection } from "@/components/sections/titre-section";
import { CERTIFICATIONS_OBTENUES, FORMATIONS_EN_COURS } from "@/data/certifications";
import { REACTION_BOUTON, delaiCascade } from "@/lib/animations";
import { EXTERNAL_LINK } from "@/lib/site";

export function Certifications() {
  return (
    <div>
      <Apparition>
        <SousTitreSection>
          Certifications & <span className="text-[#c76140]">Formations</span>
        </SousTitreSection>
      </Apparition>

      {/* Obtenues */}
      <h4 className="mb-4 text-lg font-bold text-gray-900">Certifications obtenues</h4>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CERTIFICATIONS_OBTENUES.map((certification, index) => (
          <Apparition as="li" key={certification.titre} delai={delaiCascade(index)} className="flex">
            <article className="flex w-full flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c76140]/10">
                <FaCertificate className="h-6 w-6 text-[#c76140]" aria-hidden="true" />
              </div>
              <h5 className="mb-2 text-lg font-bold text-gray-900">{certification.titre}</h5>
              <p className="text-sm text-gray-600">{certification.organisme}</p>
              <p className="mt-1 text-xs text-gray-500">{certification.date}</p>
              {certification.lien.trim() !== "" && (
                <a
                  href={certification.lien}
                  {...EXTERNAL_LINK}
                  className={`mt-5 inline-flex items-center gap-2 self-start rounded-lg border-2 border-[#c76140] px-4 py-2 text-sm font-semibold text-[#c76140] hover:bg-[#c76140] hover:text-white ${REACTION_BOUTON}`}
                >
                  Voir le certificat
                  <FaExternalLinkAlt className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              )}
            </article>
          </Apparition>
        ))}
      </ul>

      {/* En cours : plus discret */}
      <h4 className="mt-12 mb-4 text-base font-semibold text-gray-700">Formations en cours</h4>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FORMATIONS_EN_COURS.map((formation, index) => (
          <Apparition as="li" key={formation.titre} delai={delaiCascade(index)} className="flex">
            <article className="flex w-full items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <FaHourglassHalf className="mt-1 h-4 w-4 shrink-0 text-[#c76140]" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <h5 className="font-semibold text-gray-800">{formation.titre}</h5>
                <p className="text-sm text-gray-600">{formation.organisme}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  {formation.date}
                  <span className="rounded-full bg-[#c76140]/10 px-2 py-0.5 font-semibold text-[#a14d31]">
                    En cours
                  </span>
                </p>
              </div>
            </article>
          </Apparition>
        ))}
      </ul>
    </div>
  );
}
