import type { LoginRequestDto, LoginResponseDTO, RefreshResponseDTO } from "../../dtos/auth/index.js";
import type { RegisterRequestDto, RegisterResponseDTO, UserResponseDTO } from "../../dtos/auth/index.js";

export interface IAuthService {
  register(data: RegisterRequestDto): Promise<RegisterResponseDTO>;
  login(data: LoginRequestDto): Promise<LoginResponseDTO>;
  me(userId: string): Promise<UserResponseDTO>;
  refresh(refreshToken: string): Promise<RefreshResponseDTO>;
  logout(refreshToken?: string): Promise<void>;
}