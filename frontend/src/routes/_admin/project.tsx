import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Edit, Github, Lock, Plus, Search, Star, Trash2 } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProjectForm } from "@/components/project-form";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { projectService } from "@/services/projetService";
import { errorMessage } from "@/lib/http";
import { CATEGORY_LABELS, PROJECT_CATEGORIES, projectImageUrl, type Project } from "@/types";

interface ProjectSearch {
  nouveau?: boolean;
  modifier?: string;
  vedette?: boolean;
}

export const Route = createFileRoute("/_admin/project")({
  validateSearch: (search: Record<string, unknown>): ProjectSearch => ({
    nouveau: search.nouveau === true || search.nouveau === "true" ? true : undefined,
    modifier: typeof search.modifier === "string" ? search.modifier : undefined,
    vedette: search.vedette === true || search.vedette === "true" ? true : undefined,
  }),
  component: RouteComponent,
});

type CategoryFilter = "all" | (typeof PROJECT_CATEGORIES)[number];

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { projects, projectsStatus, projectsError, loadProjects, upsertProject, removeProject } =
    useData();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const featuredOnly = Boolean(search.vedette);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formBusy, setFormBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [featuredPending, setFeaturedPending] = useState<string | null>(null);

  const openCreate = useCallback(() => {
    setEditingProject(null);
    setIsFormOpen(true);
  }, []);

  const openEdit = useCallback((project: Project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  }, []);

  // Raccourcis depuis le tableau de bord : ?nouveau=true, ?modifier=<id>
  useEffect(() => {
    if (search.nouveau) {
      openCreate();
      navigate({ search: (prev) => ({ ...prev, nouveau: undefined }), replace: true });
    }
  }, [search.nouveau, openCreate, navigate]);

  useEffect(() => {
    if (!search.modifier || projectsStatus !== "success") return;
    const project = projects.find((p) => p._id === search.modifier);
    if (project) openEdit(project);
    else toast.error("Ce projet n'existe plus.");
    navigate({ search: (prev) => ({ ...prev, modifier: undefined }), replace: true });
  }, [search.modifier, projectsStatus, projects, openEdit, navigate]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (featuredOnly && !p.featured) return false;
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      return [p.title, p.description, ...(p.technologies ?? [])].some((field) =>
        field?.toLowerCase().includes(q),
      );
    });
  }, [projects, query, category, featuredOnly]);

  const handleSubmit = async (formData: FormData) => {
    try {
      const saved = editingProject
        ? await projectService.update(editingProject._id, formData)
        : await projectService.create(formData);
      upsertProject(saved);
      toast.success(editingProject ? "Projet mis à jour" : "Projet créé");
      setIsFormOpen(false);
    } catch (error) {
      toast.error(`Enregistrement impossible. ${errorMessage(error)}`);
      throw error; // le formulaire reste ouvert et rempli
    }
  };

  /** Bascule optimiste, annulée si le serveur refuse. */
  const toggleFeatured = async (project: Project) => {
    setFeaturedPending(project._id);
    upsertProject({ ...project, featured: !project.featured });
    try {
      const saved = await projectService.update(project._id, { featured: !project.featured });
      upsertProject(saved);
      toast.success(saved.featured ? "Projet mis en vedette" : "Projet retiré des vedettes");
    } catch (error) {
      upsertProject(project);
      toast.error(`Impossible de modifier la vedette. ${errorMessage(error)}`);
    } finally {
      setFeaturedPending(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await projectService.remove(toDelete._id);
      removeProject(toDelete._id);
      toast.success("Projet supprimé");
    } catch (error) {
      toast.error(`Suppression impossible. ${errorMessage(error)}`);
      throw error;
    }
  };

  const setFeaturedOnly = (value: boolean) =>
    navigate({ search: (prev) => ({ ...prev, vedette: value || undefined }), replace: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Projets</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">Gère ton portfolio</p>
        </div>
        <Button onClick={openCreate} className="bg-[#c76140] text-white hover:bg-[#a64f32]">
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> Nouveau projet
        </Button>
      </div>

      {/* Recherche et filtres */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un projet ou une technologie"
            aria-label="Rechercher un projet ou une technologie"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={category} onValueChange={(v) => setCategory(v as CategoryFilter)}>
            <SelectTrigger className="w-48" aria-label="Filtrer par catégorie">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les catégories</SelectItem>
              {PROJECT_CATEGORIES.map((value) => (
                <SelectItem key={value} value={value}>
                  {CATEGORY_LABELS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={featuredOnly ? "default" : "outline"}
            onClick={() => setFeaturedOnly(!featuredOnly)}
            aria-pressed={featuredOnly}
          >
            <Star className={`mr-2 h-4 w-4 ${featuredOnly ? "fill-current" : ""}`} aria-hidden="true" />
            En vedette
          </Button>
        </div>
      </div>

      {(projectsStatus === "loading" || projectsStatus === "idle") && (
        <LoadingState label="Chargement des projets…" />
      )}

      {projectsStatus === "error" && (
        <ErrorState message={projectsError ?? "Erreur de chargement"} onRetry={loadProjects} />
      )}

      {projectsStatus === "success" && projects.length === 0 && (
        <EmptyState
          title="Aucun projet pour le moment"
          description="Crée ton premier projet : il apparaîtra sur la page Projets du site."
          action={
            <Button onClick={openCreate} className="bg-[#c76140] text-white hover:bg-[#a64f32]">
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> Nouveau projet
            </Button>
          }
        />
      )}

      {projectsStatus === "success" && projects.length > 0 && filteredProjects.length === 0 && (
        <EmptyState
          title="Aucun projet ne correspond"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setFeaturedOnly(false);
              }}
            >
              Réinitialiser les filtres
            </Button>
          }
        />
      )}

      {projectsStatus === "success" && filteredProjects.length > 0 && (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <li key={project._id}>
              <Card className="flex h-full flex-col overflow-hidden shadow-md transition-shadow hover:shadow-lg">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={projectImageUrl(project)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-2 top-2">
                    <Badge variant="secondary">Ordre : {project.order ?? 0}</Badge>
                  </div>
                  {project.featured && (
                    <div className="absolute right-2 top-2">
                      <Badge className="border-none bg-yellow-500 text-white">
                        <Star className="mr-1 h-3 w-3 fill-current" aria-hidden="true" /> Vedette
                      </Badge>
                    </div>
                  )}
                </div>

                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-1 text-xl">{project.title}</CardTitle>
                    <Badge variant="secondary" className="text-[10px]">
                      {CATEGORY_LABELS[project.category] ?? project.category}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2 min-h-10">
                    {project.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-3 pb-4">
                  <div className="flex flex-wrap gap-1">
                    {project.technologies?.map((tech) => (
                      <Badge key={tech} variant="outline" className="text-[10px]">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">
                    {(project.screenshots ?? []).length} capture
                    {(project.screenshots ?? []).length > 1 ? "s" : ""} ·{" "}
                    {project.longDescription?.trim() ? "description complète" : "sans description complète"}
                  </p>
                  <div className="flex gap-4">
                    {project.privateCode ? (
                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Lock size={14} aria-hidden="true" /> Code privé
                      </span>
                    ) : project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-400"
                      >
                        <Github size={14} aria-hidden="true" /> Code
                      </a>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="flex gap-2 border-t bg-gray-50/50 p-3 dark:bg-gray-800/50">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={featuredPending === project._id}
                    onClick={() => toggleFeatured(project)}
                    className={project.featured ? "text-yellow-600" : "text-gray-400"}
                    aria-label={project.featured ? "Retirer des vedettes" : "Mettre en vedette"}
                    aria-pressed={project.featured}
                  >
                    <Star
                      className={`h-4 w-4 ${project.featured ? "fill-current" : ""}`}
                      aria-hidden="true"
                    />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(project)}
                    aria-label={`Modifier ${project.title}`}
                  >
                    <Edit className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setToDelete(project)}
                    aria-label={`Supprimer ${project.title}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={isFormOpen} onOpenChange={(open) => !formBusy && setIsFormOpen(open)}>
        <DialogContent
          className="sm:max-w-3xl"
          showCloseButton={!formBusy}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>{editingProject ? "Modifier le projet" : "Nouveau projet"}</DialogTitle>
            <DialogDescription>Les champs marqués d'une * sont obligatoires.</DialogDescription>
          </DialogHeader>
          {isFormOpen && (
            <ProjectForm
              key={editingProject?._id ?? "nouveau"}
              project={editingProject ?? undefined}
              onSubmit={handleSubmit}
              onCancel={() => setIsFormOpen(false)}
              onBusyChange={setFormBusy}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer ce projet ?"
        description={
          toDelete
            ? `« ${toDelete.title} » sera supprimé définitivement, avec son image et ses captures.`
            : ""
        }
        onConfirm={confirmDelete}
      />
    </div>
  );
}
