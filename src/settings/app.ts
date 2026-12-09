
import express, { type Application } from "express";
import cookieParser from "cookie-parser";
import { corsConfig } from "../configs";
import router from "@/routers";
import { errorHandler } from "@/middlewares";

const app: Application = express();

// Global middlewares
app.use(corsConfig);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use("/api", router)

app.use(errorHandler);

export default app;
