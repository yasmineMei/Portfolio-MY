import { Router } from "express";
import {
  getAllProjects,
  getAllProjectsAdmin,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";
import {
  validate,
  projectValidator,
  projectUpdateValidator,
} from "../middleware/validation.middleware";
import {
  projectUpload,
  parseProjectBody,
} from "../middleware/projectUpload.middleware";

const router = Router();

// --- ROUTES PUBLIQUES ---
router.get("/", getAllProjects);
// Admin : liste complète (déclarée avant "/:id")
router.get("/admin/all", protect, restrictTo("admin"), getAllProjectsAdmin);
router.get("/:id", getProject);

// --- ROUTES PROTÉGÉES (Admin uniquement) ---
router.use(protect, restrictTo("admin"));

/**
 * Ordre :
 * 1. projectUpload : reçoit l'image principale et les captures (fichiers temporaires)
 * 2. parseProjectBody : convertit les champs texte de FormData (JSON, booléens, nombres)
 * 3. validate : vérifie les données
 * 4. contrôleur : Cloudinary + base de données
 */
router.post(
  "/",
  projectUpload,
  parseProjectBody,
  validate(projectValidator),
  createProject,
);

// Accepte du multipart (formulaire) ou du JSON (ex. { featured: true })
router.patch(
  "/:id",
  projectUpload,
  parseProjectBody,
  validate(projectUpdateValidator),
  updateProject,
);

router.delete("/:id", deleteProject);

export default router;
