import fs from "fs";
import os from "os";
import path from "path";
import multer from "multer";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { MAX_SCREENSHOTS } from "../models/Project.model";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 Mo

// Fichiers temporaires dans le dossier système, supprimés après chaque requête.
const TEMP_DIR = path.join(os.tmpdir(), "portfolio-uploads");
fs.mkdirSync(TEMP_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: TEMP_DIR,
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_SCREENSHOTS + 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new AppError(`« ${file.originalname} » n'est pas une image`, 400));
    }
  },
});

const fields = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "screenshots", maxCount: MAX_SCREENSHOTS },
]);

export type ProjectFiles = {
  image?: Express.Multer.File[];
  screenshots?: Express.Multer.File[];
};

const removeTempFiles = (req: Request) => {
  const files = req.files as ProjectFiles | undefined;
  if (!files) return;
  [...(files.image ?? []), ...(files.screenshots ?? [])].forEach((file) => {
    fs.unlink(file.path, () => undefined);
  });
};

/**
 * Reçoit l'image principale et les captures, traduit les erreurs de Multer
 * en messages clairs, et supprime les fichiers temporaires quand la réponse
 * est envoyée (succès comme échec).
 */
export const projectUpload = (req: Request, res: Response, next: NextFunction) => {
  res.on("close", () => removeTempFiles(req));

  fields(req, res, (err: unknown) => {
    if (!err) return next();
    removeTempFiles(req);
    if (err instanceof multer.MulterError) {
      const messages: Record<string, string> = {
        LIMIT_FILE_SIZE: "Chaque image doit faire 5 Mo maximum",
        LIMIT_FILE_COUNT: `${MAX_SCREENSHOTS} captures d'écran maximum par projet`,
        LIMIT_UNEXPECTED_FILE: `${MAX_SCREENSHOTS} captures d'écran maximum par projet`,
      };
      return next(new AppError(messages[err.code] ?? "Fichier refusé", 400));
    }
    next(err);
  });
};

const parseJson = (value: unknown, fallback: unknown) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

/**
 * FormData envoie tout sous forme de texte : on convertit les types avant
 * la validation. Les requêtes JSON (ex. bascule « vedette ») passent telles quelles.
 */
export const parseProjectBody = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body || typeof req.body !== "object") req.body = {};
  const body = req.body;

  if ("technologies" in body) body.technologies = parseJson(body.technologies, null);
  if ("features" in body) {
    const parsed = parseJson(body.features, null);
    body.features = Array.isArray(parsed)
      ? parsed.map((f) => (typeof f === "string" ? f.trim() : f)).filter((f) => f !== "")
      : parsed;
  }
  if ("existingScreenshots" in body) {
    body.existingScreenshots = parseJson(body.existingScreenshots, null);
  }
  if ("screenshotCaptions" in body) {
    body.screenshotCaptions = parseJson(body.screenshotCaptions, []);
  }

  for (const field of ["featured", "privateCode"]) {
    // Seuls "true" et "false" sont convertis ; le reste est refusé par la validation
    if (body[field] === "true" || body[field] === "false") body[field] = body[field] === "true";
  }

  if (body.order === "" || body.order === null) {
    delete body.order;
  } else if (typeof body.order === "string") {
    body.order = Number(body.order);
  }

  next();
};
