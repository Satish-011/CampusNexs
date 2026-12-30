import express from "express";

import {
  createExperienceController,
  updateExperienceController,
  getExperiencesByCompanyController,
  getExperienceByIdController,
  getMyExperiencesController,
  deleteExperienceController,
} from "../controller/experience.controller.js";

import {
  createExperienceSchema,
  updateExperienceSchema,
} from "../validations/experience.validation.js";

import { validate } from "../middleware/validate.middleware.js";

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

router.post("/", validate(createExperienceSchema), createExperienceController);

router.get("/my", getMyExperiencesController);

router.get("/", getExperiencesByCompanyController);

router.get("/:experienceId", getExperienceByIdController);

router.patch(
  "/:experienceId",
  validate(updateExperienceSchema),
  updateExperienceController,
);

router.delete("/:experienceId", deleteExperienceController);

export default router;
