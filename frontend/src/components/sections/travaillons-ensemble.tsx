/** Section 6 : « Travaillons ensemble », avec le bouton vers /contact. */
import { Link } from "@tanstack/react-router";
import { Apparition } from "@/components/apparition";
import { REACTION_BOUTON } from "@/lib/animations";

export function SectionTravaillonsEnsemble() {
  return (
    <section aria-labelledby="ensemble-titre" className="py-10 px-4 bg-white">
      <Apparition className="max-w-4xl mx-auto text-center">
        <h2 id="ensemble-titre" className="text-4xl md:text-5xl font-bold text-blue-950 mb-6">
          Travaillons Ensemble
        </h2>

        <p className="text-black/90 text-lg md:text-xl leading-relaxed mb-8 max-w-2xl mx-auto">
          Vous avez un projet en tête ? Je serais ravie de discuter avec vous et de transformer vos
          idées en solutions digitales innovantes et performantes.
        </p>

        <Link
          to="/contact"
          className={`inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#c76140] text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl group ${REACTION_BOUTON}`}
        >
          <span>Me Contacter</span>
          <svg
            className="w-6 h-6 group-hover:translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </Apparition>
    </section>
  );
}
