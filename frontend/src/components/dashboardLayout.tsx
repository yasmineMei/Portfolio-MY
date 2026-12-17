import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Sun,
  UserCog,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { useAuth } from "../contexts/AuthContext";
import { useData } from "../contexts/DataContext";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { path: "/messages", icon: Mail, label: "Messages" },
  { path: "/project", icon: FolderKanban, label: "Projets" },
  { path: "/user", icon: UserCog, label: "Mon compte" },
] as const;

/**
 * Thème du dashboard. La classe « dark » n'est posée sur <html> que pendant
 * l'affichage du dashboard et retirée en le quittant : le site public garde
 * toujours son apparence claire.
 */
function useDashboardTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("dashboard-theme") === "light" ? "light" : "dark",
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("dashboard-theme", theme);
    return () => root.classList.remove("dark");
  }, [theme]);

  return { theme, toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")) };
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { logout, user } = useAuth();
  const { unreadCount } = useData();
  const navigate = useNavigate();
  const { theme, toggle: toggleTheme } = useDashboardTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  // Un seul appel, en dehors de toute boucle
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  // Échap ferme le menu mobile ; la page derrière ne défile pas
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout(); // vide aussi les données en mémoire (DataContext)
    toast.success("Tu es déconnectée");
    navigate({ to: "/login" });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2 border-b border-gray-200 p-6 dark:border-gray-700">
        <div className="min-w-0">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">Admin</p>
          <p className="mt-1 truncate text-sm text-gray-600 dark:text-gray-400">{user?.name}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Navigation du dashboard">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          const showBadge = item.path === "/messages" && unreadCount > 0;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700",
                isActive && "bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-white",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {showBadge && (
                <span
                  className="min-w-6 rounded-full bg-[#c76140] px-2 py-0.5 text-center text-xs font-semibold text-white"
                  aria-label={`${unreadCount} message${unreadCount > 1 ? "s" : ""} non lu${unreadCount > 1 ? "s" : ""}`}
                >
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-gray-200 p-4 dark:border-gray-700">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Voir le site
          <span className="sr-only">(nouvel onglet)</span>
        </a>

        <Button variant="ghost" className="w-full justify-start" onClick={toggleTheme}>
          {theme === "light" ? (
            <Moon className="mr-2 h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          {theme === "light" ? "Mode sombre" : "Mode clair"}
        </Button>

        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 dark:text-red-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
          Déconnexion
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* Barre latérale fixe à partir de 1024 px */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 lg:block">
        {sidebar}
      </aside>

      {/* Menu coulissant sous 1024 px */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="dashboard-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu du dashboard"
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl dark:bg-gray-800"
          >
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre du haut (mobile et tablette) */}
        <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            aria-controls="dashboard-menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
          <p className="flex-1 font-semibold">
            {NAV_ITEMS.find((item) => item.path === pathname)?.label ?? "Admin"}
          </p>
          {unreadCount > 0 && (
            <Link
              to="/messages"
              search={{ filtre: "non-lus" }}
              className="rounded-full bg-[#c76140] px-2.5 py-1 text-xs font-semibold text-white"
              aria-label={`${unreadCount} message${unreadCount > 1 ? "s" : ""} non lu${unreadCount > 1 ? "s" : ""}`}
            >
              {unreadCount}
            </Link>
          )}
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
