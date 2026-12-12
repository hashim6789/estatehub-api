import type { User } from "../../generated/prisma/client.js";

export type UserResponseDTO = Omit<User, "password">;

export function mapUserToResponseDTO(user: User): UserResponseDTO {
  const { password, ...userResponse } = user;
  return userResponse;
}