export type MessageStatus = "lu" | "non-lu";

export interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export const PROJECT_CATEGORIES = ["Web", "Mobile", "Data Science", "Other"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  Web: "Web",
  Mobile: "Mobile",
  "Data Science": "Data Science",
  Other: "Autre",
};

export const MAX_SCREENSHOTS = 8;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 Mo

export interface Screenshot {
  publicId: string;
  url: string;
  caption?: string;
}

export interface Project {
  _id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  longDescription?: string;
  role?: string;
  features?: string[];
  screenshots?: Screenshot[];
  image: { url: string; publicId: string } | string;
  technologies: string[];
  githubUrl?: string;
  /** Code privé : le site public affiche « Code privé » au lieu du bouton GitHub. */
  privateCode?: boolean;
  liveUrl?: string;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin";
  createdAt?: string;
}

/** URL de l'image principale, quel que soit le format enregistré. */
export const projectImageUrl = (project: Pick<Project, "image">) =>
  typeof project.image === "string" ? project.image : project.image?.url;
