import { AuthController } from "@/controllers/implementations/index.js";
import { IAuthController } from "@/controllers/interfaces/index.js";
import { UserRepository } from "@/repositories/implementation/index.js";
import { IUserRepository } from "@/repositories/interfaces/index.js";
import { AuthService } from "@/services/implementations/index.js";


export function authComposer(): IAuthController {
  const repository: IUserRepository = new UserRepository();
  const service = new AuthService(repository);
  const controller: IAuthController = new AuthController(service);
  return controller;
}