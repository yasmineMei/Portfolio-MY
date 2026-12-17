import { Response } from "express";
import jwt from "jsonwebtoken";
import { User, IUser } from "../models/User.model";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/AppError";
import { config } from "../config/env";
import { AuthRequest } from "../middleware/auth.middleware";

export const MIN_PASSWORD_LENGTH = 10;

// Génère un jeton JWT lié à la version courante des sessions de l'utilisateur.
const signToken = (user: IUser) =>
  jwt.sign({ id: user._id.toString(), v: user.tokenVersion ?? 0 }, config.jwtSecret, {
    expiresIn: config.jwtExpire,
  });

// Seuls ces champs sortent de l'API : jamais le mot de passe, même haché.
const publicUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// Connexion (l'inscription publique est désactivée : une seule administratrice)
export const login = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body ?? {};

  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    throw new AppError("Veuillez fournir votre e-mail et votre mot de passe", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Email ou mot de passe incorrect", 401);
  }

  res.status(200).json({
    success: true,
    token: signToken(user),
    user: publicUser(user),
  });
});

// Informations de l'utilisateur connecté
export const getMe = catchAsync(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError("Non authentifié", 401);
  res.status(200).json({ success: true, user: publicUser(req.user) });
});

// PATCH /api/auth/me : modifier le nom et/ou l'e-mail.
// Changer l'e-mail exige le mot de passe actuel.
export const updateMe = catchAsync(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError("Non authentifié", 401);

  const { name, email, currentPassword } = req.body ?? {};
  const user = await User.findById(req.user._id).select("+password");
  if (!user) throw new AppError("Utilisateur non trouvé", 404);

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2) {
      throw new AppError("Le nom doit contenir au moins 2 caractères", 400);
    }
    user.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new AppError("Adresse e-mail invalide", 400);
    }
    const normalized = email.trim().toLowerCase();
    if (normalized !== user.email) {
      if (!currentPassword || typeof currentPassword !== "string") {
        throw new AppError("Le mot de passe actuel est requis pour changer l'e-mail", 400);
      }
      if (!(await user.comparePassword(currentPassword))) {
        throw new AppError("Mot de passe actuel incorrect", 400);
      }
      const taken = await User.exists({ email: normalized, _id: { $ne: user._id } });
      if (taken) throw new AppError("Cette adresse e-mail est déjà utilisée", 400);
      user.email = normalized;
    }
  }

  await user.save();
  res.status(200).json({ success: true, user: publicUser(user) });
});

// PATCH /api/auth/password : changer le mot de passe.
// Les sessions ouvertes avant le changement sont invalidées ; un nouveau jeton
// est renvoyé pour que la session en cours continue.
export const updatePassword = catchAsync(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError("Non authentifié", 401);

  const { currentPassword, newPassword, confirmPassword } = req.body ?? {};

  if (!currentPassword || typeof currentPassword !== "string") {
    throw new AppError("Le mot de passe actuel est requis", 400);
  }
  if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(
      `Le nouveau mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`,
      400,
    );
  }
  if (confirmPassword !== undefined && confirmPassword !== newPassword) {
    throw new AppError("La confirmation ne correspond pas au nouveau mot de passe", 400);
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!user) throw new AppError("Utilisateur non trouvé", 404);

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError("Mot de passe actuel incorrect", 400);
  }
  if (await user.comparePassword(newPassword)) {
    throw new AppError("Le nouveau mot de passe doit être différent de l'actuel", 400);
  }

  user.password = newPassword; // haché par le hook pre("save")
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Mot de passe modifié",
    token: signToken(user),
    user: publicUser(user),
  });
});
