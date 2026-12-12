import { z } from "zod";
import { loginSchema } from "../../validators/auth/index.js";
import { mapUserToResponseDTO, UserResponseDTO } from "./user.dto.js";
import { User } from "@/generated/prisma/client.js";

export type LoginRequestDto = z.infer<typeof loginSchema>;

export interface LoginResponseDTO {
  refreshToken: string;
  accessToken: string;
  user: UserResponseDTO;
}

export interface RefreshResponseDTO {
  accessToken: string;
  refreshToken: string;
}

export function mapLoginResponseDTO(user: User, accessToken: string, refreshToken: string): LoginResponseDTO {
  return {
    accessToken,
    refreshToken,
    user: mapUserToResponseDTO(user),
  };
}