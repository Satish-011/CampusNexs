import { z } from "zod";

const requiredText = z.string().trim().min(1, "This field is required");

const roundSchema = z.strictObject({
  roundNumber: z.number().int().positive(),

  roundName: requiredText,

  description: requiredText,

  questions: z.array(requiredText).default([]),
});

export const createExperienceSchema = z.strictObject({
  companyName: requiredText,

  role: requiredText,

  interviewType: z.enum(["On-campus", "Off-campus"]),

  jobType: z.enum(["Internship", "Full-time"]),

  difficulty: z.enum(["Easy", "Medium", "Hard"]),

  preparationTips: z.string().trim().optional(),

  rounds: z
    .array(roundSchema)
    .min(1, "At least one round is required")
    .refine((rounds) => {
      const numbers = rounds.map((round) => round.roundNumber);

      return new Set(numbers).size === numbers.length;
    }, "Round numbers must be unique"),
});
export const updateExperienceSchema = createExperienceSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
