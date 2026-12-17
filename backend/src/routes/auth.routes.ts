import { Router } from "express";
import {
  login,
  getMe,
  updateMe,
  updatePassword,
} from "../controllers/auth.controller";
import { protect } from "../middleware/auth.middleware";
import { loginLimiter } from "../middleware/rateLimit.middleware";

const router = Router();

// Pas d'inscription publique : une seule administratrice (voir scripts/createAdmin.ts)
router.post("/login", loginLimiter, login);

router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.patch("/password", protect, updatePassword);

export default router;
