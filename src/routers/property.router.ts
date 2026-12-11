import { Router } from "express";
import { propertyComposer } from "@/composers";
import { authenticate, uploadPropertyImages } from "@/middlewares";

const propertyRouter = Router();
const controller = propertyComposer();

propertyRouter.get("/", controller.list.bind(controller));
propertyRouter.get("/mine", authenticate, controller.listMine.bind(controller));
propertyRouter.get("/featured", controller.listFeatured.bind(controller));
propertyRouter.get("/:id/similar", controller.listSimilar.bind(controller));
propertyRouter.get("/:id", controller.getById.bind(controller));
propertyRouter.post("/", authenticate, uploadPropertyImages, controller.create.bind(controller));
propertyRouter.put("/:id", authenticate, uploadPropertyImages, controller.update.bind(controller));
propertyRouter.delete("/:id", authenticate, controller.remove.bind(controller));

export default propertyRouter;