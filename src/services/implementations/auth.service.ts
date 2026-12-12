import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../configs";
import type { IUserRepository } from "../../repositories/interfaces";
import type { IAuthService } from "../interfaces";
import { AppError } from "@/middlewares";
import { authErrorMessages, authTokenExpiry, HttpStatus } from "@/constants";
import { mapRegisterResponseDTO, RegisterRequestDto, type RegisterResponseDTO } from "@/dtos/auth";
import { LoginRequestDto, mapLoginResponseDTO, type LoginResponseDTO, type RefreshResponseDTO, mapUserToResponseDTO, type UserResponseDTO } from "@/dtos/auth";

type TokenPayload = { userId: string; role: string };

export class AuthService implements IAuthService {
  constructor(private _repository: IUserRepository) {}

  async register(data: RegisterRequestDto): Promise<RegisterResponseDTO> {
    const existingUser = await this._repository.findByEmail(data.email);

    if (existingUser) {
      throw new AppError(
        authErrorMessages.EMAIL_ALREADY_REGISTERED,
        HttpStatus.CONFLICT
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await this._repository.create({
      ...data,
      password: hashedPassword,
    });

    return mapRegisterResponseDTO(user);
  }

  async login(data: LoginRequestDto): Promise<LoginResponseDTO> {
    const user = await this._repository.findByEmail(data.email);

    if (!user) {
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

    const payload: TokenPayload = {
      userId: user.id,
      role: user.role,
    };

    const accessToken = jwt.sign(
      payload,
      env.JWT_ACCESS_SECRET,
      { expiresIn: authTokenExpiry.ACCESS_TOKEN }
    );

    const refreshToken = jwt.sign(
      payload,
      env.JWT_REFRESH_SECRET,
      { expiresIn: authTokenExpiry.REFRESH_TOKEN }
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
    } catch {
      throw new AppError(authErrorMessages.INVALID_TOKEN, HttpStatus.UNAUTHORIZED);
    }

    const user = await this._repository.findById(payload.userId);
    if (!user || !user.isActive) {
      throw new AppError(authErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      env.JWT_ACCESS_SECRET,
      { expiresIn: authTokenExpiry.ACCESS_TOKEN }
    );

    return { accessToken };
  }
}