export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  content: string;
  status: "lu" | "non-lu";
  createdAt: Date;
}

export interface Project {
  _id: string; // Utilise _id par cohérence avec MongoDB
  title: string;
  category: "Web" | "Mobile" | "Data Science" | "Other";
  description: string;
  image: {
    // CORRECTION ICI
    url: string;
    publicId: string;
  };
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  current: boolean;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  current: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin";
  createdAt: Date;
}
