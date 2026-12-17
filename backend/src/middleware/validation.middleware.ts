import { body, validationResult, ValidationChain } from "express-validator";
import { Request, Response, NextFunction } from "express";
import { PROJECT_CATEGORIES } from "../models/Project.model";

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const list = errors.array();
    res.status(400).json({
      success: false,
      // Premier message lisible, pour l'afficher directement côté frontend
      message: String(list[0]?.msg ?? "Données invalides"),
      errors: list,
    });
  };
};

// --- Messages de contact ---
export const messageValidator = [
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Le nom est requis")
    .isLength({ max: 100 })
    .withMessage("Le nom est trop long"),
  body("email")
    .isString()
    .trim()
    .isEmail()
    .withMessage("Veuillez fournir un e-mail valide")
    .normalizeEmail({ gmail_remove_dots: false }),
  body("subject")
    .isString()
    .trim()
    .isLength({ min: 5 })
    .withMessage("Le sujet doit contenir au moins 5 caractères")
    .isLength({ max: 200 })
    .withMessage("Le sujet est trop long"),
  body("message")
    .isString()
    .trim()
    .isLength({ min: 10 })
    .withMessage("Le message doit contenir au moins 10 caractères")
    .isLength({ max: 5000 })
    .withMessage("Le message est trop long (5000 caractères maximum)"),
];

// --- Projets ---
const isStringArray = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

// Une URL vide est acceptée : elle signifie « retirer le lien ».
const optionalUrl = (field: string, label: string) =>
  body(field)
    .optional()
    .isString()
    .trim()
    .custom((value: string) => {
      if (value === "") return true;
      if (!/^https?:\/\/\S+\.\S+/.test(value)) {
        throw new Error(`${label} invalide (doit commencer par http:// ou https://)`);
      }
      return true;
    });

const commonOptionalFields = [
  body("longDescription").optional().isString().withMessage("Description complète invalide"),
  body("role").optional().isString().withMessage("Rôle invalide"),
  body("features")
    .optional()
    .custom((value) => {
      if (!isStringArray(value)) throw new Error("Fonctionnalités invalides");
      return true;
    }),
  body("featured").optional().isBoolean().withMessage("Valeur « vedette » invalide"),
  body("privateCode").optional().isBoolean().withMessage("Valeur « code privé » invalide"),
  body("order")
    .optional()
    .isInt({ min: 0, max: 9999 })
    .withMessage("L'ordre doit être un nombre entier positif"),
  optionalUrl("githubUrl", "Lien GitHub"),
  optionalUrl("liveUrl", "Lien de démo"),
];

// Création : les champs principaux sont obligatoires.
export const projectValidator = [
  body("title").isString().trim().notEmpty().withMessage("Le titre est requis"),
  body("description")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("La description est requise"),
  body("category").isIn(PROJECT_CATEGORIES).withMessage("Catégorie invalide"),
  body("technologies").custom((value) => {
    if (!isStringArray(value) || value.length === 0) {
      throw new Error("Au moins une technologie est requise");
    }
    return true;
  }),
  ...commonOptionalFields,
];

// Mise à jour : tout est facultatif, mais validé si présent.
export const projectUpdateValidator = [
  body("title")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Le titre ne peut pas être vide"),
  body("description")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("La description ne peut pas être vide"),
  body("category").optional().isIn(PROJECT_CATEGORIES).withMessage("Catégorie invalide"),
  body("technologies")
    .optional()
    .custom((value) => {
      if (!isStringArray(value) || value.length === 0) {
        throw new Error("Au moins une technologie est requise");
      }
      return true;
    }),
  ...commonOptionalFields,
];
