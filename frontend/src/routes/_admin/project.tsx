import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useData } from "../../contexts/DataContext";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Plus, Edit, Trash2, ExternalLink, Github, Star } from "lucide-react";
import { toast } from "sonner";
import { type Project } from "../types";
import { ProjectForm } from "../../components/project-form";
import { projectService } from "@/services/projetService";

export const Route = createFileRoute("/_admin/project")({
  component: RouteComponent,
});

function RouteComponent() {
  // Extraction des fonctions du contexte DataContext
  const { projects, setProjects, refreshData } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleCreate = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce projet ?")) {
      try {
        await projectService.delete(id);
        // Mise à jour locale pour supprimer le projet de l'affichage
        setProjects(projects.filter((p) => p._id !== id));
        toast.success("Projet supprimé avec succès");
      } catch (error) {
        toast.error("Erreur lors de la suppression");
      }
    }
  };

  const handleSubmit = async (data: any) => {
    const formData = new FormData();

    // On ajoute manuellement les champs pour être sûr du format
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("category", data.category);
    formData.append("technologies", JSON.stringify(data.technologies));
    formData.append("featured", String(data.featured));

    if (data.githubUrl) formData.append("githubUrl", data.githubUrl);
    if (data.liveUrl) formData.append("liveUrl", data.liveUrl);

    // GESTION IMAGE
    if (data.image && data.image[0] instanceof File) {
      formData.append("image", data.image[0]);
    } else if (editingProject) {
      // Si on ne change pas l'image, on renvoie l'objet actuel en string
      formData.append("image", JSON.stringify(editingProject.image));
    }

    try {
      if (editingProject) {
        const response = await projectService.update(
          editingProject._id,
          formData,
        );
        if (response.success) {
          // Met à jour le projet spécifique dans la liste locale
          setProjects(
            projects.map((p) =>
              p._id === editingProject._id ? response.data : p,
            ),
          );
          toast.success("Projet mis à jour !");
        }
      } else {
        const response = await projectService.create(formData);
        if (response.success) {
          // Ajoute le nouveau projet à la liste locale
          setProjects([...projects, response.data]);
          toast.success("Projet créé avec succès !");
        }
      }
      setIsFormOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la sauvegarde du projet");
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    try {
      const formData = new FormData();
      formData.append("featured", String(!project.featured));

      const response = await projectService.update(project._id, formData);
      if (response.success) {
        setProjects(
          projects.map((p) => (p._id === project._id ? response.data : p)),
        );
        toast.success(
          project.featured ? "Retiré des vedettes" : "Mis en vedette",
        );
      }
    } catch (error) {
      toast.error("Impossible de modifier le statut vedette");
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Projets
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gérez votre portfolio
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-[#c76140] hover:bg-[#a64f32]"
        >
          <Plus className="h-4 w-4 mr-2" /> Nouveau projet
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full text-center py-20 border-2 border-dashed rounded-xl">
            <p className="text-gray-500">
              Aucun projet trouvé en base de données.
            </p>
          </div>
        ) : (
          projects.map((project) => (
            <Card
              key={project._id}
              className="overflow-hidden flex flex-col shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={
                    typeof project.image === "string"
                      ? project.image
                      : project.image.url
                  }
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                {project.featured && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-yellow-500 text-white border-none">
                      <Star className="h-3 w-3 mr-1 fill-current" /> Vedette
                    </Badge>
                  </div>
                )}
              </div>

              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl line-clamp-1">
                    {project.title}
                  </CardTitle>
                  <Badge variant="secondary" className="text-[10px]">
                    {project.category}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2 min-h-10">
                  {project.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 pb-4">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                      Technologies
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {project.technologies?.map((tech, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="text-[10px]"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        className="text-xs flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        <Github size={14} /> Code
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        className="text-xs flex items-center gap-1 text-green-600 hover:underline"
                      >
                        <ExternalLink size={14} /> Demo
                      </a>
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2 border-t bg-gray-50/50 dark:bg-gray-800/50 p-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggleFeatured(project)}
                  className={`flex-1 ${project.featured ? "text-yellow-600" : "text-gray-400"}`}
                >
                  <Star
                    className={`h-4 w-4 ${project.featured ? "fill-current" : ""}`}
                  />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(project)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(project._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProject ? "Modifier le projet" : "Nouveau projet"}
            </DialogTitle>
          </DialogHeader>
          <ProjectForm
            project={editingProject || undefined}
            onSubmit={handleSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
