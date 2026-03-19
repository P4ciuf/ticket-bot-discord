import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import fs from "fs";

const logsDir = path.resolve(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const COLOURS = {
  error: "\x1b[31m",
  warn: "\x1b[33m",
  info: "\x1b[36m",
  debug: "\x1b[35m",
  reset: "\x1b[0m",
};

const timestamp = winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" });

const colouredConsole = winston.format.printf(({ level, message, timestamp, ...meta }) => {
  const colour = COLOURS[level as keyof typeof COLOURS] ?? "";
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `${colour}[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}${COLOURS.reset}`;
});

const plainFile = winston.format.printf(({ level, message, timestamp, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
});

const isDevelopment = process.env.NODE_ENV === "development";

const rotateOptions = {
  datePattern: "YYYY-MM-DD",
  maxFiles: "7d",
  zippedArchive: false,
  format: winston.format.combine(timestamp, plainFile),
};

const transports: winston.transport[] = [
  new winston.transports.Console({
    level: isDevelopment ? "debug" : "info",
    format: winston.format.combine(timestamp, colouredConsole),
  }),

  new DailyRotateFile({
    ...rotateOptions,
    level: "error",
    filename: path.join(logsDir, "error-%DATE%.log"),
  }),

  new DailyRotateFile({
    ...rotateOptions,
    level: "warn",
    filename: path.join(logsDir, "warn-%DATE%.log"),
    format: winston.format.combine(
      winston.format((info) => (info.level === "warn" ? info : false))(),
      timestamp,
      plainFile,
    ),
  }),
];

const log = winston.createLogger({
  level: isDevelopment ? "debug" : "info",
  transports,
  exitOnError: false,
});

type Meta = any;

const logger = {
  error(message: string, meta?: Meta): void {
    log.error(message, meta);
  },

  warn(message: string, meta?: Meta): void {
    log.warn(message, meta);
  },

  info(message: string, meta?: Meta): void {
    log.info(message, meta);
  },

  debug(message: string, meta?: Meta): void {
    if (isDevelopment) {
      log.debug(message, meta);
    }
  },
};

export default logger;
