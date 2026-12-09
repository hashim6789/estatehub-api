
import { RegisterRequestDto } from "@/dtos/auth";
import { User } from "../../generated/prisma/client";

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: RegisterRequestDto): Promise<User>;
}
