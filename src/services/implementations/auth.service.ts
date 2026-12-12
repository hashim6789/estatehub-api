import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../configs/index.js";
import type { IUserRepository } from "../../repositories/interfaces/index.js";
import type { IAuthService } from "../interfaces/index.js";
import { AppError } from "@/middlewares/index.js";
import { authErrorMessages, authTokenExpiry, HttpStatus } from "@/constants/index.js";
import { mapRegisterResponseDTO, RegisterRequestDto, type RegisterResponseDTO } from "@/dtos/auth/index.js";
import { LoginRequestDto, mapLoginResponseDTO, type LoginResponseDTO, type RefreshResponseDTO, mapUserToResponseDTO, type UserResponseDTO } from "@/dtos/auth/index.js";

type TokenPayload = { userId: string; role: string; typ: "access" | "refresh"; jti: string };

// Compared against when the email doesn't exist so login timing doesn't reveal it.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("timing-equalization-dummy", 12);

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export class AuthService implements IAuthService {
  constructor(private _repository: IUserRepository) {}

  async register(data: RegisterRequestDto): Promise<RegisterResponseDTO> {
    const email = data.email.toLowerCase();
    const existingUser = await this._repository.findByEmail(email);

    if (existingUser) {
      throw new AppError(
        authErrorMessages.EMAIL_ALREADY_REGISTERED,
        HttpStatus.CONFLICT
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await this._repository.create({
      ...data,
      email,
      password: hashedPassword,
    });

    return mapRegisterResponseDTO(user);
  }

  async login(data: LoginRequestDto): Promise<LoginResponseDTO> {
    const user = await this._repository.findByEmail(data.email.toLowerCase());

    if (!user) {
      await bcrypt.compare(data.password, DUMMY_PASSWORD_HASH);
      throw new AppError(
        authErrorMessages.INVALID_CREDENTIALS,
        HttpStatus.UNAUTHORIZED
      );
    }

    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new AppError(
        authErrorMessages.INVALID_CREDENTIALS,
        HttpStatus.UNAUTHORIZED
      );
    }

    if (!user.isActive) {
      throw new AppError(
        authErrorMessages.ACCOUNT_INACTIVE,
        HttpStatus.FORBIDDEN
      );
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role, typ: "access", jti: randomUUID() } satisfies TokenPayload,
      env.JWT_ACCESS_SECRET,
      { expiresIn: authTokenExpiry.ACCESS_TOKEN }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role, typ: "refresh", jti: randomUUID() } satisfies TokenPayload,
      env.JWT_REFRESH_SECRET,
      { expiresIn: authTokenExpiry.REFRESH_TOKEN }
    );

    await this._repository.createRefreshToken(
      user.id,
      hashToken(refreshToken),
      new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
    );

    return mapLoginResponseDTO(user, accessToken, refreshToken);
  }

  async me(userId: string): Promise<UserResponseDTO> {
    const user = await this._repository.findById(userId);
    if (!user || !user.isActive) {
      throw new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
    }
    return mapUserToResponseDTO(user);
  }

  async refresh(refreshToken: string): Promise<RefreshResponseDTO> {
    let payload: TokenPayload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as TokenPayload;
      if (payload.typ !== "refresh") throw new Error("Not a refresh token");
    } catch {
      throw new AppError(authErrorMessages.INVALID_TOKEN, HttpStatus.UNAUTHORIZED);
    }

    const record = await this._repository.findRefreshTokenByHash(hashToken(refreshToken));
    if (!record || record.revokedAt || record.expiresAt.getTime() <= Date.now() || record.userId !== payload.userId) {
      throw new AppError(authErrorMessages.INVALID_TOKEN, HttpStatus.UNAUTHORIZED);
    }

    const user = record.user;
    if (!user || !user.isActive) {
      throw new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
    }

    // Rotate: the presented refresh token is single-use from here on.
    await this._repository.revokeRefreshToken(record.id);

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role, typ: "access", jti: randomUUID() } satisfies TokenPayload,
      env.JWT_ACCESS_SECRET,
      { expiresIn: authTokenExpiry.ACCESS_TOKEN }
    );
    const newRefreshToken = jwt.sign(
      { userId: user.id, role: user.role, typ: "refresh", jti: randomUUID() } satisfies TokenPayload,
      env.JWT_REFRESH_SECRET,
      { expiresIn: authTokenExpiry.REFRESH_TOKEN }
    );
    await this._repository.createRefreshToken(
      user.id,
      hashToken(newRefreshToken),
      new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
    );

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    try {
      const record = await this._repository.findRefreshTokenByHash(hashToken(refreshToken));
      if (record && !record.revokedAt) {
        await this._repository.revokeRefreshToken(record.id);
      }
    } catch {
      // Best-effort revocation: an invalid/expired token still logs out cleanly.
    }
  }
}