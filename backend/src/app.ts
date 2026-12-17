import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";
import messageRoutes from "./routes/message.routes";
import uploadRoutes from "./routes/upload.routes";
import { AppError } from "./utils/AppError";
import { config } from "./config/env";
import { connectDB } from "./config/database";

const app: Express = express();

// Connect to MongoDB
connectDB();

/**
 * Render place l'application derrière un proxy (load balancer) qui ajoute
 * l'en-tête X-Forwarded-For. On fait confiance à 1 seul saut : req.ip est alors
 * la vraie adresse du visiteur, ce qui rend la limitation des tentatives fiable
 * sans permettre de la contourner en falsifiant l'en-tête.
 * Ajustable avec la variable TRUST_PROXY (nombre de proxys).
 */
const trustProxy = process.env.TRUST_PROXY ?? (config.nodeEnv === "production" ? "1" : "0");
app.set("trust proxy", Number(trustProxy) || false);

// Middleware
app.use(helmet());

// FRONTEND_URL peut contenir plusieurs origines séparées par des virgules.
const allowedOrigins = (config.frontendUrl ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
if (allowedOrigins.length === 0 && config.nodeEnv !== "production") {
  allowedOrigins.push("http://localhost:5173"); // serveur de développement Vite
}
app.use(cors({ origin: allowedOrigins, credentials: true }));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    mongodb:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// 404 handler (doit être après les routes)
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Route introuvable : ${req.originalUrl}`, 404));
});

// Gestionnaire d'erreurs global
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  let statusCode: number = err.statusCode || err.status || 500;
  let message: string = err.message;
  let isOperational = Boolean(err.isOperational);

  // Erreurs connues traduites en réponses claires
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = Object.values(err.errors)[0]?.message ?? "Données invalides";
    isOperational = true;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Identifiant invalide";
    isOperational = true;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Corps de requête JSON invalide";
    isOperational = true;
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Requête trop volumineuse";
    isOperational = true;
  }

  if (statusCode >= 500) console.error("Erreur serveur :", err);

  if (config.nodeEnv === "development") {
    res.status(statusCode).json({
      success: false,
      message,
      stack: err.stack,
    });
  } else {
    res.status(statusCode).json({
      success: false,
      message: isOperational && statusCode < 500 ? message : "Une erreur est survenue",
    });
  }
});

export default app;
