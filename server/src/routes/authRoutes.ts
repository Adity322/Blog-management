import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { register, login, logout, me } from "../controllers/authController";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;