import { apiRequest } from "@/lib/http";
import type { Project } from "@/types";

interface ProjectResponse {
  success: boolean;
  data: Project;
}
interface ProjectsResponse {
  success: boolean;
  count: number;
  data: Project[];
}

export const projectService = {
  async getAll(): Promise<Project[]> {
    const res = await apiRequest<ProjectsResponse>("/api/projects");
    return Array.isArray(res.data) ? res.data : [];
  },

  /** Dashboard : liste complète, avec les liens GitHub des codes privés. */
  async getAllAdmin(): Promise<Project[]> {
    const res = await apiRequest<ProjectsResponse>("/api/projects/admin/all", { auth: true });
    return Array.isArray(res.data) ? res.data : [];
  },

  async create(formData: FormData): Promise<Project> {
    const res = await apiRequest<ProjectResponse>("/api/projects", {
      method: "POST",
      body: formData,
      auth: true,
    });
    return res.data;
  },

  /** Accepte un FormData (formulaire complet) ou un objet JSON (ex. { featured }). */
  async update(id: string, body: FormData | Record<string, unknown>): Promise<Project> {
    const res = await apiRequest<ProjectResponse>(`/api/projects/${id}`, {
      method: "PATCH",
      body,
      auth: true,
    });
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await apiRequest(`/api/projects/${id}`, { method: "DELETE", auth: true });
  },
};
