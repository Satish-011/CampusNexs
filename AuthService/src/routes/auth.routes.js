import express from "express";
import { rateLimiter } from "../middleware/rateLimiter.middleware.js";
import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  getCurrentUserController,
} from "../controller/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import { authMiddleware } from "../middleware/auth.middlewares.js";

import { registerSchema, loginSchema } from "../validations/auth.validation.js";

const router = express.Router();

router.post("/register", validate(registerSchema), registerController);

router.post(
  "/login",
  rateLimiter(5, 60000),
  validate(loginSchema),
  loginController,
);

router.post("/refresh", refreshController);

router.post("/logout", logoutController);

router.get("/me", authMiddleware, getCurrentUserController);

export default router;
