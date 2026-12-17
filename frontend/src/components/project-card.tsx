import { FaGithub, FaLock } from "react-icons/fa";
import { EXTERNAL_LINK } from "@/lib/site";
import { REACTION_BOUTON } from "@/lib/animations";
import { CATEGORY_LABELS, projectImageUrl, type Project } from "@/types";

/** Carte d'un projet (section Projets de l'accueil). */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex flex-col bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700 transition duration-300 ease-out hover:shadow-xl motion-safe:hover:-translate-y-1.5">
      <div className="h-52 relative overflow-hidden bg-gray-200">
        <img
          src={projectImageUrl(project)}
          alt={`Aperçu du projet ${project.title}`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
        />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 text-xs font-semibold text-white rounded-full bg-orange-600">
            {CATEGORY_LABELS[project.category] ?? project.category}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 space-y-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{project.title}</h3>
        {/* Description entière, sans coupure */}
        <p className="text-gray-600 dark:text-gray-400 text-sm whitespace-pre-line">
          {project.description}
        </p>

        {project.technologies?.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Technologies">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="px-2 py-1 bg-white dark:bg-gray-700 text-xs text-gray-700 dark:text-gray-200 rounded"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-4">
          {project.githubUrl && !project.privateCode ? (
            <a
              href={project.githubUrl}
              {...EXTERNAL_LINK}
              aria-label={`Voir le code de ${project.title} sur GitHub (nouvel onglet)`}
              className={`flex w-full items-center justify-center gap-2 py-2 border-2 border-[#c76140] text-[#c76140] rounded-lg font-bold hover:bg-[#c76140] hover:text-white ${REACTION_BOUTON} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c76140]`}
            >
              <FaGithub className="h-5 w-5" aria-hidden="true" />
              Code
            </a>
          ) : (
            <p className="flex w-full items-center justify-center gap-2 py-2 rounded-lg border-2 border-dashed border-gray-300 text-sm font-semibold text-gray-500">
              <FaLock className="h-4 w-4" aria-hidden="true" />
              Code privé
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

/** Carte grise affichée pendant le chargement. */
export function ProjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-gray-100 rounded-2xl shadow-lg overflow-hidden border border-gray-100 animate-pulse"
    >
      <div className="h-52 bg-gray-200" />
      <div className="p-6 space-y-4">
        <div className="h-5 w-2/3 rounded bg-gray-200" />
        <div className="space-y-2">
          <div className="h-3 rounded bg-gray-200" />
          <div className="h-3 rounded bg-gray-200" />
          <div className="h-3 w-4/5 rounded bg-gray-200" />
        </div>
        <div className="flex gap-2">
          <div className="h-5 w-14 rounded bg-gray-200" />
          <div className="h-5 w-16 rounded bg-gray-200" />
        </div>
        <div className="h-10 rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}

/** Message affiché pendant le chargement des projets publics. */
export function ProjectsLoadingNotice({ slow }: { slow: boolean }) {
  return (
    <p role="status" aria-live="polite" className="text-center text-sm text-gray-700 mb-8">
      {slow
        ? "Le serveur se réveille (hébergement gratuit) : cela peut prendre jusqu'à une minute. Merci de votre patience…"
        : "Chargement des projets…"}
    </p>
  );
}
