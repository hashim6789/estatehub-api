import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../configs";
import type { IUserRepository } from "../../repositories/interfaces";
import type { IAuthService } from "../interfaces";
import { AppError } from "@/middlewares";
import { authErrorMessages, HttpStatus } from "@/constants";
import { mapRegisterResponseDTO, RegisterRequestDto, type RegisterResponseDTO } from "@/dtos/auth";
import { LoginRequestDto, mapLoginResponseDTO, type LoginResponseDTO } from "@/dtos/auth";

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

    const payload = {
      userId: user.id,
      role: user.role,
    };

    const accessToken = jwt.sign(
      payload,
      env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      payload,
      env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    return mapLoginResponseDTO(user, accessToken, refreshToken);
  }
}