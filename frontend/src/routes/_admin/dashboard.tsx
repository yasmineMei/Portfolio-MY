import { createFileRoute, Link } from "@tanstack/react-router";
import { FolderKanban, Mail, MailOpen, MailWarning, Plus, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useData } from "@/contexts/DataContext";
import { projectImageUrl } from "@/types";

export const Route = createFileRoute("/_admin/dashboard")({
  component: RouteComponent,
});

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function RouteComponent() {
  const {
    messages,
    messagesStatus,
    messagesError,
    loadMessages,
    unreadCount,
    projects,
    projectsStatus,
    projectsError,
    loadProjects,
  } = useData();

  const messagesReady = messagesStatus === "success";
  const projectsReady = projectsStatus === "success";
  const featuredCount = projects.filter((p) => p.featured).length;

  // Uniquement des données réelles issues de l'API
  const stats = [
    {
      title: "Messages reçus",
      value: messagesReady ? messages.length : "…",
      icon: Mail,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-950",
      to: "/messages" as const,
      search: {},
    },
    {
      title: "Messages non lus",
      value: messagesReady ? unreadCount : "…",
      icon: MailWarning,
      color: "text-[#c76140]",
      bgColor: "bg-orange-100 dark:bg-orange-950",
      to: "/messages" as const,
      search: { filtre: "non-lus" as const },
    },
    {
      title: "Projets",
      value: projectsReady ? projects.length : "…",
      icon: FolderKanban,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-950",
      to: "/project" as const,
      search: {},
    },
    {
      title: "Projets en vedette",
      value: projectsReady ? featuredCount : "…",
      icon: Star,
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-950",
      to: "/project" as const,
      search: { vedette: true },
    },
  ];

  const recentMessages = messages.slice(0, 5);
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Tableau de bord</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">Vue d'ensemble de ton portfolio</p>
        </div>
        {/* Raccourcis */}
        <div className="flex flex-wrap gap-2">
          <Button asChild className="bg-[#c76140] text-white hover:bg-[#b15438]">
            <Link to="/project" search={{ nouveau: true }}>
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> Nouveau projet
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/messages">
              <Mail className="mr-2 h-4 w-4" aria-hidden="true" /> Voir les messages
            </Link>
          </Button>
        </div>
      </div>

      {/* Cartes cliquables */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              to={stat.to}
              search={stat.search}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c76140]"
            >
              <Card className="h-full transition-shadow hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} aria-hidden="true" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Messages récents */}
      <Card>
        <CardHeader>
          <CardTitle>Messages récents</CardTitle>
          <CardDescription>Les derniers messages reçus via ton portfolio</CardDescription>
        </CardHeader>
        <CardContent>
          {(messagesStatus === "loading" || messagesStatus === "idle") && (
            <LoadingState label="Chargement des messages…" className="py-8" />
          )}
          {messagesStatus === "error" && (
            <ErrorState message={messagesError ?? "Erreur de chargement"} onRetry={loadMessages} />
          )}
          {messagesReady && recentMessages.length === 0 && (
            <EmptyState title="Aucun message pour le moment" />
          )}
          {messagesReady && recentMessages.length > 0 && (
            <ul className="space-y-3">
              {recentMessages.map((message) => {
                const unread = message.status !== "lu";
                return (
                  <li key={message._id}>
                    <Link
                      to="/messages"
                      search={{ id: message._id }}
                      className="flex items-start gap-4 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#c76140] dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                      <div className="shrink-0">
                        {unread ? (
                          <MailWarning className="h-5 w-5 text-[#c76140]" aria-hidden="true" />
                        ) : (
                          <MailOpen className="h-5 w-5 text-gray-400" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-medium text-gray-900 dark:text-white">
                            {message.name}
                          </p>
                          <Badge variant={unread ? "default" : "secondary"}>
                            {unread ? "Non lu" : "Lu"}
                          </Badge>
                        </div>
                        <p className="truncate text-sm text-gray-600 dark:text-gray-400">
                          {message.subject}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">{formatDate(message.createdAt)}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Projets récents */}
      <Card>
        <CardHeader>
          <CardTitle>Projets récents</CardTitle>
          <CardDescription>Tes derniers projets ajoutés</CardDescription>
        </CardHeader>
        <CardContent>
          {(projectsStatus === "loading" || projectsStatus === "idle") && (
            <LoadingState label="Chargement des projets…" className="py-8" />
          )}
          {projectsStatus === "error" && (
            <ErrorState message={projectsError ?? "Erreur de chargement"} onRetry={loadProjects} />
          )}
          {projectsReady && recentProjects.length === 0 && (
            <EmptyState
              title="Aucun projet"
              action={
                <Button asChild className="bg-[#c76140] text-white hover:bg-[#b15438]">
                  <Link to="/project" search={{ nouveau: true }}>
                    Créer mon premier projet
                  </Link>
                </Button>
              }
            />
          )}
          {projectsReady && recentProjects.length > 0 && (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentProjects.map((project) => (
                <li key={project._id}>
                  <Link
                    to="/project"
                    search={{ modifier: project._id }}
                    className="block h-full overflow-hidden rounded-lg border border-gray-200 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#c76140] dark:border-gray-700"
                  >
                    <img
                      src={projectImageUrl(project)}
                      alt=""
                      loading="lazy"
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-4">
                      <p className="mb-2 font-semibold text-gray-900 dark:text-white">
                        {project.title}
                      </p>
                      <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                        {project.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.technologies?.slice(0, 3).map((tech) => (
                          <Badge key={tech} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
