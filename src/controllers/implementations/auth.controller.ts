import type { Request, Response } from "express";
import { IAuthController } from "../interfaces/index.js";
import { IAuthService } from "@/services/interfaces/index.js";
import { validateRequestBody } from "@/utils/index.js";
import { loginSchema, registerSchema } from "@/validators/auth/index.js";
import { AppError } from "@/middlewares/index.js";
import { authErrorMessages, authResponseMessages, HttpStatus } from "@/constants/index.js";
import {
  accessTokenCookieOptions,
  cookieTokenFieldNames,
  refreshTokenCookieOptions,
} from "@/configs/index.js";

export class AuthController implements IAuthController {
  constructor(private readonly _service: IAuthService) {}

  async register(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(registerSchema, req);
    if (!result.success) {
      throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    }

    const user = await this._service.register(result.data);

    res.status(HttpStatus.CREATED).json({
      data: { user },
      message: authResponseMessages.REGISTER_SUCCESS,
    });
  }

  async login(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(loginSchema, req);
    if (!result.success) {
      throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    }

    const { user, accessToken, refreshToken } = await this._service.login(result.data);

    res.cookie(
      cookieTokenFieldNames.ACCESS_TOKEN,
      accessToken,
      accessTokenCookieOptions
    );

    res.cookie(
      cookieTokenFieldNames.REFRESH_TOKEN,
      refreshToken,
      refreshTokenCookieOptions
    );

    res.status(HttpStatus.OK).json({
      data: { user },
      message: authResponseMessages.LOGIN_SUCCESS,
    });
  }

  async me(req: Request, res: Response): Promise<void> {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
    }

    const user = await this._service.me(userId);

    res.status(HttpStatus.OK).json({
      data: { user },
      message: authResponseMessages.PROFILE_FETCH_SUCCESS,
    });
  }

  async logout(req: Request, res: Response): Promise<void> {
    await this._service.logout(req.cookies?.[cookieTokenFieldNames.REFRESH_TOKEN]);
    res.clearCookie(cookieTokenFieldNames.ACCESS_TOKEN, { ...accessTokenCookieOptions, maxAge: 0 });
    res.clearCookie(cookieTokenFieldNames.REFRESH_TOKEN, { ...refreshTokenCookieOptions, maxAge: 0 });

    res.status(HttpStatus.OK).json({
      data: null,
      message: authResponseMessages.LOGOUT_SUCCESS,
    });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.[cookieTokenFieldNames.REFRESH_TOKEN];
    if (!refreshToken) {
      throw new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
    }

    const { accessToken, refreshToken: newRefreshToken } = await this._service.refresh(refreshToken);

    res.cookie(
      cookieTokenFieldNames.ACCESS_TOKEN,
      accessToken,
      accessTokenCookieOptions
    );

    res.cookie(
      cookieTokenFieldNames.REFRESH_TOKEN,
      newRefreshToken,
      refreshTokenCookieOptions
    );

    res.status(HttpStatus.OK).json({
      data: null,
      message: authResponseMessages.TOKEN_REFRESH_SUCCESS,
    });
  }
}