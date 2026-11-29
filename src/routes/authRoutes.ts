import { Router } from "express";
import { authController } from "../controllers/authController";

export const authRoutes = Router();

authRoutes.post("/login", authController.login);
authRoutes.post("/register", authController.register);
