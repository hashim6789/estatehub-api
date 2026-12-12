import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = [
  "PORT",
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

const isProduction = (process.env.NODE_ENV || "development") === "production";

const placeholderPattern = /your_|change[-_]?me|example|placeholder|secret123/i;
const weakSecretProblems: string[] = [];
const accessSecret = process.env.JWT_ACCESS_SECRET!;
const refreshSecret = process.env.JWT_REFRESH_SECRET!;

if (accessSecret === refreshSecret) weakSecretProblems.push("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ");
for (const [name, value] of [
  ["JWT_ACCESS_SECRET", accessSecret],
  ["JWT_REFRESH_SECRET", refreshSecret],
] as const) {
  if (value.length < 32) weakSecretProblems.push(`${name} must be at least 32 characters`);
  if (placeholderPattern.test(value)) weakSecretProblems.push(`${name} looks like a placeholder value`);
}

if (weakSecretProblems.length) {
  const message = `Weak JWT secret configuration: ${weakSecretProblems.join("; ")}`;
  if (isProduction) throw new Error(message);
  console.warn(`[env] ${message} (allowed in development only)`);
}

export const env = {
  PORT: Number(process.env.PORT),
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL: process.env.DATABASE_URL || "development",
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  ENABLE_API_DOCS: process.env.ENABLE_API_DOCS === "true",
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: refreshSecret,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME!,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY!,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET!,
};
