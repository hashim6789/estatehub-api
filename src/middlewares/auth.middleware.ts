import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env, cookieTokenFieldNames } from "@/configs";
import { authErrorMessages, HttpStatus } from "@/constants";
import { AppError } from "./errorHandler.middliware";

export interface AuthPayload {
  userId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[cookieTokenFieldNames.ACCESS_TOKEN];
  if (!token) {
    return next(new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED));
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    req.user = { userId: payload.userId, role: payload.role };
    return next();
  } catch {
    return next(new AppError(authErrorMessages.INVALID_TOKEN, HttpStatus.UNAUTHORIZED));
  }
}

export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[cookieTokenFieldNames.ACCESS_TOKEN];
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    req.user = { userId: payload.userId, role: payload.role };
  } catch {
    return next();
  }

  return next();
}
