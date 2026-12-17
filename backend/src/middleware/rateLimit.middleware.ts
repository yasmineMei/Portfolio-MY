import rateLimit from "express-rate-limit";

const handlerMessage = (message: string) => ({ success: false, message });

// 10 tentatives de connexion par IP toutes les 15 minutes.
// Les connexions réussies ne sont pas comptées.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: handlerMessage(
    "Trop de tentatives de connexion. Réessaie dans 15 minutes.",
  ),
});

// 5 messages de contact par IP et par heure.
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: handlerMessage(
    "Trop de messages envoyés. Réessayez dans une heure ou écrivez-moi directement par e-mail.",
  ),
});
