import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

// 1. Interface unique et cohérente
export interface Message {
  _id: string; // MongoDB utilise _id par défaut
  id?: string; // Optionnel au cas où ton backend transforme l'id
  name: string;
  email: string;
  subject: string;
  message: string; // On utilise "message" (pas content) pour correspondre au formulaire
  status: "lu" | "non-lu";
  createdAt: string;
}

interface Project {
  _id: string;
  id?: string;
  title: string;
  category: "Web" | "Mobile" | "IA" | "Other";
  description: string;
  image: {
    url: string;
    publicId: string;
  } | string;
  technologies: string[];
  githubUrl?: string;
  liveUrl: string | undefined;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface DataContextType {
  messages: Message[];
  projects: Project[];
  loading: boolean;
  refreshData: () => void;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  updateMessage: (id: string, data: Partial<Message>) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. Fonction de récupération des données
  const fetchData = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);

    try {
      // On lance les deux requêtes en parallèle
      const [resMsg, resProj] = await Promise.all([
        fetch("http://localhost:5000/api/messages", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/projects"), // Souvent public // Exemple pour une troisième API
      ]);

      if (resMsg.ok) {
        const data = await resMsg.json();
        setMessages(data.messages || data.data || data);
      }

      if (resProj.ok) {
        const result = await resProj.json();
        // On s'adapte à la structure { success: true, data: [...] }
        const projectsData = result.data || result.projects || result;
        setProjects(Array.isArray(projectsData) ? projectsData : []);
      }
    } catch (error) {
      console.error("Erreur FetchData:", error);
    } finally {
      setLoading(false);
    }
  };

  // 3. Mise à jour d'un message (ex: marquer comme lu)
  const updateMessage = async (id: string, updates: Partial<Message>) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/messages/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchData(); // On rafraîchit la liste locale
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error);
    }
  };

  // 4. Suppression d'un message
  const deleteMessage = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/messages/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <DataContext.Provider
      value={{
        messages,
        projects,
        setProjects, 
        loading,
        refreshData: fetchData,
        updateMessage,
        deleteMessage,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
