import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User, IUser } from "../models/User.model";
import { AppError } from "../utils/AppError";
import { config } from "../config/env";

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface TokenPayload {
  id: string;
  v?: number; // version du jeton (voir User.tokenVersion)
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("Non autorisé à accéder à cette route", 401));
    }

    const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError("Utilisateur non trouvé", 401));
    }

    // Un jeton émis avant le dernier changement de mot de passe est refusé.
    if ((decoded.v ?? 0) !== (user.tokenVersion ?? 0)) {
      return next(new AppError("Session expirée, reconnecte-toi", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new AppError("Non autorisé à accéder à cette route", 401));
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError("Vous n'avez pas la permission d'effectuer cette action", 403),
      );
    }
    next();
  };
};
