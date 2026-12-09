import type { LoginRequestDto, LoginResponseDTO } from "../../dtos/auth";
import type { RegisterRequestDto, RegisterResponseDTO } from "../../dtos/auth";

export interface IAuthService {
  register(data: RegisterRequestDto): Promise<RegisterResponseDTO>;
  login(data: LoginRequestDto): Promise<LoginResponseDTO>;
}