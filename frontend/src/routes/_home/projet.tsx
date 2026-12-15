import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { projectService } from "@/services/projetService";
import {
  FaGithub,
  FaCode,
  FaReact,
  FaNodeJs,
  FaDatabase,
  FaMobileAlt,
  FaPython,
  FaHospital,
  FaSign,
  FaCalendarCheck,
} from "react-icons/fa";

// Map des icônes pour faire le lien avec le backend
const IconMap: Record<string, any> = {
  FaHospital,
  FaSign,
  FaCalendarCheck,
  FaReact,
  FaNodeJs,
  FaDatabase,
  FaPython,
  FaCode,
  FaMobileAlt,
};

export const Route = createFileRoute("/_home/projet")({
  component: RouteComponent,
});

function RouteComponent() {
  const [realProjects, setRealProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await projectService.getAll();
        if (res.success) setRealProjects(res.projects || res.data);
      } catch (err) {
        console.error("Erreur chargement projets", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return <div className="p-20 text-center">Chargement...</div>;

  return (
    <main className="flex-1 dark:bg-gray-900">
      {/* Section Hero */}

      <section className="w-full px-4 py-16 md:py-20 lg:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 md:mb-6">
            Mes <span className="text-[#c76140]">Projets</span>
          </h1>

          <div className="w-16 h-1 bg-linear-to-r from-[#c76140] to-orange-500 mx-auto rounded-full mb-6 md:mb-8"></div>

          <p className="text-white dark:text-gray-300 font-medium max-w-3xl mx-auto text-base md:text-lg leading-relaxed px-4">
            Découvrez mes réalisations les plus significatives qui démontrent
            mon expertise en développement Full-Stack et mes capacités à créer
            des solutions innovantes.
          </p>
        </div>
      </section>

      <section className="bg-white max-w-7xl px-4 pb-20 ">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 ">
          {realProjects.map((project) => {
            const IconComponent = IconMap[project.icon] || FaCode;
            return (
              <div
                key={project._id}
                className="group mx-5 bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700 hover:-translate-y-2 transition-all mt-5"
              >
                <div className="h-52 relative overflow-hidden">
                  <img
                    src={
                      typeof project.image === "object"
                        ? project.image.url
                        : project.image
                    }
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 text-xs font-semibold text-white rounded-full bg-orange-600">
                      {project.category}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold dark:text-white">
                      {project.title}
                    </h3>
                    <IconComponent className="text-orange-500 text-xl" />
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {project.technologies?.map((tech: any, i: number) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-[10px] rounded"
                      >
                        {typeof tech === "string" ? tech : tech.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <a
                      href={project.liveUrl || "#"}
                      className="flex-1 py-2 text-center border-2 border-[#c76140] text-[#c76140] rounded-lg font-bold hover:bg-[#c76140] hover:text-white transition-all"
                    >
                      Demo
                    </a>
                    <a
                      href={project.githubUrl || "#"}
                      className="p-2 border border-gray-300 rounded-lg dark:text-white"
                    >
                      <FaGithub size={20} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
