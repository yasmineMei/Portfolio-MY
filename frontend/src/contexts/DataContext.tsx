/**
 * Données du dashboard (messages et projets), chargées uniquement quand
 * l'administratrice est connectée. Les visiteurs ne déclenchent aucun appel
 * à /api/messages.
 */
import type { Message, MessageStatus, Project } from "@/types";
import { apiRequest, errorMessage } from "@/lib/http";
import { projectService } from "@/services/projetService";
import { useAuth } from "@/contexts/AuthContext";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type LoadStatus = "idle" | "loading" | "success" | "error";

interface DataContextType {
  messages: Message[];
  messagesStatus: LoadStatus;
  messagesError: string | null;
  unreadCount: number;
  loadMessages: () => Promise<void>;
  setMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;

  projects: Project[];
  projectsStatus: LoadStatus;
  projectsError: string | null;
  loadProjects: () => Promise<void>;
  upsertProject: (project: Project) => void;
  removeProject: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesStatus, setMessagesStatus] = useState<LoadStatus>("idle");
  const [messagesError, setMessagesError] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsStatus, setProjectsStatus] = useState<LoadStatus>("idle");
  const [projectsError, setProjectsError] = useState<string | null>(null);

  // Ignore les réponses arrivées après une déconnexion / reconnexion.
  const sessionRef = useRef(0);

  const loadMessages = useCallback(async () => {
    const session = sessionRef.current;
    setMessagesStatus("loading");
    setMessagesError(null);
    try {
      const data = await apiRequest<{ messages: Message[] }>("/api/messages", { auth: true });
      if (session !== sessionRef.current) return;
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setMessagesStatus("success");
    } catch (error) {
      if (session !== sessionRef.current) return;
      setMessagesError(errorMessage(error));
      setMessagesStatus("error");
    }
  }, []);

  const loadProjects = useCallback(async () => {
    const session = sessionRef.current;
    setProjectsStatus("loading");
    setProjectsError(null);
    try {
      const list = await projectService.getAllAdmin();
      if (session !== sessionRef.current) return;
      setProjects(list);
      setProjectsStatus("success");
    } catch (error) {
      if (session !== sessionRef.current) return;
      setProjectsError(errorMessage(error));
      setProjectsStatus("error");
    }
  }, []);

  // Connexion : chargement immédiat, sans actualiser la page.
  // Déconnexion : les données en mémoire sont vidées.
  useEffect(() => {
    sessionRef.current += 1;
    if (token) {
      loadMessages();
      loadProjects();
    } else {
      setMessages([]);
      setMessagesStatus("idle");
      setMessagesError(null);
      setProjects([]);
      setProjectsStatus("idle");
      setProjectsError(null);
    }
  }, [token, loadMessages, loadProjects]);

  /** Mise à jour optimiste ; l'état précédent est remis en cas d'échec. */
  const setMessageStatus = useCallback(async (id: string, status: MessageStatus) => {
    let previous: MessageStatus | undefined;
    setMessages((list) =>
      list.map((m) => {
        if (m._id !== id) return m;
        previous = m.status;
        return { ...m, status };
      }),
    );
    try {
      await apiRequest(`/api/messages/${id}`, {
        method: "PATCH",
        body: { status },
        auth: true,
      });
    } catch (error) {
      if (previous) {
        const restored = previous;
        setMessages((list) => list.map((m) => (m._id === id ? { ...m, status: restored } : m)));
      }
      throw error;
    }
  }, []);

  /** Le message n'est retiré de la liste qu'après la confirmation du serveur. */
  const deleteMessage = useCallback(async (id: string) => {
    await apiRequest(`/api/messages/${id}`, { method: "DELETE", auth: true });
    setMessages((list) => list.filter((m) => m._id !== id));
  }, []);

  const upsertProject = useCallback((project: Project) => {
    setProjects((list) => {
      const exists = list.some((p) => p._id === project._id);
      const next = exists
        ? list.map((p) => (p._id === project._id ? project : p))
        : [...list, project];
      return [...next].sort(
        (a, b) =>
          (a.order ?? 0) - (b.order ?? 0) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    });
  }, []);

  const removeProject = useCallback((id: string) => {
    setProjects((list) => list.filter((p) => p._id !== id));
  }, []);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status !== "lu").length,
    [messages],
  );

  const value = useMemo(
    () => ({
      messages,
      messagesStatus,
      messagesError,
      unreadCount,
      loadMessages,
      setMessageStatus,
      deleteMessage,
      projects,
      projectsStatus,
      projectsError,
      loadProjects,
      upsertProject,
      removeProject,
    }),
    [
      messages,
      messagesStatus,
      messagesError,
      unreadCount,
      loadMessages,
      setMessageStatus,
      deleteMessage,
      projects,
      projectsStatus,
      projectsError,
      loadProjects,
      upsertProject,
      removeProject,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
