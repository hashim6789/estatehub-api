import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env, cookieTokenFieldNames } from "@/configs/index.js";
import { authErrorMessages, HttpStatus } from "@/constants/index.js";
import { UserRepository } from "@/repositories/implementation/index.js";
import { AppError } from "./errorHandler.middliware.js";

export interface AuthPayload {
  userId: string;
  role: string;
  typ?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

const userRepository = new UserRepository();

/** Verifies the access token AND that the account still exists and is active. */
const verifyActiveAccessToken = async (token: string): Promise<AuthPayload> => {
  const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
  if (payload.typ !== "access") {
    throw new Error("Not an access token");
  }
  const user = await userRepository.findById(payload.userId);
  if (!user || !user.isActive) {
    throw new Error("Account no longer active");
  }
  return { userId: user.id, role: user.role, typ: "access" };
};

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[cookieTokenFieldNames.ACCESS_TOKEN];
  if (!token) {
    return next(new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED));
  }

  try {
    req.user = await verifyActiveAccessToken(token);
    return next();
  } catch {
    return next(new AppError(authErrorMessages.INVALID_TOKEN, HttpStatus.UNAUTHORIZED));
  }
}

export async function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[cookieTokenFieldNames.ACCESS_TOKEN];
  if (!token) {
    return next();
  }

  try {
    req.user = await verifyActiveAccessToken(token);
  } catch {
    // Invalid/expired/inactive token on an optional-auth route: proceed anonymously.
  }

  return next();
}
