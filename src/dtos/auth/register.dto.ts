import { z } from "zod";
import { registerSchema } from "../../validators/auth/index.js";
import { mapUserToResponseDTO, UserResponseDTO } from "./user.dto.js";
import { User } from "@/generated/prisma/client.js";

export type RegisterRequestDto = z.infer<typeof registerSchema>;

export interface RegisterResponseDTO {
  user: UserResponseDTO;
}

export function mapRegisterResponseDTO(user: User): RegisterResponseDTO {
  return {
    user: mapUserToResponseDTO(user),
  };
}