/**
 * Mon compte : une seule administratrice (pas d'inscription publique).
 * - Nom et e-mail (changer l'e-mail demande le mot de passe actuel)
 * - Mot de passe (actuel obligatoire, nouveau de 10 caractères minimum, confirmation)
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest, errorMessage } from "@/lib/http";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/states";
import type { User } from "@/types";

export const Route = createFileRoute("/_admin/user")({
  component: RouteComponent,
});

const MIN_PASSWORD_LENGTH = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RouteComponent() {
  const { updateSession } = useAuth();
  const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<User | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Informations à jour depuis le serveur
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    apiRequest<{ user: User }>("/api/auth/me", { auth: true })
      .then((data) => {
        if (cancelled) return;
        setAccount(data.user);
        updateSession({ user: data.user });
        setStatus("success");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(errorMessage(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, updateSession]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mon compte</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">
          Tes informations de connexion à l'administration
        </p>
      </div>

      {status === "loading" && <LoadingState label="Chargement du compte…" />}
      {status === "error" && (
        <ErrorState message={error ?? "Erreur"} onRetry={() => setAttempt((n) => n + 1)} />
      )}
      {status === "success" && account && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ProfileForm
            account={account}
            onSaved={(user) => {
              setAccount(user);
              updateSession({ user });
            }}
          />
          <PasswordForm onChanged={(token, user) => updateSession({ token, user })} />
        </div>
      )}
    </div>
  );
}

function ProfileForm({ account, onSaved }: { account: User; onSaved: (user: User) => void }) {
  const [name, setName] = useState(account.name);
  const [email, setEmail] = useState(account.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [saving, setSaving] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== account.email.toLowerCase();
  const nameChanged = name.trim() !== account.name;
  const dirty = emailChanged || nameChanged;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Le nom doit contenir au moins 2 caractères.";
    if (!EMAIL_PATTERN.test(email.trim())) next.email = "Adresse e-mail invalide.";
    if (emailChanged && !currentPassword) {
      next.password = "Indique ton mot de passe actuel pour changer l'e-mail.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>("/api/auth/me", {
        method: "PATCH",
        auth: true,
        body: {
          name: name.trim(),
          email: email.trim(),
          ...(emailChanged ? { currentPassword } : {}),
        },
      });
      onSaved(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      setCurrentPassword("");
      toast.success("Informations enregistrées");
    } catch (error) {
      toast.error(`Enregistrement impossible. ${errorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations</CardTitle>
        <CardDescription>Ton nom et l'e-mail utilisé pour te connecter.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <fieldset disabled={saving} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-name">Nom</Label>
              <Input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="text-sm text-red-600 dark:text-red-400">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-email">E-mail</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-sm text-red-600 dark:text-red-400">{errors.email}</p>}
            </div>
            {emailChanged && (
              <PasswordField
                id="account-current-password"
                label="Mot de passe actuel (requis pour changer l'e-mail)"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
                error={errors.password}
              />
            )}
          </fieldset>
          <Button
            type="submit"
            disabled={saving || !dirty}
            className="bg-[#c76140] text-white hover:bg-[#b15438]"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordForm({ onChanged }: { onChanged: (token: string, user: User) => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!currentPassword) next.current = "Indique ton mot de passe actuel.";
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      next.next = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`;
    } else if (newPassword === currentPassword) {
      next.next = "Le nouveau mot de passe doit être différent de l'actuel.";
    }
    if (confirmPassword !== newPassword) next.confirm = "Les deux mots de passe ne correspondent pas.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = await apiRequest<{ token: string; user: User }>("/api/auth/password", {
        method: "PATCH",
        auth: true,
        body: { currentPassword, newPassword, confirmPassword },
      });
      onChanged(data.token, data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Mot de passe modifié. Les autres sessions ont été déconnectées.");
    } catch (error) {
      toast.error(`Changement impossible. ${errorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mot de passe</CardTitle>
        <CardDescription>
          {MIN_PASSWORD_LENGTH} caractères minimum. Les sessions ouvertes sur d'autres appareils
          seront déconnectées.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <fieldset disabled={saving} className="space-y-4">
            <PasswordField
              id="password-current"
              label="Mot de passe actuel"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
              error={errors.current}
            />
            <PasswordField
              id="password-new"
              label="Nouveau mot de passe"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              error={errors.next}
              hint={`${newPassword.length}/${MIN_PASSWORD_LENGTH} caractères minimum`}
            />
            <PasswordField
              id="password-confirm"
              label="Confirmer le nouveau mot de passe"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              error={errors.confirm}
            />
          </fieldset>
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#c76140] text-white hover:bg-[#b15438]"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? "Modification…" : "Changer le mot de passe"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={hint || error ? `${id}-hint` : undefined}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {(error || hint) && (
        <p id={`${id}-hint`} className={`text-sm ${error ? "text-red-600 dark:text-red-400" : "text-gray-500"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
