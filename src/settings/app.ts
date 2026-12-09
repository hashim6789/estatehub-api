
import express, { type Application } from "express";
import { corsConfig } from "../configs";
import router from "@/routers";
import { errorHandler } from "@/middlewares";

const app: Application = express();

// Global middlewares
app.use(corsConfig);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api", router)

app.use(errorHandler);

export default app;
