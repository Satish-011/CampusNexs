import express from "express";

import {
  createExperienceController,
  updateExperienceController,
  getExperiencesByCompanyController,
  getMyExperiencesController,
  deleteExperienceController,
} from "../controller/experience.controller.js";

import { createExperienceSchema } from "../validations/experience.validation.js";

const router = express.Router();

router.use((req, res, next) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  next();
});

router.post(
  "/",
  (req, res, next) => {
    const result = createExperienceSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.issues,
      });
    }

    req.body = result.data;
    next();
  },
  createExperienceController,
);

router.get("/my", getMyExperiencesController);

router.get("/", getExperiencesByCompanyController);

router.patch("/:experienceId", updateExperienceController);

router.delete("/:experienceId", deleteExperienceController);

export default router;
