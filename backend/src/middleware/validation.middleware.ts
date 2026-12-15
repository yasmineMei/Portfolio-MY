import { body, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";

export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  };
};

// Validators
export const messageValidator = [
  body("name").notEmpty().withMessage("Le nom est requis").trim(),
  body("email")
    .isEmail()
    .withMessage("Veuillez fournir un e-mail valide")
    .normalizeEmail(),
  body("subject")
    .notEmpty()
    .withMessage("Le sujet est requis")
    .trim()
    .isLength({ min: 5 }),
  body("message")
    .notEmpty()
    .withMessage("Le message est requis")
    .trim()
    .isLength({ min: 10 }),
];

export const projectValidator = [
  body("title").trim().notEmpty().withMessage("Le titre est requis"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("La description est requise"),
  body("category")
    .isIn(["Web", "Mobile", "Data Science", "Other"])
    .withMessage("Catégorie invalide"),

  // Correction pour les technologies
  body("technologies").custom((value) => {
    // Si c'est une chaîne (venant de FormData), on tente de la parser
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("Au moins une technologie est requise");
    }
    return true;
  }),
];