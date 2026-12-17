/**
 * Formulaire de projet (création et modification).
 *
 * - En modification, l'image principale est facultative : sans nouveau
 *   fichier, l'image actuelle est conservée.
 * - Les captures existantes sont toujours renvoyées (liste à conserver) :
 *   modifier un projet n'en efface jamais, sauf celles retirées ici.
 * - Le bouton reste désactivé pendant l'enregistrement (pas de doublons).
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORY_LABELS,
  MAX_IMAGE_SIZE,
  MAX_SCREENSHOTS,
  PROJECT_CATEGORIES,
  projectImageUrl,
  type Project,
} from "@/types";

const urlField = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^https?:\/\/\S+\.\S+/.test(value),
    "Lien invalide : il doit commencer par https://",
  );

const projectSchema = z.object({
  title: z.string().trim().min(3, "Le titre doit contenir au moins 3 caractères").max(120),
  category: z.enum(PROJECT_CATEGORIES, { error: "Choisis une catégorie" }),
  description: z
    .string()
    .trim()
    .min(10, "La description courte doit contenir au moins 10 caractères")
    .max(500, "500 caractères maximum pour la description courte"),
  longDescription: z.string().trim().max(5000, "5000 caractères maximum"),
  role: z.string().trim().max(2000, "2000 caractères maximum"),
  githubUrl: urlField,
  liveUrl: urlField,
  order: z
    .number({ error: "Indique un nombre" })
    .int("Nombre entier uniquement")
    .min(0, "L'ordre doit être positif")
    .max(9999),
  featured: z.boolean(),
  privateCode: z.boolean(),
})
  // Code public = bouton GitHub « Code » sur le site : il lui faut un lien
  .refine((values) => values.privateCode || values.githubUrl !== "", {
    path: ["githubUrl"],
    message: "Ajoute le lien GitHub pour afficher le bouton « Code », ou active « Code privé ».",
  });

type FormInput = z.input<typeof projectSchema>;
type FormOutput = z.output<typeof projectSchema>;

interface ExistingShot {
  publicId: string;
  url: string;
  caption: string;
}
interface NewShot {
  key: string;
  file: File;
  preview: string;
  caption: string;
}

interface ProjectFormProps {
  project?: Project;
  /** Doit lever une erreur en cas d'échec : le formulaire reste alors ouvert. */
  onSubmit: (formData: FormData) => Promise<void>;
  onCancel: () => void;
  onBusyChange?: (busy: boolean) => void;
}

/** Vérifie qu'un fichier est une image de 5 Mo maximum. */
const checkImage = (file: File) => {
  if (!file.type.startsWith("image/")) return `« ${file.name} » n'est pas une image.`;
  if (file.size > MAX_IMAGE_SIZE) return `« ${file.name} » dépasse 5 Mo.`;
  return null;
};

