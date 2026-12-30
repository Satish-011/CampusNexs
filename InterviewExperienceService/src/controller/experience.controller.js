import { db } from "../config/db.js";

import { experiences } from "../models/experience.model.js";

import { rounds } from "../models/round.model.js";

import { z } from "zod";

import { eq, sql, desc, and } from "drizzle-orm";

export async function createExperienceController(req, res, next) {
  try {
    const {
      companyName,
      role,
      interviewType,
      jobType,
      difficulty,
      preparationTips,
      rounds: interviewRounds,
    } = req.body;

    const { id, name, batch, branch } = req.user;

    const result = await db.transaction(async (tx) => {
      const [experience] = await tx
        .insert(experiences)
        .values({
          userId: id,
          authorName: name,
          batch,
          branch,
          companyName,
          role,
          interviewType,
          jobType,
          difficulty,
          preparationTips,
        })
        .returning();

      const roundsData = interviewRounds.map((round) => ({
        experienceId: experience.id,
        roundNumber: round.roundNumber,
        roundName: round.roundName,
        description: round.description,
        questions: round.questions,
      }));

      const savedRounds = await tx
        .insert(rounds)
        .values(roundsData)
        .returning();

      return {
        ...experience,
        rounds: savedRounds,
      };
    });

    return res.status(201).json({
      success: true,
      message: "Interview experience created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateExperienceController(req, res, next) {
  try {
    const { experienceId } = req.params;

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!z.uuid().safeParse(experienceId).success) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
    }

    const { rounds: interviewRounds, ...experienceData } = req.body;

    const result = await db.transaction(async (tx) => {
      const [experience] = await tx
        .select()
        .from(experiences)
        .where(eq(experiences.id, experienceId))
        .for("update");

      if (!experience) {
        return {
          status: 404,
          message: "Experience not found",
        };
      }

      if (experience.userId !== userId) {
        return {
          status: 403,
          message: "Access denied",
        };
      }

      const [updatedExperience] = await tx
        .update(experiences)
        .set({
          ...experienceData,
          updatedAt: new Date(),
        })
        .where(eq(experiences.id, experienceId))
        .returning();

      if (interviewRounds) {
        await tx.delete(rounds).where(eq(rounds.experienceId, experienceId));

        const roundsData = interviewRounds.map((round) => ({
          experienceId,
          roundNumber: round.roundNumber,
          roundName: round.roundName,
          description: round.description,
          questions: round.questions,
        }));

        await tx.insert(rounds).values(roundsData);
      }

      const updatedRounds = await tx
        .select()
        .from(rounds)
        .where(eq(rounds.experienceId, experienceId))
        .orderBy(rounds.roundNumber);

      return {
        status: 200,
        data: {
          ...updatedExperience,
          rounds: updatedRounds,
        },
      };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Experience updated successfully",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getExperiencesByCompanyController(req, res, next) {
  try {
    const { companyName = "", role = "" } = req.query;

    if (typeof companyName !== "string" || typeof role !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid company name or role",
      });
    }

    const conditions = [];

    if (companyName.trim()) {
      conditions.push(
        eq(
          sql`lower(${experiences.companyName})`,
          companyName.trim().toLowerCase(),
        ),
      );
    }

    if (role.trim()) {
      conditions.push(
        eq(sql`lower(${experiences.role})`, role.trim().toLowerCase()),
      );
    }

    const result = await db
      .select()
      .from(experiences)
      .where(and(...conditions))
      .orderBy(desc(experiences.createdAt));

    return res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getExperienceByIdController(req, res, next) {
  try {
    const { experienceId } = req.params;

    if (!z.uuid().safeParse(experienceId).success) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
    }

    const [experience] = await db
      .select()
      .from(experiences)
      .where(eq(experiences.id, experienceId));

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found",
      });
    }

    const interviewRounds = await db
      .select()
      .from(rounds)
      .where(eq(rounds.experienceId, experienceId))
      .orderBy(rounds.roundNumber);

    return res.status(200).json({
      success: true,
      data: {
        ...experience,
        rounds: interviewRounds,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyExperiencesController(req, res, next) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = await db
      .select()
      .from(experiences)
      .where(eq(experiences.userId, userId))
      .orderBy(desc(experiences.createdAt));

    return res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteExperienceController(req, res, next) {
  try {
    const { experienceId } = req.params;

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!z.uuid().safeParse(experienceId).success) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
    }

    const [deletedExperience] = await db
      .delete(experiences)
      .where(
        and(eq(experiences.id, experienceId), eq(experiences.userId, userId)),
      )
      .returning({ id: experiences.id });

    if (!deletedExperience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Experience deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
