import multer from "multer";
import { Router } from "express";
import {
  getAllProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";
import {
  validate,
  projectValidator,
} from "../middleware/validation.middleware";

const router = Router();

// --- CONFIGURATION MULTER ---
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Le fichier doit être une image") as any, false);
    }
  },
});

// --- MIDDLEWARE DE NETTOYAGE (Crucial pour FormData) ---
/**
 * FormData envoie tout en string. Ce middleware convertit les types
 * pour que le validateur (Joi/Zod) ne rejette pas la requête.
 */
const parseFormData = (req: any, res: any, next: any) => {
  // Convertir la chaîne JSON des technologies en tableau JS
  if (req.body.technologies && typeof req.body.technologies === "string") {
    try {
      req.body.technologies = JSON.parse(req.body.technologies);
    } catch (e) {
      req.body.technologies = [];
    }
  }

  // Convertir le string "true"/"false" en booléen
  if (req.body.featured) {
    req.body.featured = req.body.featured === "true";
  }

  // Convertir le string en nombre
  if (req.body.order) {
    req.body.order = Number(req.body.order);
  }

  next();
};

// --- ROUTES PUBLIQUES ---
router.get("/", getAllProjects);
router.get("/:id", getProject);

// --- ROUTES PROTÉGÉES (Admin uniquement) ---
router.use(protect, restrictTo("admin"));

/**
 * L'ordre est vital ici :
 * 1. upload.single : Extrait le fichier et remplit req.body
 * 2. parseFormData : Convertit les types (string -> array/boolean)
 * 3. validate : Vérifie que les données sont conformes au schéma
 * 4. createProject : Gère Cloudinary et la base de données
 */
router.post(
  "/",
  upload.single("image"), // 1. Récupère le fichier et remplit req.body
  parseFormData, // 2. Transforme les chaînes JSON en objets JS
  validate(projectValidator), // 3. Valide les objets JS
  createProject, // 4. Enregistre
);

router.patch(
  "/:id",
  upload.single("image"),
  parseFormData,
  validate(projectValidator),
  updateProject,
);

router.delete("/:id", deleteProject);

export default router;
