/** Titre commun aux sections de l'accueil : titre, sous-titre et trait orange. */
import type { ReactNode } from "react";
import { Apparition } from "@/components/apparition";

export function TitreSection({
  children,
  sousTitre,
  className = "mb-16",
}: {
  children: ReactNode;
  sousTitre?: string;
  className?: string;
}) {
  return (
    <Apparition className={`text-center ${className}`}>
      <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{children}</h2>
      {sousTitre && <p className="text-gray-600 max-w-2xl mx-auto">{sousTitre}</p>}
      <div className="w-20 h-1 bg-[#c76140] mx-auto mt-6 rounded-full"></div>
    </Apparition>
  );
}

/** Sous-titre à l'intérieur d'une section (ex. « Mes compétences »). */
export function SousTitreSection({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">{children}</h3>
  );
}
