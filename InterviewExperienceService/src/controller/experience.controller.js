import { db } from "../config/db.js";

import { experiences } from "../models/experience.model.js";

import { rounds } from "../models/round.model.js";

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
