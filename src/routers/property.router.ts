import { Router } from "express";
import { propertyComposer } from "@/composers/index.js";
import { propertyEndpoints } from "@/constants/index.js";
import { authenticate, optionalAuthenticate, uploadPropertyImages } from "@/middlewares/index.js";

const propertyRouter = Router();
const controller = propertyComposer();

propertyRouter.get(propertyEndpoints.BASE, controller.list.bind(controller));
propertyRouter.get(propertyEndpoints.MINE, authenticate, controller.listMine.bind(controller));
propertyRouter.get(propertyEndpoints.FEATURED, controller.listFeatured.bind(controller));
propertyRouter.get(propertyEndpoints.SIMILAR, optionalAuthenticate, controller.listSimilar.bind(controller));
propertyRouter.get(propertyEndpoints.BY_ID, optionalAuthenticate, controller.getById.bind(controller));
propertyRouter.post(propertyEndpoints.BASE, authenticate, uploadPropertyImages, controller.create.bind(controller));
propertyRouter.put(propertyEndpoints.BY_ID, authenticate, uploadPropertyImages, controller.update.bind(controller));
propertyRouter.delete(propertyEndpoints.BY_ID, authenticate, controller.remove.bind(controller));

export default propertyRouter;