export function ProjectForm({ project, onSubmit, onCancel, onBusyChange }: ProjectFormProps) {
  const isEdit = Boolean(project);
  const formId = useId();

  const [technologies, setTechnologies] = useState<string[]>(project?.technologies ?? []);
  const [features, setFeatures] = useState<string[]>(project?.features ?? []);
  const [listErrors, setListErrors] = useState<{ technologies?: string }>({});

  // Image principale
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [mainPreview, setMainPreview] = useState<string | null>(null);
  const [mainError, setMainError] = useState<string | null>(null);

  // Captures
  const [existingShots, setExistingShots] = useState<ExistingShot[]>(
    (project?.screenshots ?? []).map((s) => ({
      publicId: s.publicId,
      url: s.url,
      caption: s.caption ?? "",
    })),
  );
  const [newShots, setNewShots] = useState<NewShot[]>([]);
  const [shotsError, setShotsError] = useState<string | null>(null);
  const shotInputRef = useRef<HTMLInputElement>(null);

  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    watch,
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: project?.title ?? "",
      category: project?.category ?? "Web",
      description: project?.description ?? "",
      longDescription: project?.longDescription ?? "",
      role: project?.role ?? "",
      githubUrl: project?.githubUrl ?? "",
      liveUrl: project?.liveUrl ?? "",
      order: project?.order ?? 0,
      featured: project?.featured ?? false,
      privateCode: project?.privateCode ?? false,
    },
  });

  const featured = watch("featured");
  const privateCode = watch("privateCode");
  const category = watch("category");

  // Libère les aperçus locaux
  const previewsRef = useRef<string[]>([]);
  useEffect(() => {
    previewsRef.current = [mainPreview, ...newShots.map((s) => s.preview)].filter(
      Boolean,
    ) as string[];
  }, [mainPreview, newShots]);
  useEffect(() => () => previewsRef.current.forEach((url) => URL.revokeObjectURL(url)), []);

  useEffect(() => {
    onBusyChange?.(submitting);
  }, [submitting, onBusyChange]);

  const totalShots = existingShots.length + newShots.length;

  const handleMainImage = (file: File | undefined) => {
    setMainError(null);
    if (!file) return;
    const problem = checkImage(file);
    if (problem) {
      setMainError(problem);
      return;
    }
    if (mainPreview) URL.revokeObjectURL(mainPreview);
    setMainFile(file);
    setMainPreview(URL.createObjectURL(file));
  };

  const handleAddShots = (files: FileList | null) => {
    setShotsError(null);
    if (!files || files.length === 0) return;
    const accepted: NewShot[] = [];
    const problems: string[] = [];
    let room = MAX_SCREENSHOTS - totalShots;
    for (const file of Array.from(files)) {
      const problem = checkImage(file);
      if (problem) {
        problems.push(problem);
        continue;
      }
      if (room <= 0) {
        problems.push(`${MAX_SCREENSHOTS} captures maximum : « ${file.name} » n'a pas été ajoutée.`);
        continue;
      }
      room -= 1;
      accepted.push({
        key: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
        caption: "",
      });
    }
    setNewShots((list) => [...list, ...accepted]);
    if (problems.length) setShotsError(problems.join(" "));
    if (shotInputRef.current) shotInputRef.current.value = "";
  };

  const removeNewShot = (key: string) => {
    setNewShots((list) => {
      const target = list.find((s) => s.key === key);
      if (target) URL.revokeObjectURL(target.preview);
      return list.filter((s) => s.key !== key);
    });
  };

  const onValid = async (values: FormOutput) => {
    if (technologies.length === 0) {
      setListErrors({ technologies: "Ajoute au moins une technologie" });
      return;
    }
    if (!isEdit && !mainFile) {
      setMainError("L'image principale est requise");
      return;
    }

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("category", values.category);
    formData.append("description", values.description);
    formData.append("longDescription", values.longDescription);
    formData.append("role", values.role);
    // Toujours envoyés : une valeur vide retire le lien enregistré
    formData.append("githubUrl", values.githubUrl);
    formData.append("liveUrl", values.liveUrl);
    formData.append("order", String(values.order));
    formData.append("featured", String(values.featured));
    formData.append("privateCode", String(values.privateCode));
    formData.append("technologies", JSON.stringify(technologies));
    formData.append("features", JSON.stringify(features));

    if (mainFile) formData.append("image", mainFile);

    // Captures existantes à conserver (avec légende mise à jour)
    formData.append(
      "existingScreenshots",
      JSON.stringify(existingShots.map(({ publicId, caption }) => ({ publicId, caption }))),
    );
    newShots.forEach((shot) => formData.append("screenshots", shot.file));
    formData.append("screenshotCaptions", JSON.stringify(newShots.map((s) => s.caption)));

    setSubmitting(true);
    try {
      await onSubmit(formData);
    } catch {
      // L'erreur est affichée par le parent ; le formulaire reste rempli.
    } finally {
      setSubmitting(false);
    }
  };

  const currentImage = mainPreview ?? (project ? projectImageUrl(project) : null);

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-6" noValidate>
      <fieldset disabled={submitting} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Titre */}
          <div className="space-y-2">
            <Label htmlFor={`${formId}-title`}>Titre du projet *</Label>
            <Input
              id={`${formId}-title`}
              {...register("title")}
              placeholder="Ex : Dashboard Admin"
              aria-invalid={!!errors.title}
            />
            {errors.title && <p className="text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>}
          </div>

          {/* Catégorie */}
          <div className="space-y-2">
            <Label htmlFor={`${formId}-category`}>Catégorie *</Label>
            <Select
              value={category}
              onValueChange={(value) =>
                setValue("category", value as FormInput["category"], { shouldValidate: true })
              }
            >
              <SelectTrigger id={`${formId}-category`} className="w-full">
                <SelectValue placeholder="Choisir une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_CATEGORIES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {CATEGORY_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-sm text-red-600 dark:text-red-400">{errors.category.message}</p>}
          </div>
        </div>

        {/* Description courte */}
        <div className="space-y-2">
          <Label htmlFor={`${formId}-description`}>Description courte *</Label>
          <Textarea
            id={`${formId}-description`}
            {...register("description")}
            rows={3}
            aria-invalid={!!errors.description}
          />
          <p className="text-xs text-muted-foreground">Affichée sur les cartes de projet.</p>
          {errors.description && (
            <p className="text-sm text-red-600 dark:text-red-400">{errors.description.message}</p>
          )}
        </div>

        {/* Description complète */}
        <div className="space-y-2">
          <Label htmlFor={`${formId}-long`}>Description complète</Label>
          <Textarea id={`${formId}-long`} {...register("longDescription")} rows={6} />
          <p className="text-xs text-muted-foreground">
            Affichée sur la page du projet. Si elle est vide, la description courte la remplace.
          </p>
          {errors.longDescription && (
            <p className="text-sm text-red-600 dark:text-red-400">{errors.longDescription.message}</p>
          )}
        </div>

        {/* Rôle */}
        <div className="space-y-2">
          <Label htmlFor={`${formId}-role`}>Mon rôle</Label>
          <Textarea id={`${formId}-role`} {...register("role")} rows={3} />
          {errors.role && <p className="text-sm text-red-600 dark:text-red-400">{errors.role.message}</p>}
        </div>

        {/* Image principale */}
        <div className="space-y-2">
          <Label htmlFor={`${formId}-image`}>
            Image principale {isEdit ? "(facultatif)" : "*"}
          </Label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {currentImage && (
              <img
                src={currentImage}
                alt="Aperçu de l'image principale"
                className="h-24 w-40 rounded-md border object-cover"
              />
            )}
            <Input
              id={`${formId}-image`}
              type="file"
              accept="image/*"
              onChange={(e) => handleMainImage(e.target.files?.[0])}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {isEdit
              ? "Laisse vide pour garder l'image actuelle. Image, 5 Mo maximum."
              : "Image, 5 Mo maximum."}
          </p>
          {mainError && <p className="text-sm text-red-600 dark:text-red-400">{mainError}</p>}
        </div>

        {/* Technologies */}
        <ListInput
          id={`${formId}-tech`}
          label="Technologies utilisées *"
          placeholder="Ex : TypeScript"
          items={technologies}
          onChange={(items) => {
            setTechnologies(items);
            if (items.length) setListErrors({});
          }}
          error={listErrors.technologies}
          variant="chips"
        />

        {/* Fonctionnalités */}
        <ListInput
          id={`${formId}-features`}
          label="Fonctionnalités principales"
          placeholder="Ex : Authentification des utilisateurs"
          items={features}
          onChange={setFeatures}
          variant="list"
        />

        {/* Captures d'écran */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label>
              Captures d'écran ({totalShots}/{MAX_SCREENSHOTS})
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={totalShots >= MAX_SCREENSHOTS}
              onClick={() => shotInputRef.current?.click()}
            >
              <ImagePlus className="mr-1 h-4 w-4" aria-hidden="true" /> Ajouter des captures
            </Button>
            <input
              ref={shotInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => handleAddShots(e.target.files)}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {MAX_SCREENSHOTS} images maximum, 5 Mo chacune. La légende sert aussi de texte
            alternatif.
          </p>
          {shotsError && <p className="text-sm text-red-600 dark:text-red-400">{shotsError}</p>}

          {totalShots > 0 && (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {existingShots.map((shot, index) => (
                <ShotItem
                  key={shot.publicId}
                  src={shot.url}
                  caption={shot.caption}
                  label={`Capture ${index + 1}`}
                  onCaptionChange={(caption) =>
                    setExistingShots((list) =>
                      list.map((s) => (s.publicId === shot.publicId ? { ...s, caption } : s)),
                    )
                  }
                  onRemove={() =>
                    setExistingShots((list) => list.filter((s) => s.publicId !== shot.publicId))
                  }
                />
              ))}
              {newShots.map((shot, index) => (
                <ShotItem
                  key={shot.key}
                  src={shot.preview}
                  caption={shot.caption}
                  label={`Nouvelle capture ${index + 1}`}
                  isNew
                  onCaptionChange={(caption) =>
                    setNewShots((list) =>
                      list.map((s) => (s.key === shot.key ? { ...s, caption } : s)),
                    )
                  }
                  onRemove={() => removeNewShot(shot.key)}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Liens */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${formId}-github`}>Lien GitHub</Label>
            <Input
              id={`${formId}-github`}
              {...register("githubUrl")}
              placeholder="https://github.com/..."
              aria-invalid={!!errors.githubUrl}
            />
            {errors.githubUrl && <p className="text-sm text-red-600 dark:text-red-400">{errors.githubUrl.message}</p>}
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor={`${formId}-private`}>Code privé</Label>
                <p className="text-xs text-muted-foreground">
                  {privateCode
                    ? "Le site affiche « Code privé » ; le lien reste enregistré mais n'est pas publié."
                    : "Le site affiche le bouton GitHub « Code » vers le lien ci-dessus."}
                </p>
              </div>
              <Switch
                id={`${formId}-private`}
                checked={privateCode}
                onCheckedChange={(checked) => {
                  setValue("privateCode", checked);
                  // Le lien GitHub n'est obligatoire que pour un code public
                  if (errors.githubUrl) void trigger("githubUrl");
                }}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${formId}-live`}>Lien de démo</Label>
            <Input
              id={`${formId}-live`}
              {...register("liveUrl")}
              placeholder="https://..."
              aria-invalid={!!errors.liveUrl}
            />
            {errors.liveUrl && <p className="text-sm text-red-600 dark:text-red-400">{errors.liveUrl.message}</p>}
          </div>
        </div>

        {/* Ordre et vedette */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${formId}-order`}>Ordre d'affichage</Label>
            <Input
              id={`${formId}-order`}
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              {...register("order", { valueAsNumber: true })}
              aria-invalid={!!errors.order}
            />
            <p className="text-xs text-muted-foreground">0 = en premier. Les plus petits nombres s'affichent d'abord.</p>
            {errors.order && <p className="text-sm text-red-600 dark:text-red-400">{errors.order.message}</p>}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor={`${formId}-featured`}>Mettre en vedette</Label>
              <p className="text-xs text-muted-foreground">
                Apparaît dans « Mes Projets Phares » sur l'accueil.
              </p>
            </div>
            <Switch
              id={`${formId}-featured`}
              checked={featured}
              onCheckedChange={(checked) => setValue("featured", checked)}
            />
          </div>
        </div>
      </fieldset>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Annuler
        </Button>
        <Button
          type="submit"
          className="bg-[#c76140] text-white hover:bg-[#b15438]"
          disabled={submitting}
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting
            ? "Enregistrement…"
            : isEdit
              ? "Enregistrer les modifications"
              : "Créer le projet"}
        </Button>
      </div>
    </form>
  );
}

function ShotItem({
  src,
  caption,
  label,
  isNew,
  onCaptionChange,
  onRemove,
}: {
  src: string;
  caption: string;
  label: string;
  isNew?: boolean;
  onCaptionChange: (caption: string) => void;
  onRemove: () => void;
}) {
  return (
    <li className="space-y-2 rounded-lg border p-2">
      <div className="relative">
        <img src={src} alt={caption || label} className="aspect-video w-full rounded object-cover" />
        {isNew && (
          <span className="absolute left-2 top-2 rounded bg-[#c76140] px-2 py-0.5 text-xs font-semibold text-white">
            Nouvelle
          </span>
        )}
        <Button
          type="button"
          size="icon-sm"
          variant="destructive"
          className="absolute right-2 top-2"
          onClick={onRemove}
          aria-label={`Retirer ${label}`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      <Input
        value={caption}
        maxLength={200}
        onChange={(e) => onCaptionChange(e.target.value)}
        placeholder="Légende (ex : Page d'accueil)"
        aria-label={`Légende de ${label}`}
      />
    </li>
  );
}

/** Saisie d'une liste de textes (technologies, fonctionnalités). */
function ListInput({
  id,
  label,
  placeholder,
  items,
  onChange,
  error,
  variant,
}: {
  id: string;
  label: string;
  placeholder: string;
  items: string[];
  onChange: (items: string[]) => void;
  error?: string;
  variant: "chips" | "list";
}) {
  const [value, setValue] = useState("");

  const add = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!items.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...items, trimmed]);
    }
    setValue("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      add();
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          onKeyDown={onKeyDown}
          aria-invalid={!!error}
        />
        <Button type="button" variant="secondary" onClick={add} aria-label={`Ajouter à : ${label}`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {items.length > 0 &&
        (variant === "chips" ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {items.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {item}
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i !== item))}
                  className="hover:text-red-600"
                  aria-label={`Retirer ${item}`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-2 space-y-2">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-start justify-between gap-2 rounded-md border px-3 py-2 text-sm"
              >
                <span className="break-words">{item}</span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i !== item))}
                  className="shrink-0 text-gray-500 hover:text-red-600"
                  aria-label={`Retirer ${item}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
