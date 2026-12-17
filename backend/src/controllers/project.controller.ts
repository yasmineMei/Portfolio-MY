import { Request, Response } from "express";
import mongoose from "mongoose";
import { Project, IScreenshot, MAX_SCREENSHOTS } from "../models/Project.model";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/AppError";
import {
  PROJECT_FOLDER,
  SCREENSHOT_FOLDER,
  StoredImage,
  destroyImages,
  uploadImageFile,
  uploadImageFiles,
} from "../utils/cloudinaryStorage";
import { ProjectFiles } from "../middleware/projectUpload.middleware";

// Champs texte/listes que l'admin peut définir (liste blanche).
const EDITABLE_FIELDS = [
  "title",
  "category",
  "description",
  "longDescription",
  "role",
  "features",
  "technologies",
  "featured",
  "privateCode",
  "order",
] as const;
const URL_FIELDS = ["githubUrl", "liveUrl"] as const;

const getFiles = (req: Request) => (req.files ?? {}) as ProjectFiles;

const captionAt = (captions: unknown, index: number) => {
  if (!Array.isArray(captions)) return "";
  const value = captions[index];
  return typeof value === "string" ? value.trim().slice(0, 200) : "";
};

const findProjectId = (id: unknown) => {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    throw new AppError("Projet introuvable", 404);
  }
  return id;
};

/** Version publique : sans le lien GitHub quand le code est privé. */
const toPublic = (project: InstanceType<typeof Project>) => {
  const { githubUrl, ...data } = project.toJSON();
  return data.privateCode ? data : { ...data, githubUrl };
};

const findAllSorted = () => Project.find().sort({ order: 1, createdAt: -1 });

// --- GET ALL PROJECTS (public) ---
export const getAllProjects = catchAsync(async (req: Request, res: Response) => {
  const projects = await findAllSorted();
  res.status(200).json({ success: true, count: projects.length, data: projects.map(toPublic) });
});

// --- GET ALL PROJECTS (admin : avec les liens des codes privés) ---
export const getAllProjectsAdmin = catchAsync(async (req: Request, res: Response) => {
  const projects = await findAllSorted();
  res.status(200).json({ success: true, count: projects.length, data: projects });
});

// --- GET SINGLE PROJECT (public) ---
export const getProject = catchAsync(async (req: Request, res: Response) => {
  const project = await Project.findById(findProjectId(req.params.id));
  if (!project) throw new AppError("Projet introuvable", 404);
  res.status(200).json({ success: true, data: toPublic(project) });
});

// --- CREATE PROJECT ---
export const createProject = catchAsync(async (req: Request, res: Response) => {
  const files = getFiles(req);
  const mainFile = files.image?.[0];
  const screenshotFiles = files.screenshots ?? [];

  if (!mainFile) throw new AppError("L'image principale est requise", 400);
  if (screenshotFiles.length > MAX_SCREENSHOTS) {
    throw new AppError(`${MAX_SCREENSHOTS} captures d'écran maximum par projet`, 400);
  }

  const data: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) data[field] = req.body[field];
  }
  for (const field of URL_FIELDS) {
    const value = req.body[field];
    if (typeof value === "string" && value.trim() !== "") data[field] = value.trim();
  }

  const uploaded: StoredImage[] = [];
  try {
    const image = await uploadImageFile(mainFile.path, PROJECT_FOLDER);
    uploaded.push(image);
    const shots = await uploadImageFiles(
      screenshotFiles.map((f) => f.path),
      SCREENSHOT_FOLDER,
    );
    uploaded.push(...shots);

    const project = await Project.create({
      ...data,
      image,
      screenshots: shots.map((shot, index) => ({
        ...shot,
        caption: captionAt(req.body.screenshotCaptions, index),
      })),
    });

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    // Échec : on ne garde pas d'images orphelines sur Cloudinary.
    await destroyImages(uploaded.map((img) => img.publicId));
    throw error;
  }
});

// --- UPDATE PROJECT ---
// Tous les champs sont facultatifs. Sans nouvelle image, l'image actuelle est
// conservée. Les captures existantes ne sont retirées que si la liste
// "existingScreenshots" est envoyée et ne les contient plus.
export const updateProject = catchAsync(async (req: Request, res: Response) => {
  const project = await Project.findById(findProjectId(req.params.id));
  if (!project) throw new AppError("Projet introuvable", 404);

  const files = getFiles(req);
  const mainFile = files.image?.[0];
  const newShotFiles = files.screenshots ?? [];

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) project.set(field, req.body[field]);
  }
  for (const field of URL_FIELDS) {
    const value = req.body[field];
    if (typeof value !== "string") continue;
    // Chaîne vide = retirer le lien enregistré
    project.set(field, value.trim() === "" ? undefined : value.trim());
  }

  // Captures conservées (dans l'ordre envoyé), avec leur légende à jour
  const previousShots: IScreenshot[] = project.screenshots.map((s) => ({
    publicId: s.publicId,
    url: s.url,
    caption: s.caption ?? "",
  }));
  let keptShots = previousShots;
  const keepList = req.body.existingScreenshots;
  if (keepList !== undefined) {
    if (!Array.isArray(keepList)) {
      throw new AppError("Liste des captures existantes invalide", 400);
    }
    keptShots = [];
    for (const item of keepList as { publicId?: unknown; caption?: unknown }[]) {
      const match = previousShots.find((s) => s.publicId === item?.publicId);
      if (!match || keptShots.some((s) => s.publicId === match.publicId)) continue;
      keptShots.push({
        ...match,
        caption:
          typeof item.caption === "string" ? item.caption.trim().slice(0, 200) : match.caption,
      });
    }
  }
  const removedShotIds = previousShots
    .filter((old) => !keptShots.some((kept) => kept.publicId === old.publicId))
    .map((s) => s.publicId);

  if (keptShots.length + newShotFiles.length > MAX_SCREENSHOTS) {
    throw new AppError(`${MAX_SCREENSHOTS} captures d'écran maximum par projet`, 400);
  }

  const uploaded: StoredImage[] = [];
  const oldImageId = project.image?.publicId;
  try {
    if (mainFile) {
      const image = await uploadImageFile(mainFile.path, PROJECT_FOLDER);
      uploaded.push(image);
      project.image = image;
    }
    const newShots = await uploadImageFiles(
      newShotFiles.map((f) => f.path),
      SCREENSHOT_FOLDER,
    );
    uploaded.push(...newShots);

    project.set("screenshots", [
      ...keptShots,
      ...newShots.map((shot, index) => ({
        ...shot,
        caption: captionAt(req.body.screenshotCaptions, index),
      })),
    ]);

    await project.save();
  } catch (error) {
    await destroyImages(uploaded.map((img) => img.publicId));
    throw error;
  }

  // La base est à jour : on supprime maintenant les anciennes images.
  await destroyImages([...removedShotIds, mainFile ? oldImageId : undefined]);

  res.status(200).json({ success: true, data: project });
});

// --- DELETE PROJECT ---
export const deleteProject = catchAsync(async (req: Request, res: Response) => {
  const project = await Project.findByIdAndDelete(findProjectId(req.params.id));
  if (!project) throw new AppError("Projet introuvable", 404);

  await destroyImages([
    project.image?.publicId,
    ...(project.screenshots ?? []).map((s) => s.publicId),
  ]);

  res.status(200).json({ success: true, message: "Projet supprimé" });
});
