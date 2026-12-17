/**
 * Parcours (expériences et formations) : source unique utilisée par
 * l'accueil (routes/index.tsx), routes/_home/experience.tsx et
 * routes/_home/education.tsx.
 *
 * ⚠️ À CONFIRMER avant l'envoi au recruteur (valeurs proposées, non validées) :
 *   - dates du stage à la Clinique Médicale Eniazou (janvier 2025 - mai 2025)
 *   - dates de la Licence (2022 - 2025)
 *   - dates du Baccalauréat (2021 - 2022)
 */

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  /** Affichage, de la plus récente à la plus ancienne. */
  period: string;
  type: "Stage";
  /** Une seule phrase courte. */
  description: string;
  technologies: string[];
}

// Ordre : de la plus récente à la plus ancienne.
export const EXPERIENCES: Experience[] = [
  {
    id: "3springs",
    company: "3Springs",
    position: "Stagiaire développeuse frontend & UI/UX",
    location: "Bizerte, Tunisie",
    period: "Avril 2026 - Août 2026",
    type: "Stage",
    description:
      "Conception des maquettes sur Figma et développement de l'interface d'une application de gestion des ressources humaines avec Next.js.",
    technologies: ["Next.js", "Tailwind CSS", "Figma"],
  },
  {
    id: "topeci",
    company: "TOPECI",
    position: "Stagiaire développeuse web et mobile",
    location: "Abidjan, Côte d'Ivoire",
    period: "Septembre 2025 - Décembre 2025",
    type: "Stage",
    description:
      "Développement d'une plateforme e-commerce dédiée au patrimoine culturel africain, avec paiement en FCFA et en euros.",
    technologies: ["React", "Node.js", "MongoDB", "Prisma"],
  },
  {
    id: "eniazou",
    company: "Clinique Médicale Eniazou",
    position: "Stagiaire développeuse",
    location: "Abidjan, Côte d'Ivoire",
    period: "Janvier 2025 - Mai 2025", // À CONFIRMER
    type: "Stage",
    description:
      "Développement d'une application de gestion des rendez-vous et des dossiers médicaux, et formation du personnel à son utilisation.",
    technologies: ["React", "Express", "PostgreSQL"],
  },
];

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  mention: string;
  description: string;
  highlights: string[];
  kind: "university" | "school";
}

// Ordre : de la plus récente à la plus ancienne.
export const EDUCATION: Education[] = [
  {
    id: "licence",
    degree: "Licence en Génie Logiciel et Système d'Information",
    institution: "Faculté des Sciences de Monastir",
    location: "Monastir, Tunisie",
    period: "2022 - 2025", // À CONFIRMER
    mention: "Mention Assez Bien",
    description:
      "Formation approfondie en développement logiciel, bases de données, génie logiciel et systèmes d'information.",
    highlights: [
      "Développement d'applications web et mobile",
      "Conception et gestion de bases de données",
      "Architecture logicielle et design patterns",
      "Gestion de projets informatiques",
    ],
    kind: "university",
  },
  {
    id: "bac",
    degree: "Baccalauréat Scientifique",
    institution: "Groupe Sainte Foi",
    location: "Abidjan, Côte d'Ivoire",
    period: "2021 - 2022", // À CONFIRMER
    mention: "Mention Bien",
    description:
      "Diplôme d'études secondaires scientifiques avec une solide base en mathématiques et sciences.",
    highlights: ["Mathématiques appliquées", "Sciences physiques", "Algorithmique de base"],
    kind: "school",
  },
];

/**
 * Recommandations : masquées tant que leur publication n'est pas confirmée
 * (réelles et autorisées par J. M. Bonny et S. Belaid). Passer à true pour
 * les afficher sur la page Expérience.
 */
export const SHOW_RECOMMENDATIONS = false;
