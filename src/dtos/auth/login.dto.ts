import { z } from "zod";
import { loginSchema } from "../../validators/auth";
import { mapUserToResponseDTO, UserResponseDTO } from "./user.dto";
import { User } from "@/generated/prisma/client";

export type LoginRequestDto = z.infer<typeof loginSchema>;

export interface LoginResponseDTO {
  refreshToken: string;
  accessToken: string;
  user: UserResponseDTO;
}

export interface RefreshResponseDTO {
  accessToken: string;
}

export function mapLoginResponseDTO(user: User, accessToken: string, refreshToken: string): LoginResponseDTO {
  return {
    accessToken,
    refreshToken,
    user: mapUserToResponseDTO(user),
  };
}