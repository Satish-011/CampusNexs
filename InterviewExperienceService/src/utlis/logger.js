import winston from "winston";

export const logger = winston.createLogger({
  defaultMeta: {
    service: "InterviewExperienceService",
  },

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
  ),

  transports: [
    new winston.transports.Console({
      level: "debug",
    }),

    new winston.transports.File({
      filename: "logs/combined.log",
      level: "info",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),

    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});
