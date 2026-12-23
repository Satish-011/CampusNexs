import winston from "winston";
import { fileURLToPath } from "node:url";

const logFile = (name) =>
  fileURLToPath(
    new URL("../../logs/" + name, import.meta.url)
  );

export const logger = winston.createLogger({
  defaultMeta: {
    service: "AuthService",
  },

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),

  transports: [
    new winston.transports.Console({
      level: "debug",
    }),

    new winston.transports.File({
      filename: logFile("combined.log"),
      level: "info",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),

    new winston.transports.File({
      filename: logFile("error.log"),
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});