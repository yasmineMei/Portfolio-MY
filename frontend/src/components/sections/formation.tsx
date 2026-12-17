/**
 * Colonne « Formation » de la section À propos (ancre #education).
 * Ligne du temps sobre, de la plus récente à la plus ancienne.
 */
import { FaGraduationCap, FaMapMarkerAlt } from "react-icons/fa";
import { Apparition } from "@/components/apparition";
import { EDUCATION } from "@/data/parcours";
import { CASCADE } from "@/lib/animations";

export function Formation({ className = "" }: { className?: string }) {
  return (
    <div
      id="education"
      tabIndex={-1}
      aria-labelledby="formation-titre"
      className={`scroll-mt-24 outline-none ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <FaGraduationCap className="h-6 w-6 shrink-0 text-[#c76140]" aria-hidden="true" />
        <h3 id="formation-titre" className="text-xl font-bold text-gray-900">
          Formation
        </h3>
        <p className="ml-auto text-sm text-gray-500">Côte d'Ivoire → Tunisie</p>
      </div>

      <ol className="relative mt-8 ml-1 border-l border-gray-200">
        {EDUCATION.map((etape, index) => {
          const recente = index === 0;
          return (
            <Apparition
              as="li"
              key={etape.id}
              delai={index * CASCADE * 1.5}
              className={`relative pl-7 ${index < EDUCATION.length - 1 ? "pb-10" : ""}`}
            >
              <span
                className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                  recente ? "bg-[#c76140]" : "bg-gray-700"
                }`}
                aria-hidden="true"
              ></span>
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  recente ? "text-[#c76140]" : "text-gray-700"
                }`}
              >
                {etape.period}
              </p>
              <h4 className="mt-1 text-lg font-bold text-gray-900">{etape.degree}</h4>
              <p className="text-gray-700">{etape.institution}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                <FaMapMarkerAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {etape.location}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-700">{etape.mention}</p>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{etape.description}</p>
            </Apparition>
          );
        })}
      </ol>
    </div>
  );
}
