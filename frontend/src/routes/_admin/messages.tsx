import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  MailOpen,
  Reply,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { errorMessage } from "@/lib/http";
import type { Message, MessageStatus } from "@/types";

const FILTERS = ["tous", "non-lus", "lus"] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_LABELS: Record<Filter, string> = { tous: "Tous", "non-lus": "Non lus", lus: "Lus" };

export const Route = createFileRoute("/_admin/messages")({
  validateSearch: (search: Record<string, unknown>): { filtre?: Filter; id?: string } => ({
    filtre: FILTERS.includes(search.filtre as Filter) ? (search.filtre as Filter) : undefined,
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: RouteComponent,
});

const ITEMS_PER_PAGE = 8;

const formatDate = (value: string) => new Date(value).toLocaleDateString("fr-FR");
const formatDateTime = (value: string) => new Date(value).toLocaleString("fr-FR");

/** Lien mailto: prérempli (destinataire, sujet, texte). */
function buildMailto(message: Message, body: string) {
  const subject = message.subject.toLowerCase().startsWith("re:")
    ? message.subject
    : `Re: ${message.subject}`;
  const to = message.email.replace(/[?&#]/g, encodeURIComponent);
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function defaultReply(message: Message, signature: string) {
  const quoted = message.message
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
  return `Bonjour ${message.name},\n\n\n\nCordialement,\n${signature}\n\n---\nVotre message du ${formatDateTime(message.createdAt)} :\n${quoted}`;
}

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = useAuth();
  const {
    messages,
    messagesStatus,
    messagesError,
    loadMessages,
    setMessageStatus,
    deleteMessage,
  } = useData();

  const filter: Filter = search.filtre ?? "tous";
  const [query, setQueryState] = useState("");
  const [sortOrder, setSortOrderState] = useState<"recent" | "ancien">("recent");
  const [currentPage, setCurrentPage] = useState(1);

  // Retour à la page 1 quand la recherche, le filtre ou le tri change
  const setQuery = (value: string) => {
    setQueryState(value);
    setCurrentPage(1);
  };
  const toggleSortOrder = () => {
    setSortOrderState((s) => (s === "recent" ? "ancien" : "recent"));
    setCurrentPage(1);
  };

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [toDelete, setToDelete] = useState<Message | null>(null);
  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);

  const selectedMessage = messages.find((m) => m._id === selectedId) ?? null;

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages
      .filter((m) => {
        if (filter === "non-lus" && m.status === "lu") return false;
        if (filter === "lus" && m.status !== "lu") return false;
        if (!q) return true;
        return [m.name, m.email, m.subject].some((field) => field?.toLowerCase().includes(q));
      })
      .sort((a, b) => {
        const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return sortOrder === "recent" ? diff : -diff;
      });
  }, [messages, query, filter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / ITEMS_PER_PAGE));
  const page = Math.min(currentPage, totalPages);
  const paginatedMessages = filteredMessages.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const changeStatus = async (message: Message, status: MessageStatus, notify = true) => {
    setPendingStatusId(message._id);
    try {
      await setMessageStatus(message._id, status);
      if (notify) {
        toast.success(status === "lu" ? "Message marqué comme lu" : "Message marqué comme non lu");
      }
    } catch (error) {
      toast.error(`Impossible de modifier le statut. ${errorMessage(error)}`);
    } finally {
      setPendingStatusId(null);
    }
  };

  const openMessage = (message: Message) => {
    setSelectedId(message._id);
    setReplyOpen(false);
    if (message.status !== "lu") changeStatus(message, "lu", false);
  };

  // Ouverture depuis le tableau de bord (?id=...)
  useEffect(() => {
    if (!search.id || messagesStatus !== "success") return;
    const message = messages.find((m) => m._id === search.id);
    if (message) openMessage(message);
    else toast.error("Ce message n'existe plus.");
    navigate({ search: (prev) => ({ ...prev, id: undefined }), replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.id, messagesStatus]);

  const setFilter = (value: Filter) => {
    setCurrentPage(1);
    navigate({
      search: (prev) => ({ ...prev, filtre: value === "tous" ? undefined : value }),
      replace: true,
    });
  };

  const startReply = (message: Message) => {
    setReplyContent(defaultReply(message, user?.name ?? ""));
    setReplyOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteMessage(toDelete._id);
      toast.success("Message supprimé");
      if (selectedId === toDelete._id) setSelectedId(null);
    } catch (error) {
      toast.error(`Suppression impossible. ${errorMessage(error)}`);
      throw error; // garde la fenêtre de confirmation ouverte
    }
  };

  const statusBadge = (message: Message) => (
    <Badge variant={message.status === "lu" ? "secondary" : "default"}>
      {message.status === "lu" ? "Lu" : "Non lu"}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Messages</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">Gère les demandes de contact</p>
      </div>

      {/* Recherche, filtre, tri */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, e-mail ou sujet"
            aria-label="Rechercher par nom, e-mail ou sujet"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <div
            role="group"
            aria-label="Filtrer les messages"
            className="inline-flex rounded-md border border-gray-200 p-0.5 dark:border-gray-700"
          >
            {FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === value
                    ? "bg-[#c76140] text-white"
                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {FILTER_LABELS[value]}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={toggleSortOrder}
          >
            <ArrowDownUp className="mr-2 h-4 w-4" aria-hidden="true" />
            {sortOrder === "recent" ? "Plus récents d'abord" : "Plus anciens d'abord"}
          </Button>
        </div>
      </div>

      {(messagesStatus === "loading" || messagesStatus === "idle") && (
        <LoadingState label="Chargement des messages…" />
      )}

      {messagesStatus === "error" && (
        <ErrorState message={messagesError ?? "Erreur de chargement"} onRetry={loadMessages} />
      )}

      {messagesStatus === "success" && messages.length === 0 && (
        <EmptyState
          title="Aucun message pour le moment"
          description="Les messages envoyés depuis la page Contact apparaîtront ici."
        />
      )}

      {messagesStatus === "success" && messages.length > 0 && filteredMessages.length === 0 && (
        <EmptyState
          title="Aucun message ne correspond"
          description="Modifie la recherche ou le filtre."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setFilter("tous");
              }}
            >
              Réinitialiser
            </Button>
          }
        />
      )}

      {messagesStatus === "success" && filteredMessages.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          {/* Tableau (à partir de 768 px) */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Statut</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Sujet</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMessages.map((message) => (
                  <TableRow
                    key={message._id}
                    className={message.status === "lu" ? "" : "font-semibold"}
                  >
                    <TableCell>{statusBadge(message)}</TableCell>
                    <TableCell>
                      <span className="block max-w-48 truncate">{message.name}</span>
                      <span className="block max-w-48 truncate text-xs font-normal text-gray-500">
                        {message.email}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-64 truncate">{message.subject}</TableCell>
                    <TableCell>{formatDate(message.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openMessage(message)}
                          aria-label={`Lire le message de ${message.name}`}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={pendingStatusId === message._id}
                          onClick={() =>
                            changeStatus(message, message.status === "lu" ? "non-lu" : "lu")
                          }
                          aria-label={
                            message.status === "lu" ? "Marquer comme non lu" : "Marquer comme lu"
                          }
                        >
                          {message.status === "lu" ? (
                            <Mail className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <MailOpen className="h-4 w-4" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setToDelete(message)}
                          className="text-red-600 dark:text-red-400"
                          aria-label={`Supprimer le message de ${message.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Cartes (téléphone) */}
          <ul className="divide-y divide-gray-200 dark:divide-gray-700 md:hidden">
            {paginatedMessages.map((message) => (
              <li key={message._id} className="p-4">
                <button
                  type="button"
                  onClick={() => openMessage(message)}
                  className="w-full text-left"
                  aria-label={`Lire le message de ${message.name} : ${message.subject}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`truncate ${message.status === "lu" ? "" : "font-semibold"} text-gray-900 dark:text-white`}
                    >
                      {message.name}
                    </p>
                    {statusBadge(message)}
                  </div>
                  <p className="mt-1 truncate text-sm text-gray-700 dark:text-gray-300">
                    {message.subject}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{formatDate(message.createdAt)}</p>
                </button>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    disabled={pendingStatusId === message._id}
                    onClick={() =>
                      changeStatus(message, message.status === "lu" ? "non-lu" : "lu")
                    }
                  >
                    {message.status === "lu" ? "Non lu" : "Lu"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-red-600 dark:text-red-400"
                    onClick={() => setToDelete(message)}
                  >
                    Supprimer
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {filteredMessages.length} message{filteredMessages.length > 1 ? "s" : ""} · Page{" "}
              {page} sur {totalPages}
            </p>
            {totalPages > 1 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setCurrentPage(page - 1)}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" /> Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setCurrentPage(page + 1)}
                >
                  Suivant <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lecture d'un message */}
      <Dialog
        open={!!selectedMessage && !replyOpen}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent className="sm:max-w-2xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle className="pr-6 text-xl break-words">
                  {selectedMessage.subject}
                </DialogTitle>
                <DialogDescription>
                  De :{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedMessage.name}
                  </span>{" "}
                  ({selectedMessage.email})
                  <br />
                  Reçu le {formatDateTime(selectedMessage.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="max-h-72 overflow-y-auto rounded-lg border bg-gray-50 p-5 text-sm leading-relaxed shadow-inner sm:text-base dark:border-gray-700 dark:bg-gray-900">
                <p className="whitespace-pre-wrap break-words text-gray-800 dark:text-gray-200">
                  {selectedMessage.message}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button onClick={() => startReply(selectedMessage)}>
                  <Reply className="mr-2 h-4 w-4" aria-hidden="true" /> Répondre
                </Button>
                <Button
                  variant="outline"
                  disabled={pendingStatusId === selectedMessage._id}
                  onClick={() =>
                    changeStatus(
                      selectedMessage,
                      selectedMessage.status === "lu" ? "non-lu" : "lu",
                    )
                  }
                >
                  <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                  {selectedMessage.status === "lu" ? "Marquer comme non lu" : "Marquer comme lu"}
                </Button>
                <Button variant="destructive" onClick={() => setToDelete(selectedMessage)}>
                  <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" /> Supprimer
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Réponse par la messagerie (mailto:) */}
      <Dialog open={replyOpen && !!selectedMessage} onOpenChange={setReplyOpen}>
        <DialogContent className="sm:max-w-2xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle>Répondre à {selectedMessage.name}</DialogTitle>
                <DialogDescription>
                  Ta messagerie s'ouvrira avec le destinataire ({selectedMessage.email}), le sujet
                  et ce texte déjà remplis.
                </DialogDescription>
              </DialogHeader>
              <Textarea
                aria-label="Texte de la réponse"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                rows={12}
                className="max-h-80 resize-y focus-visible:ring-[#c76140]"
              />
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" onClick={() => setReplyOpen(false)}>
                  Retour au message
                </Button>
                <Button asChild className="bg-[#c76140] text-white hover:bg-[#b15438]">
                  <a href={buildMailto(selectedMessage, replyContent)}>
                    <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                    Ouvrir dans ma messagerie
                  </a>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer ce message ?"
        description={
          toDelete
            ? `Le message de ${toDelete.name} (« ${toDelete.subject} ») sera supprimé définitivement.`
            : ""
        }
        onConfirm={confirmDelete}
      />
    </div>
  );
}
