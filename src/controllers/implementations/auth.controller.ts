import type { Request, Response } from "express";
import { IAuthController } from "../interfaces";
import { IAuthService } from "@/services/interfaces";
import { validateRequestBody } from "@/utils";
import { loginSchema, registerSchema } from "@/validators/auth";
import { AppError } from "@/middlewares";
import { HttpStatus } from "@/constants";

export class AuthController implements IAuthController {
  constructor(private readonly _service: IAuthService) {}

  async register(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(registerSchema, req);
    if (!result.success) {
      throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    }

    const user = await this._service.register(result.data);

    res.status(HttpStatus.CREATED).json(user);
  }

  async login(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(loginSchema, req);
    if (!result.success) {
      throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    }

    const authResult = await this._service.login(result.data);

    res.status(HttpStatus.OK).json(authResult);
  }
}