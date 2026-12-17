import dotenv from "dotenv";
import { SignOptions } from "jsonwebtoken";

dotenv.config();

// Le serveur refuse de démarrer sans secret JWT : aucune valeur de secours.
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.trim() === "") {
  console.error(
    "❌ JWT_SECRET est absent. Ajoute-le dans les variables d'environnement avant de démarrer le serveur.",
  );
  process.exit(1);
}

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI as string,
  jwtSecret,
  jwtExpire: (process.env.JWT_EXPIRE ?? "7d") as SignOptions["expiresIn"],
  frontendUrl: process.env.FRONTEND_URL,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME as string,
    apiKey: process.env.CLOUDINARY_API_KEY as string,
    apiSecret: process.env.CLOUDINARY_API_SECRET as string,
  },
  admin: {
    email: process.env.ADMIN_EMAIL as string,
    password: process.env.ADMIN_PASSWORD as string,
  },
};
