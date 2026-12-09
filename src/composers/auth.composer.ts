import { AuthController } from "@/controllers/implementations";
import { IAuthController } from "@/controllers/interfaces";
import { UserRepository } from "@/repositories/implementation";
import { IUserRepository } from "@/repositories/interfaces";
import { AuthService } from "@/services/implementations";


export function authComposer(): IAuthController {
  const repository: IUserRepository = new UserRepository();
  const service = new AuthService(repository);
  const controller: IAuthController = new AuthController(service);
  return controller;
}