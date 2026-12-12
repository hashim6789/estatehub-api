
import { RegisterRequestDto } from "@/dtos/auth/index.js";
import { RefreshToken, User } from "../../generated/prisma/client.js";

export type RefreshTokenWithUser = RefreshToken & { user: User };

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: RegisterRequestDto): Promise<User>;
  createRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshToken>;
  findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenWithUser | null>;
  revokeRefreshToken(id: string): Promise<void>;
}
