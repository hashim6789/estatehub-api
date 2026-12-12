import { Router } from "express";
import { propertyComposer } from "@/composers";
import { propertyEndpoints } from "@/constants";
import { authenticate, uploadPropertyImages } from "@/middlewares";

const propertyRouter = Router();
const controller = propertyComposer();

propertyRouter.get(propertyEndpoints.BASE, controller.list.bind(controller));
propertyRouter.get(propertyEndpoints.MINE, authenticate, controller.listMine.bind(controller));
propertyRouter.get(propertyEndpoints.FEATURED, controller.listFeatured.bind(controller));
propertyRouter.get(propertyEndpoints.SIMILAR, controller.listSimilar.bind(controller));
propertyRouter.get(propertyEndpoints.BY_ID, controller.getById.bind(controller));
propertyRouter.post(propertyEndpoints.BASE, authenticate, uploadPropertyImages, controller.create.bind(controller));
propertyRouter.put(propertyEndpoints.BY_ID, authenticate, uploadPropertyImages, controller.update.bind(controller));
propertyRouter.delete(propertyEndpoints.BY_ID, authenticate, controller.remove.bind(controller));

export default propertyRouter;
