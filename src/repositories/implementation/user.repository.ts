
import { prisma } from "@/configs";
import { User } from "../../generated/prisma/client";
import { IUserRepository } from "../interfaces";
import { RegisterRequestDto } from "@/dtos/auth";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async create(data: RegisterRequestDto): Promise<User> {
    return prisma.user.create({
      data,
    });
  }
}