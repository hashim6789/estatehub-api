import { z } from "zod";
import { registerSchema } from "../../validators/auth";
import { mapUserToResponseDTO, UserResponseDTO } from "./user.dto";
import { User } from "@/generated/prisma/client";

export type RegisterRequestDto = z.infer<typeof registerSchema>;

export interface RegisterResponseDTO {
  user: UserResponseDTO;
}

export function mapRegisterResponseDTO(user: User): RegisterResponseDTO {
  return {
    user: mapUserToResponseDTO(user),
  };
}