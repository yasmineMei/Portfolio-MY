import { Router } from "express";
import {
  createMessage,
  getAllMessages,
  getMessage,
  markAsRead,
  updateMessageStatus,
  deleteMessage,
} from "../controllers/message.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";
import {
  validate,
  messageValidator,
} from "../middleware/validation.middleware";
import { contactLimiter } from "../middleware/rateLimit.middleware";

const router = Router();

// Route publique (formulaire de contact), limitée en nombre d'envois
router.post("/", contactLimiter, validate(messageValidator), createMessage);

// Routes protégées (admin uniquement)
router.use(protect, restrictTo("admin"));

router.get("/", getAllMessages);
router.get("/:id", getMessage);
router.patch("/:id/read", markAsRead);
router.patch("/:id", updateMessageStatus);
router.delete("/:id", deleteMessage);

export default router;
