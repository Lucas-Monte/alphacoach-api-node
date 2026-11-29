import type { Request, Response } from "express";
import { authService } from "../services/authService";

// AuthController.java
export const authController = {
  async login(req: Request, res: Response) {
    res.json(await authService.login(req.body));
  },

  async register(req: Request, res: Response) {
    res.status(201).json(await authService.register(req.body));
  },
};
