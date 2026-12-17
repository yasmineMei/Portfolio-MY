import { useCallback, useEffect, useRef, useState } from "react";
import { projectService } from "@/services/projetService";
import { errorMessage } from "@/lib/http";
import type { Project } from "@/types";

type Status = "loading" | "success" | "error";

/** Délai après lequel on prévient que le serveur se réveille. */
const SLOW_AFTER_MS = 4000;

/**
 * Nombre de cartes de chargement : celui de la dernière visite (mémorisé),
 * sinon 3. La section garde ainsi à peu près sa hauteur finale.
 */
const PLACEHOLDER_KEY = "projets-nombre";
const DEFAULT_PLACEHOLDERS = 3;
const readPlaceholderCount = () => {
  try {
    const saved = Number(localStorage.getItem(PLACEHOLDER_KEY));
    return Number.isInteger(saved) && saved > 0 && saved <= 12 ? saved : DEFAULT_PLACEHOLDERS;
  } catch {
    return DEFAULT_PLACEHOLDERS;
  }
};

export type PublicProjects = ReturnType<typeof usePublicProjects>;

/**
 * Projets publics, avec chargement, erreur, « Réessayer » et un indicateur
 * « lent » : le serveur gratuit peut mettre une minute à se réveiller.
 */
export function usePublicProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const requestRef = useRef(0);
  const [placeholderCount] = useState(readPlaceholderCount);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setStatus("loading");
    setError(null);
    setSlow(false);
    const timer = window.setTimeout(() => {
      if (request === requestRef.current) setSlow(true);
    }, SLOW_AFTER_MS);
    try {
      const list = await projectService.getAll();
      if (request !== requestRef.current) return;
      setProjects(list);
      setStatus("success");
      try {
        localStorage.setItem(PLACEHOLDER_KEY, String(list.length));
      } catch {
        // stockage indisponible (navigation privée) : sans importance
      }
    } catch (err) {
      if (request !== requestRef.current) return;
      setError(errorMessage(err));
      setStatus("error");
    } finally {
      window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestRef.current += 1; // ignore la réponse si la page est quittée
    };
  }, [load]);

  return { projects, status, error, slow, retry: load, placeholderCount };
}
